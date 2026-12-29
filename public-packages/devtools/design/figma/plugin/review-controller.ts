import { audit } from "../core/audit.ts";
import { type CleanupFilters, classifyComponents, planArchive } from "../core/clean.ts";
import { planCompact } from "../core/compact.ts";
import { type LayoutOptions, planLayout } from "../core/layout.ts";
import { enclosing } from "../core/layout-geometry.ts";
import { planNames } from "../core/organize.ts";
import { type PlanV1, parsePlan } from "../core/plan.ts";
import { indexNodes, object, type SnapshotV1, validId } from "../core/snapshot.ts";
import { validatePlan } from "../core/validate.ts";
import { hasArchiveMetadata, previewArchiveDestination } from "./archive-metadata.ts";
import { executeOperations } from "./execute.ts";
import {
  captureLive,
  type EditorHost,
  type EditorNode,
  editorFileKey,
  type KnownMappings,
  type LiveCaptureOptions,
} from "./live-capture.ts";
import { reviewPage } from "./review-pages.ts";

const previewLifetime = 5 * 60_000;
const maxReviewOperations = 5_000;
const maxRows = 24;
const maxImportLength = 8 * 1024 * 1024;
type Message = Record<string, unknown>;
type CaptureRequest = Pick<
  LiveCaptureOptions,
  "roots" | "scope" | "depth" | "dependencies" | "publication"
>;
type Draft = {
  archiveProposal?: string;
  conflicts: readonly string[];
  expires: number;
  id: string;
  labels: ReadonlyMap<string, string>;
  plan: PlanV1;
  request: CaptureRequest;
  token: string;
  view: "canvas" | "names" | "review";
};
type ArchiveDestination = { id: string; proposed: boolean };
const isCategory = ({ type }: { type: string }) => type === "FRAME" || type === "SECTION";
const isDestination = (node: { type: string }) =>
  node.type === "PAGE" || node.type === "CANVAS" || isCategory(node);
const messageText = (message: Message, key: string) =>
  typeof message[key] === "string" ? message[key] : "";
const optionalNumber = (value: unknown) => (typeof value === "number" ? value : undefined);

function readImport(text: unknown) {
  if (typeof text !== "string" || !text.length || text.length > maxImportLength) {
    throw new Error("Choose a JSON file smaller than 8 MiB.");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("This file is not valid JSON.");
  }
}

function layoutOptions(message: Message, target: LayoutOptions["target"]): LayoutOptions {
  return {
    columns: optionalNumber(message.count),
    compact: message.compact === true,
    depth: optionalNumber(message.depth),
    gapX: optionalNumber(message.gx),
    gapY: optionalNumber(message.gy),
    mode: message.grid === true ? "grid" : "masonry",
    order: message.order === "long" ? "longest-first" : "original",
    relocate: message.relocate === true,
    rows: optionalNumber(message.crossCount),
    target,
  };
}

function itemPreview(plan: PlanV1, snapshot: SnapshotV1) {
  const { byId, children } = indexNodes(snapshot);
  const updates = new Map(
    plan.operations.flatMap((edit) =>
      edit.kind === "move" || edit.kind === "resize" ? [[edit.id, edit.after] as const] : [],
    ),
  );
  const inside = plan.options.target !== "siblings";
  const roots = plan.roots.map((id) => byId.get(id));
  const root = roots[0];
  const layers = inside ? (children.get(root?.id ?? "") ?? []) : roots;
  const occupied = layers
    .filter((node) => node?.visible !== false)
    .flatMap((node) => {
      const box = node && (updates.get(node.id) ?? node.bounds);
      return box ? [box] : [];
    });
  const envelope = enclosing(occupied);
  const after = plan.summary?.after;
  const fit = object(after) ? after : envelope;
  return {
    boxes: occupied.map(({ height, width, x, y }, lane) => ({ h: height, lane, w: width, x, y })),
    h: fit.height,
    inside,
    lanes: plan.summary?.lanes,
    pairs: plan.summary?.pairs,
    title: root?.name ?? "Arrange layers",
    w: fit.width,
  };
}

export function installReviews(host: EditorHost, mappings?: KnownMappings, now = Date.now) {
  const legacy = host.ui.onmessage;
  const send = (payload: unknown) => host.ui.postMessage(payload);
  const session = Math.random().toString(36).slice(2);
  const watched = new WeakSet<EditorNode>();
  let version = 0;
  let generation = 0;
  let sequence = 0;
  let draft: Draft | undefined;
  let inFlight: number | undefined;
  let cleanup: SnapshotV1 | undefined;
  let destination: ArchiveDestination | undefined;
  let reviewedEvidence: unknown;
  let applying = false;
  let announced = false;
  let componentScan = false;

  function invalidate(includeCleanup = false) {
    generation++;
    const active = draft?.id;
    draft = undefined;
    if (includeCleanup) cleanup = undefined;
    if (active || inFlight !== undefined)
      send({ reviewRequest: inFlight, reviewStale: active ?? "" });
    inFlight = undefined;
  }

  function documentChanged() {
    version++;
    invalidate(true);
  }

  host.on("selectionchange", () => invalidate());
  host.on("currentpagechange", () => invalidate());
  function watch(page: EditorNode) {
    if (watched.has(page)) return;
    watched.add(page);
    page.on?.("nodechange", documentChanged);
  }

  async function capture(request: CaptureRequest, checkGeneration: number, reply?: number) {
    return captureLive(host, {
      ...request,
      cancelled: () => checkGeneration !== generation,
      fileKey: editorFileKey(host) ?? `Editor${session}`,
      knownMappings: mappings,
      progress: (reviewProgress) =>
        reply === undefined
          ? send({ progress: reviewProgress })
          : send({ reviewProgress, reviewRequest: reply }),
      revision: `editor:${session}:${version}`,
      watch,
    });
  }

  function fileScan(dependencies: boolean, publication = false): CaptureRequest {
    return { dependencies, publication, roots: [host.root], scope: "file" };
  }

  function createDraft(
    plan: PlanV1,
    request: CaptureRequest,
    view: Draft["view"],
    snapshot: SnapshotV1,
    reply?: number,
    archiveProposal?: string,
  ) {
    const canApply =
      !plan.conflicts.length &&
      plan.operations.length > 0 &&
      plan.operations.length <= maxReviewOperations;
    const id = `${session}:${++sequence}`;
    const conflicts = [...plan.conflicts];
    if (plan.operations.length > maxReviewOperations)
      conflicts.push("Choose a smaller preview before applying.");
    draft = {
      archiveProposal,
      conflicts,
      expires: now() + previewLifetime,
      id,
      labels: new Map(snapshot.nodes.map(({ id, name }) => [id, name])),
      plan,
      request,
      token: canApply ? id : "",
      view,
    };
    send({
      reviewDraft: draftPage(draft, 0),
      reviewRequest: reply,
      ...(view === "canvas" && !conflicts.length
        ? { reviewCanvas: itemPreview(plan, snapshot) }
        : {}),
    });
  }

  function draftPage(pending: Draft, page: unknown) {
    return {
      ...pending.plan.summary,
      ...reviewPage(pending.plan, pending.labels, page),
      conflicts: pending.conflicts,
      kind: pending.plan.kind,
      marksArchiveDestination: Boolean(pending.token && pending.archiveProposal),
      previewId: pending.id,
      timeRemaining: pending.expires - now(),
      token: pending.token,
      view: pending.view,
    };
  }

  function showCleanup(message: Message, snapshot: SnapshotV1) {
    const filter = messageText(message, "filter");
    const filters: CleanupFilters = {
      archived: filter === "archived",
      inUse: filter === "in-use",
      needsReview: filter === "needs-review",
      search: messageText(message, "search").slice(0, 256),
      unused: filter === "unused",
    };
    const result = classifyComponents(snapshot, reviewedEvidence, filters);
    const requested = Math.max(0, Math.floor(optionalNumber(message.offset) ?? 0));
    const offset = Math.min(
      requested,
      Math.max(0, Math.ceil(result.rows.length / maxRows - 1) * maxRows),
    );
    const hasFileKey = editorFileKey(host) !== undefined;
    const marked = snapshot.nodes.filter(
      (node) => node.archived && isDestination(node) && !node.locked,
    );
    const selected = snapshot.nodes.find(
      (node) => node.id === destination?.id && isDestination(node) && !node.locked,
    );
    const proposed = selected && !selected.archived && destination?.proposed ? selected : undefined;
    const chosen =
      proposed ??
      (selected?.archived ? selected : undefined) ??
      (marked.length === 1 ? marked[0] : undefined);
    destination = chosen ? { id: chosen.id, proposed: chosen === proposed } : undefined;
    send({
      cleanupResult: {
        ...result.summary,
        archiveId: destination?.id,
        canExport: hasFileKey,
        coverage: result.coverage,
        destination: chosen?.name,
        destinations: [...(chosen ? [chosen] : []), ...marked.filter(({ id }) => id !== chosen?.id)]
          .slice(0, 100)
          .map(({ id, name }) => ({ id, name })),
        offset,
        rows: result.rows
          .slice(offset, offset + maxRows)
          .map((row) => ({ ...row, url: hasFileKey ? row.url : undefined })),
        total: result.rows.length,
        warnings: result.warnings,
      },
      reviewRequest: optionalNumber(message.reviewRequest),
    });
  }

  async function scanComponents(message: Message) {
    invalidate();
    const epoch = generation;
    const page = host.currentPage;
    const scope = message.scope === "page" ? "page" : "file";
    const request: CaptureRequest =
      scope === "file" ? fileScan(true) : { dependencies: true, roots: [page], scope };
    componentScan = true;
    try {
      const { snapshot } = await capture(request, epoch);
      const result = audit(snapshot);
      const duplicates = new Map<string, { count: number; examples: string[]; rule: string }>();
      for (const { rule, nodeIds } of result.findings) {
        if (rule === "unused") continue;
        const examples = nodeIds.slice(0, 4);
        for (const id of nodeIds) {
          if (!duplicates.has(id))
            duplicates.set(id, {
              count: nodeIds.length,
              examples: examples.filter((example) => example !== id).slice(0, 3),
              rule,
            });
        }
      }
      const rows = result.families.map((family) => {
        const match = duplicates.get(family.id);
        const count = family.references;
        const unknown = family.usage === "unknown";
        return {
          count,
          detail: [
            family.variantIds.length ? `${family.variantIds.length} variants` : "Component",
            match
              ? `${match.count} with ${match.rule.replace(/-/g, " ")} · ${match.examples.join(", ")}`
              : "",
            family.swapReferences ? `${family.swapReferences} swap references` : "",
          ]
            .filter(Boolean)
            .join(" · "),
          duplicate: Boolean(match),
          group: family.page ?? "Unresolved page",
          id: family.id,
          instanceIds: family.instanceIds,
          meta: count ? `${count} references` : unknown ? "Unknown" : "No references in this file",
          name: family.name,
          pageId: family.pageId,
          uncertain: unknown,
          variants: family.variantIds.length,
        };
      });
      for (let offset = 0; offset < rows.length; offset += 128) {
        if (epoch !== generation) return;
        send({ batch: rows.slice(offset, offset + 128), start: offset === 0 });
        if (offset % 1024 === 0) await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
      if (epoch !== generation) return;
      await legacy?.({
        pageId: page.id,
        rows: rows.map(({ group, id, name, pageId }) => ({ group, id, name, pageId })),
        scope,
        type: "reviewComponentInventory",
      });
      if (epoch !== generation) return;
      const { summary } = result;
      send({
        complete: true,
        kind: "components",
        scope,
        summary: [
          `${summary.families} families`,
          `${summary.duplicateGroups} duplicate candidates`,
          `${summary.linkedReferences} linked references`,
          `${summary.externalReferences} external references`,
          ...result.warnings,
        ].join(" · "),
      });
    } catch (error) {
      if (epoch === generation)
        send({ error: error instanceof Error ? error.message : "The component scan failed." });
    } finally {
      componentScan = false;
    }
  }

  async function importRequest(plan: PlanV1, epoch: number): Promise<CaptureRequest> {
    if (!editorFileKey(host) || plan.fileKey !== editorFileKey(host)) {
      throw new Error("This editor cannot verify that the plan belongs to the current file.");
    }
    if (plan.historical) throw new Error("Historical previews cannot be applied in Figma.");
    if (plan.kind === "archive") return fileScan(true, true);
    if (plan.roots.length > maxReviewOperations) throw new Error("Choose a smaller set of roots.");
    const roots: EditorNode[] = [];
    for (let offset = 0; offset < plan.roots.length; offset += 24) {
      if (epoch !== generation) throw new Error("Import cancelled.");
      const found = await Promise.all(
        plan.roots.slice(offset, offset + 24).map((id) => host.getNodeByIdAsync(id)),
      );
      if (found.some((node) => !node))
        throw new Error("A preview root cannot be located in the live file.");
      roots.push(...found.filter((node): node is EditorNode => node !== null));
    }
    return {
      depth:
        plan.kind === "organize" && plan.options.target === "children"
          ? Number.POSITIVE_INFINITY
          : (optionalNumber(plan.options.depth) ?? 1),
      publication: plan.kind === "organize",
      roots,
      scope: roots.every((node) => node.type === "PAGE") ? "page" : "selection",
    };
  }

  host.ui.onmessage = async (input: unknown) => {
    if (!object(input)) return;
    const type = messageText(input, "type");
    if (!announced) {
      announced = true;
      send({ reviewReady: true });
    }
    if (type === "reviewReady") return;
    if (type === "scan" && input.kind === "components") {
      if (!applying && !componentScan) await scanComponents(input);
      return;
    }
    if (type === "cancel" && componentScan) {
      invalidate();
      send({ cancelled: true });
      return;
    }
    if (type === "reviewCancel") {
      invalidate();
      send({ reviewCancelled: true, reviewRequest: optionalNumber(input.reviewRequest) });
      return;
    }
    if (!type.startsWith("review") && !type.startsWith("cleanup")) {
      // Preserve source plugin operations that do not use plans.
      if ((input.apply === true || type === "renameApply") && applying) return;
      if (input.apply === true || type === "renameApply") invalidate(true);
      await legacy?.(input);
      return;
    }
    if (applying) return;
    const reply = optionalNumber(input.reviewRequest);
    if (type === "reviewPage") {
      const pending = draft;
      if (!pending || pending.id !== input.previewId || now() >= pending.expires) {
        if (pending?.id === input.previewId) draft = undefined;
        send({
          reviewError: "The preview expired or changed. Preview it again.",
          reviewRequest: reply,
        });
      } else {
        send({ reviewDraft: draftPage(pending, input.page), reviewRequest: reply });
      }
      return;
    }
    const epoch = ++generation;
    inFlight = reply;
    try {
      if (type === "reviewConfirm") {
        const pending = draft;
        draft = undefined;
        if (!pending?.token || pending.token !== input.token || now() >= pending.expires) {
          throw new Error("The preview expired or changed. Preview it again.");
        }
        if (input.confirm !== (pending.plan.kind === "archive" ? "archive" : "apply")) {
          throw new Error("Explicit confirmation is required for this preview.");
        }
        applying = true;
        const { snapshot, targets } = await capture(pending.request, epoch, reply);
        if (now() >= pending.expires || epoch !== generation)
          throw new Error("The preview expired or changed. Preview it again.");
        const checked = validatePlan(
          pending.plan,
          previewArchiveDestination(snapshot, pending.archiveProposal),
          {
            editor: true,
            evidence: reviewedEvidence,
          },
        );
        if (!checked.valid || !checked.plan) throw new Error(checked.warnings.join(" "));
        const reviewApplied = executeOperations(checked.plan, targets, () => host.commitUndo());
        if (destination && destination.id === pending.archiveProposal) destination.proposed = false;
        version++;
        cleanup = undefined;
        send({ reviewApplied, reviewRequest: reply });
        return;
      }

      draft = undefined;
      if (type === "reviewLayout") {
        const selected = host.currentPage.selection ?? [];
        const page = input.scope === "page";
        const inside = !page && selected.length === 1 && isCategory(selected[0]!);
        const roots = page ? [host.currentPage] : selected;
        if (!roots.length) throw new Error("Select a category, frame or sibling layers.");
        const options = layoutOptions(input, page || inside ? "children" : "siblings");
        const request: CaptureRequest = {
          depth: options.depth ?? 1,
          roots,
          scope: page ? "page" : "selection",
        };
        const { snapshot } = await capture(request, epoch, reply);
        const plan =
          input.standalone === true
            ? planCompact(snapshot, options)
            : planLayout(snapshot, options);
        createDraft(
          plan,
          request,
          input.standalone === true ? "review" : "canvas",
          snapshot,
          reply,
        );
        return;
      }

      if (type === "reviewNames") {
        if (
          !Array.isArray(input.ids) ||
          !input.ids.length ||
          input.ids.length > 200 ||
          !input.ids.every(validId)
        ) {
          throw new Error("Scan first, then narrow the change to 1–200 items.");
        }
        const roots: EditorNode[] = [];
        for (let offset = 0; offset < input.ids.length; offset += 24) {
          const nodes = await Promise.all(
            input.ids.slice(offset, offset + 24).map((id) => host.getNodeByIdAsync(id)),
          );
          if (epoch !== generation || nodes.some((node) => node === null))
            throw new Error("The selection changed. Scan again.");
          roots.push(...nodes.filter((node): node is EditorNode => node !== null));
        }
        const request: CaptureRequest = { depth: 0, publication: true, roots, scope: "selection" };
        const { snapshot } = await capture(request, epoch, reply);
        const plan = planNames(snapshot, {
          find: messageText(input, "find"),
          replace: messageText(input, "to"),
          target: "siblings",
        });
        createDraft(plan, request, "names", snapshot, reply);
        return;
      }

      if (type === "reviewImport") {
        const plan = parsePlan(readImport(input.json));
        const request = await importRequest(plan, epoch);
        const { snapshot } = await capture(request, epoch, reply);
        const checked = validatePlan(plan, snapshot, { editor: true, evidence: reviewedEvidence });
        if (!checked.valid || !checked.plan) throw new Error(checked.warnings.join(" "));
        createDraft(checked.plan, request, "review", snapshot, reply);
        return;
      }

      if (type === "cleanupDestination") {
        const selection = host.currentPage.selection ?? [];
        const selected = selection.length === 1 ? selection[0] : undefined;
        const id = messageText(input, "id");
        const marked = cleanup?.nodes.find(
          (node) => node.id === id && node.archived && isDestination(node) && !node.locked,
        );
        if (input.current === true && selected && isDestination(selected) && !selected.locked) {
          destination = { id: selected.id, proposed: !hasArchiveMetadata(selected) };
        } else if (marked) destination = { id: marked.id, proposed: false };
        else
          throw new Error(
            "Select an existing, unlocked frame or section or choose a marked archive.",
          );
        cleanup = undefined;
        send({ cleanupDestination: destination.id, reviewRequest: reply });
        return;
      }

      if (type === "cleanupEvidence") {
        const evidence = readImport(input.json);
        if (!editorFileKey(host) || !object(evidence) || evidence.fileKey !== editorFileKey(host)) {
          throw new Error("The reviewed evidence belongs to a different or unverified file.");
        }
        if (cleanup) classifyComponents(cleanup, evidence);
        reviewedEvidence = evidence;
        send({ cleanupEvidence: true, reviewRequest: reply });
        return;
      }

      if (type === "cleanupExport") {
        if (!cleanup || !editorFileKey(host))
          throw new Error("Run a fresh cleanup scan with a verified file key first.");
        send({ cleanupExport: cleanup, reviewRequest: reply });
        return;
      }

      if (type === "cleanupArchive") {
        if (!editorFileKey(host) || !destination)
          throw new Error("Archive requires a verified file and a reviewed destination.");
        const { id, proposed } = destination;
        const ids = input.ids;
        if (!Array.isArray(ids) || !ids.length || ids.length > 200 || !ids.every(validId)) {
          throw new Error("Select 1–200 eligible families to preview.");
        }
        const request = fileScan(true, true);
        const { snapshot } = await capture(request, epoch, reply);
        const archiveProposal = proposed ? id : undefined;
        const plan = planArchive(
          previewArchiveDestination(snapshot, archiveProposal),
          ids,
          id,
          reviewedEvidence,
        );
        createDraft(plan, request, "review", snapshot, reply, archiveProposal);
        return;
      }

      if (type === "cleanupScan" || type === "cleanupFilter" || type === "cleanupImport") {
        if (type === "cleanupImport") {
          const report = readImport(input.json);
          const scope = object(report) ? report.scope : undefined;
          if (
            !object(report) ||
            report.schemaVersion !== 1 ||
            !Array.isArray(report.rows) ||
            !editorFileKey(host) ||
            !object(scope) ||
            scope.fileKey !== editorFileKey(host)
          ) {
            throw new Error("Choose a cleanup report for the verified current file.");
          }
        }
        const request: CaptureRequest =
          input.scope === "page"
            ? { dependencies: true, publication: true, roots: [host.currentPage], scope: "page" }
            : fileScan(true, true);
        const snapshot =
          type === "cleanupFilter" && cleanup
            ? cleanup
            : (await capture(request, epoch, reply)).snapshot;
        cleanup = snapshot;
        showCleanup(input, snapshot);
        return;
      }
    } catch (error) {
      if (epoch === generation)
        send({
          reviewError:
            error instanceof Error ? error.message : "The operation could not be completed.",
          reviewRequest: reply,
        });
    } finally {
      if (inFlight === reply) inFlight = undefined;
      if (type === "reviewConfirm") applying = false;
    }
  };
}
