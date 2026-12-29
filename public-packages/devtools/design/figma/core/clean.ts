import { audit, type FamilyAudit } from "./audit.ts";
import type { Operation, PlanV1 } from "./plan.ts";
import { createPlan, nodeConstraint, parsePlan } from "./plan.ts";
import type { SnapshotNode, SnapshotV1 } from "./snapshot.ts";
import { indexNodes, object, validId, validName } from "./snapshot.ts";

export type CleanupFilters = {
  unused?: boolean;
  archived?: boolean;
  inUse?: boolean;
  needsReview?: boolean;
  search?: string;
};

type CodeMapping = { kind: "code-connect" | "catalog"; nodeId: string; symbol: string };
type LocalReference = { nodeId: string; location: string };
type CleanupEvidence = {
  complete: boolean;
  fileKey: string;
  localReferences?: readonly LocalReference[];
  mappings: readonly CodeMapping[];
  schemaVersion: 1;
};

type CleanupRow = FamilyAudit & {
  action: "eligible-for-archive" | "already-archived" | "blocked";
  archiveEvidence?: { nodeId: string; type: "metadata" | "name-hint" };
  blockers: readonly string[];
  codeMappings: readonly CodeMapping[];
  lifecycle: "active" | "archived" | "uncertain";
  localReferences: readonly LocalReference[];
};

function readEvidence(value: unknown, fileKey: string): CleanupEvidence | undefined {
  if (value === undefined || value === null) return;
  if (
    !object(value) ||
    value.schemaVersion !== 1 ||
    typeof value.complete !== "boolean" ||
    value.fileKey !== fileKey ||
    !Array.isArray(value.mappings) ||
    value.mappings.length > 50_000 ||
    !value.mappings.every(
      (entry) =>
        object(entry) &&
        (entry.kind === "code-connect" || entry.kind === "catalog") &&
        validId(entry.nodeId) &&
        validName(entry.symbol) &&
        entry.symbol.trim().length > 0,
    ) ||
    (value.localReferences !== undefined &&
      (!Array.isArray(value.localReferences) ||
        value.localReferences.length > 50_000 ||
        !value.localReferences.every(
          (entry) =>
            object(entry) &&
            validId(entry.nodeId) &&
            validName(entry.location) &&
            entry.location.trim().length > 0,
        )))
  ) {
    throw new Error("Cleanup requires a valid reviewed code evidence report for this Figma file.");
  }
  return value as CleanupEvidence;
}

const archiveHint = /(?:^|[\s/_·.-])(?:archives?|archived|retired|deprecated)(?:$|[\s/_·.-])/i;

function lineage(node: SnapshotNode, byId: ReadonlyMap<string, SnapshotNode>) {
  const ancestors: SnapshotNode[] = [];
  let layer: SnapshotNode | undefined = node;
  while (layer) {
    ancestors.push(layer);
    layer = layer.parentId ? byId.get(layer.parentId) : undefined;
  }
  return ancestors;
}

function readArchiveEvidence(ancestors: readonly SnapshotNode[]) {
  const archived = ancestors.find((node) => node.archived === true);
  if (archived) return { nodeId: archived.id, type: "metadata" } as const;
  const hint = ancestors.find(({ name }) => archiveHint.test(name));
  return hint ? ({ nodeId: hint.id, type: "name-hint" } as const) : undefined;
}

function matches(row: CleanupRow, filters: CleanupFilters) {
  const byState =
    (!filters.unused && !filters.archived && !filters.inUse && !filters.needsReview) ||
    (filters.unused && row.usage === "no-references-in-file") ||
    (filters.archived && row.lifecycle === "archived") ||
    (filters.inUse && row.usage === "in-use") ||
    (filters.needsReview && row.action === "blocked");
  if (!byState) return false;
  const query = filters.search?.trim().toLowerCase();
  if (!query) return true;
  return [
    row.id,
    row.name,
    row.page ?? "",
    ...row.parentPath,
    ...row.codeMappings.map(({ symbol }) => symbol),
  ].some((value) => value.toLowerCase().includes(query));
}

function byNode<T extends { nodeId: string }>(entries: readonly T[]) {
  const groups = new Map<string, T[]>();
  for (const entry of entries) {
    const group = groups.get(entry.nodeId);
    if (group) group.push(entry);
    else groups.set(entry.nodeId, [entry]);
  }
  return groups;
}

export function classifyComponents(
  snapshot: SnapshotV1,
  evidence?: unknown,
  filters: CleanupFilters = {},
) {
  const auditResult = audit(snapshot, { unused: true });
  const { byId } = indexNodes(snapshot);
  const review = [
    readEvidence(snapshot.resources?.codeMappings, snapshot.fileKey),
    ...(Array.isArray(evidence) ? evidence : [evidence]).map((report) =>
      readEvidence(report, snapshot.fileKey),
    ),
  ].filter((report): report is CleanupEvidence => report !== undefined);
  const mappings = byNode(review.flatMap(({ mappings }) => mappings));
  const localCode = byNode(review.flatMap(({ localReferences }) => localReferences ?? []));
  const codeEvidenceComplete = review.some(({ complete }) => complete);
  const labeled = new Set(snapshot.nodes.flatMap(({ labelFor }) => (labelFor ? [labelFor] : [])));
  const rows: CleanupRow[] = [];
  for (const row of auditResult.families) {
    const node = byId.get(row.id);
    if (!node) continue;
    const ancestors = lineage(node, byId);
    const archiveEvidence = readArchiveEvidence(ancestors);
    const lifecycle =
      archiveEvidence?.type === "metadata"
        ? "archived"
        : archiveEvidence?.type === "name-hint"
          ? "uncertain"
          : "active";
    const ids = [row.id, ...row.variantIds];
    const codeMappings = [
      ...new Map(
        ids
          .flatMap((id) => mappings.get(id) ?? [])
          .map((mapping) => [
            JSON.stringify([mapping.nodeId, mapping.kind, mapping.symbol]),
            mapping,
          ]),
      ).values(),
    ];
    const localReferences = [
      ...new Map(
        ids
          .flatMap((id) => localCode.get(id) ?? [])
          .map((reference) => [JSON.stringify([reference.nodeId, reference.location]), reference]),
      ).values(),
    ];
    const members = ids.map((id) => byId.get(id));
    const blockers: string[] = [];
    if (lifecycle === "archived") blockers.push("already-archived");
    if (lifecycle === "uncertain") blockers.push("archive-name-needs-review");
    if (row.references) blockers.push("has-dependencies");
    if (auditResult.coverage.status !== "complete") blockers.push("usage-incomplete");
    if (row.remote || members.some((member) => member?.remote === true)) blockers.push("remote");
    else if (members.some((member) => member?.remote !== false)) blockers.push("origin-unknown");
    if (members.some((member) => member?.published === true)) blockers.push("published");
    else if (members.some((member) => member?.published !== false))
      blockers.push("publication-unknown");
    if (codeMappings.length) blockers.push("code-mapped");
    if (localReferences.length) blockers.push("code-referenced");
    if (!codeEvidenceComplete) blockers.push("code-evidence-unknown");
    if (
      members.some((member) => member?.locked || member?.mask) ||
      ancestors
        .slice(1)
        .some(
          (ancestor) =>
            ancestor.locked ||
            ancestor.remote ||
            ancestor.mask ||
            ancestor.type === "INSTANCE" ||
            ancestor.type === "COMPONENT" ||
            ancestor.type === "COMPONENT_SET",
        )
    ) {
      blockers.push("locked-or-protected-parent");
    }
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent?.layoutMode && parent.layoutMode !== "NONE") blockers.push("auto-layout-parent");
    if (!node.bounds || !node.parentId || !byId.has(node.parentId))
      blockers.push("missing-source-geometry");
    if (labeled.has(node.id)) blockers.push("linked-label");
    if (snapshot.historical) blockers.push("historical-revision");
    const action =
      lifecycle === "archived"
        ? "already-archived"
        : blockers.length
          ? "blocked"
          : "eligible-for-archive";
    rows.push({
      ...row,
      action,
      archiveEvidence,
      blockers,
      codeMappings,
      lifecycle,
      localReferences,
    });
  }
  return {
    coverage: auditResult.coverage,
    rows: rows.filter((row) => matches(row, filters)),
    summary: {
      archived: rows.filter(({ lifecycle }) => lifecycle === "archived").length,
      blocked: rows.filter(({ action }) => action === "blocked").length,
      codeEvidence: codeEvidenceComplete ? "reviewed" : "unknown",
      eligible: rows.filter(({ action }) => action === "eligible-for-archive").length,
      families: rows.length,
      inUse: rows.filter(({ usage }) => usage === "in-use").length,
      unusedInThisFile: rows.filter(({ usage }) => usage === "no-references-in-file").length,
    },
    warnings: [
      ...auditResult.warnings,
      ...(codeEvidenceComplete
        ? []
        : ["Supply a reviewed file-specific code evidence report to assess archive eligibility."]),
    ],
  };
}

const supportedDestinations = new Set(["CANVAS", "PAGE", "SECTION", "FRAME"]);

export function planArchive(
  snapshot: SnapshotV1,
  reviewedIds: readonly string[],
  archiveId: string,
  evidence?: unknown,
): PlanV1 {
  const ids = [...new Set(reviewedIds)].sort();
  if (
    !ids.length ||
    ids.length !== reviewedIds.length ||
    ids.length > 200 ||
    !ids.every(validId) ||
    !validId(archiveId)
  ) {
    throw new Error("Choose 1–200 distinct component families and an archive destination.");
  }
  const plan = createPlan(snapshot, "archive", { archiveTo: archiveId, candidateIds: ids });
  const { byId, children } = indexNodes(snapshot);
  const destination = byId.get(archiveId);
  if (
    destination?.archived !== true ||
    !supportedDestinations.has(destination.type) ||
    (destination.layoutMode && destination.layoutMode !== "NONE") ||
    lineage(destination, byId).some(
      (node) =>
        node.locked ||
        node.remote ||
        node.mask ||
        node.clipsContent ||
        node.type === "INSTANCE" ||
        node.type === "COMPONENT" ||
        node.type === "COMPONENT_SET",
    )
  ) {
    return {
      ...plan,
      conflicts: ["Choose an existing, unlocked archive container marked with archive metadata."],
    };
  }
  const rows = new Map(
    classifyComponents(snapshot, evidence).rows.map((entry) => [entry.id, entry]),
  );
  const operationInputs: Operation[] = [];
  const checked = new Map<string, SnapshotNode>();
  const addNeighborhood = (node: SnapshotNode) => {
    checked.set(node.id, node);
    for (const child of children.get(node.id) ?? []) checked.set(child.id, child);
  };
  for (const layer of lineage(destination, byId)) addNeighborhood(layer);
  const skipped: PlanV1["skipped"][number][] = [];
  const selected = new Set(ids);
  for (const id of ids) {
    const row = rows.get(id);
    const node = byId.get(id);
    if (row?.action !== "eligible-for-archive" || !node?.bounds || !node.parentId) {
      skipped.push({ id, reason: row?.blockers.join(", ") || "Unknown component family." });
      continue;
    }
    const ancestors = lineage(node, byId);
    if (ancestors.slice(1).some((ancestor) => selected.has(ancestor.id))) {
      skipped.push({ id, reason: "A selected ancestor would already move this family." });
      continue;
    }
    const siblings = children.get(node.parentId) ?? [];
    const index = siblings.findIndex((sibling) => sibling.id === node.id);
    for (const layer of ancestors) addNeighborhood(layer);
    for (const variant of row.variantIds) {
      const member = byId.get(variant);
      if (member) addNeighborhood(member);
    }
    operationInputs.push({
      after: { parentId: archiveId },
      before: { bounds: node.bounds, index, parentId: node.parentId },
      id,
      kind: "archive",
    });
  }
  const conflicts = skipped.length
    ? ["Some selected component families cannot be archived. Review the blockers."]
    : [];
  return parsePlan({
    ...plan,
    conflicts,
    constraints: [...checked.values()]
      .map(nodeConstraint)
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
    operations: conflicts.length ? [] : operationInputs,
    skipped,
    summary: { archiveId, archiveName: destination.name, reviewed: ids.length },
  });
}
