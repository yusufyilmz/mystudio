import { indexNodes, nodeUrl, type SnapshotV1, validBounds } from "./snapshot.ts";

type InspectRow = {
  id: string;
  parentId: string | null;
  type: string;
  name: string;
  url: string;
  depth: number;
  childCount: number;
  coordinates?: "parent-local" | "absolute";
  width?: number;
  height?: number;
  hidden: boolean;
  locked: boolean;
  componentId?: string;
  bindings: string[];
  styles: string[];
  effectCount: number;
};

export function inspect(snapshot: SnapshotV1) {
  const { byId, children } = indexNodes(snapshot);
  const seen = new Set<string>();
  const pending = snapshot.roots.map((id) => ({ depth: 0, hidden: false, id })).reverse();
  const items: InspectRow[] = [];
  let hidden = 0;
  let instances = 0;
  let withBindings = 0;
  let withStyles = 0;
  let withEffects = 0;
  while (pending.length) {
    const entry = pending.pop()!;
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    const node = byId.get(entry.id);
    if (!node) continue;
    const isHidden = entry.hidden || node.visible === false;
    const descendants = children.get(node.id) ?? [];
    const bindingFields = Object.keys(node.bindings ?? {}).sort();
    const styleFields = Object.keys(node.styles ?? {}).sort();
    const absolute = node.properties?.absoluteBounds;
    const rectangle = node.bounds ?? (validBounds(absolute) ? absolute : undefined);
    if (isHidden) hidden++;
    if (node.type === "INSTANCE") instances++;
    if (bindingFields.length) withBindings++;
    if (styleFields.length) withStyles++;
    if (node.effects?.length) withEffects++;
    items.push({
      childCount: descendants.length,
      depth: entry.depth,
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      type: node.type,
      url: nodeUrl(snapshot.fileKey, node.id),
      ...(rectangle
        ? {
            coordinates: node.bounds ? "parent-local" : "absolute",
            height: rectangle.height,
            width: rectangle.width,
          }
        : {}),
      bindings: bindingFields,
      componentId: node.componentId,
      effectCount: node.effects?.length ?? 0,
      hidden: isHidden,
      locked: node.locked === true,
      styles: styleFields,
    });
    for (let index = descendants.length - 1; index >= 0; index--) {
      pending.push({ depth: entry.depth + 1, hidden: isHidden, id: descendants[index]!.id });
    }
  }

  return {
    items,
    summary: { hidden, instances, layers: items.length, withBindings, withEffects, withStyles },
    warnings: Object.entries(snapshot.coverage).flatMap(([key, coverage]) =>
      coverage.status === "complete" || !coverage.reason ? [] : [`${key} · ${coverage.reason}`],
    ),
  };
}
