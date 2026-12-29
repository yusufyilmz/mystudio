import { planCompact } from "./compact.ts";
import { type LayoutOptions, layoutOptions } from "./layout-geometry.ts";
import {
  createPlan,
  layoutNodeConstraint,
  nodeConstraint,
  type Operation,
  type PlanV1,
} from "./plan.ts";
import { indexNodes, isComponentMaster, type SnapshotNode, type SnapshotV1 } from "./snapshot.ts";

export type NameOptions = LayoutOptions & { find: string; replace: string };
const limit = 200;

function nameKey(name: string) {
  return name
    .toLowerCase()
    .split("/")
    .map((part) => part.trim())
    .join("/");
}

function usableName(name: string) {
  return (
    name.length <= 240 &&
    !Array.from(name).some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) &&
    name.split("/").every((part) => part.trim().length > 0)
  );
}

const isDocumentBoundary = ({ type }: SnapshotNode) =>
  type === "PAGE" || type === "CANVAS" || type === "DOCUMENT";

function renameBlocker(node: SnapshotNode, ancestor = false) {
  if (node.published === true)
    return `“${node.name}” is published. Rename only unpublished components.`;
  if (node.remote) return `“${node.name}” comes from a remote library. Edit in its source file.`;
  if (node.archived) return `“${node.name}” is archived. Use an active layer instead.`;
  if (
    node.visible === false ||
    node.locked ||
    (ancestor && node.properties?.sectionContentsHidden === true)
  ) {
    return `“${node.name}” is locked or hidden. Unlock or show the layer first.`;
  }
  if (ancestor && node.type === "INSTANCE")
    return `“${node.name}” is an instance. Edit the main component instead.`;
  if (isComponentMaster(node.type) && node.published !== false)
    return `Publication status for “${node.name}” could not be verified. Preview it in Figma.`;
  return undefined;
}

export function planNames(snapshot: SnapshotV1, options: NameOptions): PlanV1 {
  const settings = layoutOptions(options);
  const plan = createPlan(snapshot, "organize", {
    ...settings,
    find: options.find,
    replace: options.replace,
  });
  if (!options.find || options.find.length > 240 || options.replace.length > 240) {
    return {
      ...plan,
      conflicts: ["Enter nonempty text to find and keep each input within 240 characters."],
    };
  }
  const { byId, children } = indexNodes(snapshot);
  const inspected = new Map<string, SnapshotNode>();
  const publicationChecks = new Set<string>();
  const scoped = snapshot.roots.map((id) => byId.get(id));
  if (scoped.some((node) => !node))
    return { ...plan, conflicts: ["A requested rename root is missing."] };
  const namesByParent = new Map<string, Set<string>>();
  const operations: Operation[] = [];
  const skipped: PlanV1["skipped"][number][] = [];
  const pending = scoped.filter((node): node is SnapshotNode => node !== undefined).reverse();

  while (pending.length) {
    const node = pending.pop()!;
    inspected.set(node.id, node);
    if (
      settings.target === "children" &&
      !["INSTANCE", "COMPONENT", "COMPONENT_SET"].includes(node.type)
    ) {
      if (node.properties?.childrenComplete === false) {
        return { ...plan, conflicts: ["The rename scope does not contain every descendant."] };
      }
      const descendants = children.get(node.id) ?? [];
      for (let index = descendants.length - 1; index >= 0; index--)
        pending.push(descendants[index]!);
    }
    const after = node.name.split(options.find).join(options.replace);
    if (after === node.name) continue;

    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    publicationChecks.add(node.id);
    let blocker = isDocumentBoundary(node) ? "Select a layer inside a page." : renameBlocker(node);
    let pageKnown = false;
    for (
      let ancestor = parent;
      ancestor;
      ancestor = ancestor.parentId ? byId.get(ancestor.parentId) : undefined
    ) {
      inspected.set(ancestor.id, ancestor);
      if (isDocumentBoundary(ancestor)) {
        blocker ??= renameBlocker(ancestor, true);
        pageKnown = true;
        break;
      }
      publicationChecks.add(ancestor.id);
      blocker ??= renameBlocker(ancestor, true);
    }
    if (!blocker && !pageKnown)
      blocker = "The parent path could not be verified. Capture the layer and its ancestors again.";
    if (blocker) {
      skipped.push({
        id: node.id,
        reason: blocker,
      });
      continue;
    }
    if (
      !parent ||
      node.properties?.parentKnown === false ||
      parent.properties?.childrenComplete === false ||
      (parent.properties?.childrenComplete !== true &&
        snapshot.coverage.nodes.status !== "complete")
    ) {
      return { ...plan, conflicts: ["Missing sibling coverage for the proposed names."] };
    }
    if (!usableName(after)) {
      return {
        ...plan,
        conflicts: ["Check empty folders, control characters or names over 240 characters."],
      };
    }
    inspected.set(parent.id, parent);
    let siblingNames = namesByParent.get(parent.id);
    if (!siblingNames) {
      siblingNames = new Set<string>();
      for (const sibling of children.get(parent.id) ?? []) {
        inspected.set(sibling.id, sibling);
        siblingNames.add(nameKey(sibling.name));
      }
      namesByParent.set(parent.id, siblingNames);
    }
    const key = nameKey(after);
    if (key !== nameKey(node.name) && siblingNames.has(key)) {
      return { ...plan, conflicts: [`Name conflict · ${after}`] };
    }
    siblingNames.add(key);
    operations.push({ after, before: node.name, id: node.id, kind: "rename" });
    if (operations.length > limit)
      return { ...plan, conflicts: ["Narrow the name changes to 1–200 layers."] };
  }

  const compact = settings.compact ? planCompact(snapshot, settings) : undefined;
  if (compact?.conflicts.length) return { ...plan, conflicts: compact.conflicts };
  const constraints = new Map(
    [...inspected.values()].map((node) => [
      node.id,
      publicationChecks.has(node.id) ? nodeConstraint(node) : layoutNodeConstraint(node),
    ]),
  );
  for (const entry of compact?.constraints ?? []) {
    if (!constraints.has(entry.id)) constraints.set(entry.id, entry);
  }
  return {
    ...plan,
    constraints: [...constraints.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
    operations: [...operations, ...(compact?.operations ?? [])],
    skipped: [...skipped, ...(compact?.skipped ?? [])],
    summary: { ...compact?.summary, renamed: operations.length },
  };
}
