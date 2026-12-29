import type { Coverage, SnapshotNode, SnapshotV1 } from "./snapshot.ts";
import { indexNodes, nodeUrl, object, validId } from "./snapshot.ts";

export type ComponentUsage = "in-use" | "no-references-in-file" | "unknown";

export type FamilyAudit = {
  id: string;
  name: string;
  url: string;
  pageId?: string;
  page?: string;
  parentPath: readonly string[];
  variantIds: readonly string[];
  remote: boolean;
  usage: ComponentUsage;
  references: number;
  activePlacements: number;
  swapReferences: number;
  instanceIds: readonly string[];
};

export type AuditFilters = { duplicates?: boolean; unused?: boolean };
type DuplicateRule = "normalized-name" | "shared-leaf" | "sampled-structure";
type Finding = {
  id: string;
  rule: DuplicateRule | "unused";
  nodeIds: readonly string[];
};

type ReferenceCount = {
  references: number;
  activePlacements: number;
  swapReferences: number;
  instanceIds: string[];
};

const isMaster = (node: SnapshotNode) => node.type === "COMPONENT" || node.type === "COMPONENT_SET";
const isPage = (node: SnapshotNode) => node.type === "CANVAS" || node.type === "PAGE";
const order = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function normalizeFamilyName(name: string) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/^my\s*(?:dev\s*)?studio\s*\/\s*/, "")
    .replace(/(?:\s*\(\s*copy(?:\s+\d+)?\s*\)|\s+copy(?:\s+\d+)?)$/, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function parentPath(node: SnapshotNode, byId: ReadonlyMap<string, SnapshotNode>) {
  const names: string[] = [];
  let parent = node.parentId ? byId.get(node.parentId) : undefined;
  let page: SnapshotNode | undefined;
  // Paths are display examples. Coverage and dependencies use the uncapped graph.
  while (parent && names.length < 40) {
    if (isPage(parent)) {
      page = parent;
      break;
    }
    names.push(parent.name);
    parent = parent.parentId ? byId.get(parent.parentId) : undefined;
  }
  return { page: page?.name, pageId: page?.id, parentPath: names.reverse() };
}

function inactiveLayers(snapshot: SnapshotV1, byId: ReadonlyMap<string, SnapshotNode>) {
  const inactive = new Map<string, boolean>();
  for (const layer of snapshot.nodes) {
    const path: SnapshotNode[] = [];
    let parent: SnapshotNode | undefined = layer;
    while (parent && !inactive.has(parent.id)) {
      path.push(parent);
      parent = parent.parentId ? byId.get(parent.parentId) : undefined;
    }
    let inside = parent
      ? Boolean(inactive.get(parent.id) || isMaster(parent) || parent.type === "INSTANCE")
      : false;
    for (let index = path.length - 1; index >= 0; index--) {
      const current = path[index];
      if (!current) continue;
      inside ||= current.visible === false || current.archived === true;
      inactive.set(current.id, inside);
      inside ||= isMaster(current) || current.type === "INSTANCE";
    }
  }
  return inactive;
}

function swapTargets(node: SnapshotNode) {
  const found: { key?: string; id?: string }[] = [];
  for (const value of [
    node.properties?.componentProperties,
    node.properties?.componentPropertyDefinitions,
  ]) {
    if (!object(value)) continue;
    for (const property of Object.values(value)) {
      if (!object(property) || property.type !== "INSTANCE_SWAP") continue;
      const target = property.value ?? property.defaultValue;
      if (target !== undefined) found.push(validId(target) ? { id: target } : {});
      if (Array.isArray(property.preferredValues)) {
        for (const choice of property.preferredValues) {
          found.push(object(choice) && validId(choice.key) ? { key: choice.key } : {});
        }
      }
    }
  }
  return found;
}

function resourceComponent(snapshot: SnapshotV1, id: string) {
  const component = snapshot.resources?.components;
  const sets = snapshot.resources?.componentSets;
  return (
    (component && Object.getOwnPropertyDescriptor(component, id)?.value) ??
    (sets && Object.getOwnPropertyDescriptor(sets, id)?.value)
  );
}

function familyIndex(snapshot: SnapshotV1) {
  const { byId, children } = indexNodes(snapshot);
  const familyByNode = new Map<string, string>();
  const variantIds = new Map<string, string[]>();
  const byKey = new Map<string, string>();
  for (const node of snapshot.nodes) {
    if (!isMaster(node)) continue;
    const parent = node.parentId && byId.get(node.parentId);
    const familyId =
      node.type === "COMPONENT" && parent && parent.type === "COMPONENT_SET" ? parent.id : node.id;
    familyByNode.set(node.id, familyId);
    if (node.key) byKey.set(node.key, node.id);
    if (node.id !== familyId) {
      const siblings = variantIds.get(familyId);
      if (siblings) siblings.push(node.id);
      else variantIds.set(familyId, [node.id]);
    }
  }
  for (const resources of [
    snapshot.resources?.components ?? {},
    snapshot.resources?.componentSets ?? {},
  ]) {
    for (const [id, resource] of Object.entries(resources)) {
      if (object(resource) && validId(resource.key) && !byKey.has(resource.key)) {
        byKey.set(resource.key, id);
      }
    }
  }
  return { byId, byKey, children, familyByNode, variantIds };
}

function collectReferences(snapshot: SnapshotV1, index: ReturnType<typeof familyIndex>) {
  const inactive = inactiveLayers(snapshot, index.byId);
  const counts = new Map<string, ReferenceCount>();
  let totalInstances = 0;
  let unresolved = 0;
  let external = 0;

  // Sort sources once so bounded examples are stable even if a transport reorders its map.
  const ordered = [...snapshot.nodes].sort((a, b) => order(a.id, b.id));
  for (const node of ordered) {
    const referenced = new Map<string, "instance" | "swap">();
    const add = (target: string | undefined, kind: "instance" | "swap") => {
      const familyId = target && index.familyByNode.get(target);
      if (familyId) {
        if (!referenced.has(familyId)) referenced.set(familyId, kind);
      } else {
        const resource = target && resourceComponent(snapshot, target);
        if (object(resource) && resource.remote === true) external++;
        else unresolved++;
      }
    };
    if (node.type === "INSTANCE") {
      totalInstances++;
      add(node.componentId, "instance");
    }
    for (const { id, key } of swapTargets(node))
      add(id ?? (key ? index.byKey.get(key) : undefined), "swap");
    for (const [id, kind] of referenced) {
      let count = counts.get(id);
      if (!count) {
        count = { activePlacements: 0, instanceIds: [], references: 0, swapReferences: 0 };
        counts.set(id, count);
      }
      count.references++;
      if (kind === "swap") count.swapReferences++;
      else {
        if (!inactive.get(node.id)) count.activePlacements++;
        if (count.instanceIds.length < 8) count.instanceIds.push(node.id);
      }
    }
  }
  return { counts, external, totalInstances, unresolved };
}

function usageCoverage(snapshot: SnapshotV1, unresolved: number): Coverage {
  if (snapshot.coverage.usage.status !== "complete") return snapshot.coverage.usage;
  if (snapshot.scope !== "file") {
    return { reason: "Only a full file scan can rule out local references.", status: "partial" };
  }
  if (snapshot.coverage.nodes.status !== "complete") {
    return { reason: "The file hierarchy is incomplete.", status: "partial" };
  }
  if (unresolved)
    return { reason: `${unresolved} references could not be resolved.`, status: "partial" };
  return { status: "complete" };
}

function duplicateFindings(
  fileKey: string,
  families: readonly FamilyAudit[],
  { byId, children }: ReturnType<typeof familyIndex>,
) {
  const groups = new Map<string, { rule: DuplicateRule; ids: string[] }>();
  function add(rule: DuplicateRule, key: string, id: string) {
    if (!key) return;
    const composite = `${rule}/${key}`;
    const group = groups.get(composite);
    if (group) group.ids.push(id);
    else groups.set(composite, { ids: [id], rule });
  }
  for (const family of families) {
    if (family.remote) continue;
    add("normalized-name", normalizeFamilyName(family.name), family.id);
    if (/(^|[ /])(icons?|artwork)\b/i.test(family.name)) continue;
    const leaf = normalizeFamilyName(family.name.slice(family.name.lastIndexOf("/") + 1));
    if (
      !/^(?:item|content|label|header|footer|icon|tile|body|default|section|button|card|row|group|list|part|control|root|layouts)$/.test(
        leaf,
      )
    ) {
      add("shared-leaf", leaf, family.id);
    }
    const representative = family.variantIds[0] ?? family.id;
    const sample = byId.get(representative);
    const parts = children.get(representative) ?? [];
    if (
      sample?.bounds &&
      parts.length >= 2 &&
      parts.length <= 24 &&
      parts.some((child) => ["FRAME", "INSTANCE", "TEXT", "SLOT"].includes(child.type))
    ) {
      add(
        "sampled-structure",
        JSON.stringify([
          family.variantIds.length,
          sample.bounds.width,
          sample.bounds.height,
          sample.layoutMode,
          parts.map((part) => [part.type, part.name, part.bounds?.width, part.bounds?.height]),
        ]),
        family.id,
      );
    }
  }
  const findings = new Map<string, Finding>();
  for (const { ids, rule } of groups.values()) {
    if (ids.length < 2) continue;
    const key = ids.join("/");
    // Prefer a name match over another signal for the exact same group.
    const existing = findings.get(key);
    if (existing && (existing.rule === "normalized-name" || rule !== "normalized-name")) continue;
    const finding = { id: `${rule}/${fileKey}/${ids[0]}`, nodeIds: ids, rule };
    findings.set(key, finding);
  }
  return [...findings.values()].sort((a, b) => order(a.id, b.id));
}

export function audit(snapshot: SnapshotV1, filters: AuditFilters = {}) {
  const index = familyIndex(snapshot);
  const all = collectReferences(snapshot, index);
  const brokenParents =
    snapshot.scope === "file" &&
    snapshot.nodes.some(({ parentId }) => parentId !== null && !index.byId.has(parentId));
  const coverage = brokenParents
    ? ({ reason: "Some family or instance parents are missing.", status: "partial" } as const)
    : usageCoverage(snapshot, all.unresolved);
  const families: FamilyAudit[] = [];
  const ordered = [...index.familyByNode.entries()].sort(([a], [b]) => order(a, b));
  for (const [id, familyId] of ordered) {
    if (id !== familyId) continue;
    const node = index.byId.get(id);
    if (!node) continue;
    const count = all.counts.get(id);
    const resource = resourceComponent(snapshot, id);
    const remote = node.remote === true || (object(resource) && resource.remote === true);
    const none = coverage.status === "complete" && !remote;
    families.push({
      ...parentPath(node, index.byId),
      activePlacements: count?.activePlacements ?? 0,
      id,
      instanceIds: count?.instanceIds ?? [],
      name: node.name,
      references: count?.references ?? 0,
      remote,
      swapReferences: count?.swapReferences ?? 0,
      url: nodeUrl(snapshot.fileKey, id),
      usage: count?.references ? "in-use" : none ? "no-references-in-file" : "unknown",
      variantIds: (index.variantIds.get(id) ?? []).sort(order),
    });
  }
  const duplicates =
    filters.duplicates || !filters.unused
      ? duplicateFindings(snapshot.fileKey, families, index)
      : [];
  const unused =
    filters.unused || !filters.duplicates
      ? families
          .filter((row) => row.usage === "no-references-in-file")
          .map(
            ({ id }): Finding => ({
              id: `unused/${snapshot.fileKey}/${id}`,
              nodeIds: [id],
              rule: "unused",
            }),
          )
      : [];
  return {
    coverage,
    families,
    findings: [...duplicates, ...unused],
    summary: {
      duplicateGroups: duplicates.length,
      externalReferences: all.external,
      families: families.length,
      instances: all.totalInstances,
      linkedReferences: families.reduce((total, row) => total + row.references, 0),
      remoteFamilies: families.filter((row) => row.remote).length,
      scope: snapshot.scope,
      unresolvedReferences: all.unresolved,
      unusedFamilies: unused.length,
    },
    warnings: coverage.reason ? [coverage.reason] : [],
  };
}
