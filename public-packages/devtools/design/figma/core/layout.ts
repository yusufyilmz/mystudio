import {
  encloses,
  enclosing,
  families,
  intersects,
  isCategory,
  isPage,
  isSafeTransform,
  type LayoutOptions,
  type LayoutSettings,
  layoutOptions,
  type Measured,
  packFamilies,
} from "./layout-geometry.ts";
import { createPlan, layoutNodeConstraint, type Operation, type PlanV1 } from "./plan.ts";
import { type Bounds, indexNodes, type SnapshotNode, type SnapshotV1 } from "./snapshot.ts";

export type { LayoutOptions } from "./layout-geometry.ts";

type Skip = PlanV1["skipped"][number];
const maxGeometry = 100_000;
const maxSiblingCount = 5000;
const maxWork = 1_500_000;
const bottomPadding = 32;

class SearchBudgetError extends Error {}

function boxSize(box: Bounds) {
  return { area: box.width * box.height, height: box.height, width: box.width };
}

function equalBox(a: Bounds | undefined, b: Bounds) {
  return (
    a !== undefined && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height
  );
}

function measured(node: SnapshotNode, changed: ReadonlyMap<string, Bounds>): Measured {
  const box = changed.get(node.id) ?? node.bounds;
  if (!box || !isSafeTransform(node)) {
    throw new Error(`Cannot verify local bounds for “${node.name}”.`);
  }
  return { box, node };
}

function movable(node: SnapshotNode) {
  return node.visible !== false && !node.locked && !node.mask && isSafeTransform(node);
}

function localBounds(box: Bounds): Bounds {
  return { ...box, x: 0, y: 0 };
}

function compareId(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

type Context = ReturnType<typeof indexNodes> & {
  snapshot: SnapshotV1;
  allowGrowth: boolean;
  settings: LayoutSettings;
  track: (node: SnapshotNode) => void;
  spend: (cost?: number) => void;
  changed: Map<string, Bounds>;
  journal: [string, Bounds | undefined][];
  skipped: Skip[];
};

function changeBounds(context: Context, node: SnapshotNode, box: Bounds) {
  if (equalBox(context.changed.get(node.id) ?? node.bounds, box)) return;
  context.journal.push([node.id, context.changed.get(node.id)]);
  context.changed.set(node.id, box);
}

function rollbackPreview(context: Context, offset: number) {
  for (let cursor = context.journal.length - 1; cursor >= offset; cursor--) {
    const [id, before] = context.journal[cursor]!;
    if (before) context.changed.set(id, before);
    else context.changed.delete(id);
  }
  context.journal.length = offset;
}

function requireNeighbors(context: Context, parent: SnapshotNode) {
  const complete = parent.properties?.childrenComplete;
  if (
    complete === false ||
    (complete !== true && context.snapshot.coverage.nodes.status !== "complete")
  ) {
    throw new Error(`Incomplete sibling coverage inside “${parent.name}”.`);
  }
  const neighbors = context.children.get(parent.id) ?? [];
  if (neighbors.some((node) => node.properties?.parentKnown === false)) {
    throw new Error(`Incomplete parent coverage inside “${parent.name}”.`);
  }
  if (neighbors.length > maxSiblingCount) throw new Error("Choose up to 5,000 direct siblings.");
  context.track(parent);
  for (const node of neighbors) context.track(node);
  context.spend(neighbors.length);
  return neighbors;
}

function parentOf(context: Context, node: SnapshotNode) {
  const parent = node.parentId === null ? undefined : context.byId.get(node.parentId);
  if (!parent || node.properties?.parentKnown === false) {
    throw new Error(`Missing parent coverage for “${node.name}”.`);
  }
  return parent;
}

function canArrange(context: Context, parent: SnapshotNode) {
  if (!isPage(parent) && !isCategory(parent))
    throw new Error("Choose a page or a freeform frame or section.");
  let node: SnapshotNode | undefined = parent;
  while (node) {
    context.track(node);
    if (isPage(node)) return;
    if (
      !isCategory(node) ||
      !movable(node) ||
      node.clipsContent ||
      (node.layoutMode && node.layoutMode !== "NONE")
    ) {
      throw new Error(`“${node.name}” is locked, clipped, transformed or outside freeform layout.`);
    }
    node = parentOf(context, node);
  }
}

function placed(box: Bounds, x: number, y: number): Bounds {
  return { ...box, x: box.x + x, y: box.y + y };
}

function occupiedOrigin(
  context: Context,
  boxes: readonly Bounds[],
  fixed: readonly Bounds[],
  anchor: Bounds,
  search: boolean,
  accept: (occupied: Bounds) => boolean,
  score?: (occupied: Bounds) => number,
) {
  const { gapX, gapY } = context.settings;
  const envelope = enclosing(boxes);
  const x = new Set([anchor.x]);
  const y = new Set([anchor.y]);
  if (search && fixed.length) {
    const obstacles = [...fixed].sort((a, b) => a.y - b.y || a.x - b.x);
    const candidates = obstacles.slice(0, 12);
    candidates.push(enclosing(fixed));
    for (const box of candidates) {
      x.add(Math.max(anchor.x, box.x + box.width + gapX));
      y.add(Math.max(anchor.y, box.y + box.height + gapY));
    }
  }
  const shift = [...x]
    .flatMap((left) => [...y].map((top) => ({ left, top })))
    .sort((a, b) => a.left - b.left + a.top - b.top || a.top - b.top || a.left - b.left);
  let best: { left: number; top: number; score: number } | undefined;
  attempts: for (const { left, top } of shift) {
    const box = placed(envelope, left, top);
    if (!accept(box)) continue;
    const cost = score?.(box) ?? 0;
    if (best && cost >= best.score) continue;
    for (const obstacle of fixed) {
      context.spend();
      if (!intersects(box, obstacle, gapX, gapY)) continue;
      for (const part of boxes) {
        context.spend();
        if (intersects(placed(part, left, top), obstacle, gapX, gapY)) continue attempts;
      }
    }
    best = { left, score: cost, top };
    if (!score) break;
  }
  return best;
}

function verifyOutwardFit(context: Context, category: SnapshotNode, candidate: Bounds) {
  const host = parentOf(context, category);
  canArrange(context, host);
  const neighbors = requireNeighbors(context, host);
  if (neighbors.some(({ mask }) => mask === true))
    throw new Error("A mask prevents safe changes in the containing category.");
  const original = measured(category, context.changed).box;
  if (equalBox(original, candidate)) return;
  const neighborhood = neighbors.map((node) => measured(node, context.changed));
  const { groups, orphaned } = families(neighborhood, context.spend);
  const family = groups.find(({ items }) => items[0]!.node.id === category.id);
  const labels = family?.items.slice(1) ?? [];
  const allBoxes = [candidate, ...labels.map(({ box }) => box)];
  const anchor = enclosing(allBoxes);
  const parts = allBoxes.map((box) => placed(box, -anchor.x, -anchor.y));
  const familyIds = new Set([category.id, ...labels.map(({ node }) => node.id)]);
  const others = neighborhood.filter(({ node }) => !familyIds.has(node.id)).map(({ box }) => box);
  const hostBox = isPage(host) ? undefined : measured(host, context.changed).box;
  const canFit = (box: Bounds) => !hostBox || encloses(localBounds(hostBox), box);
  const relocate =
    context.settings.relocate &&
    labels.every(({ node }) => movable(node)) &&
    orphaned.every(({ node }) => node.visible === false);
  const applyPosition = ({ left, top }: { left: number; top: number }) => {
    const x = left - anchor.x;
    const y = top - anchor.y;
    const next = placed(candidate, x, y);
    changeBounds(context, category, next);
    for (const label of labels) changeBounds(context, label.node, placed(label.box, x, y));
    return placed(anchor, x, y);
  };
  const position = occupiedOrigin(context, parts, others, anchor, relocate, canFit);
  if (position) {
    applyPosition(position);
    return;
  }

  // A top-level section may grow around a nested category if the page has clear space.
  if (context.allowGrowth && relocate && hostBox && host.type === "SECTION") {
    const page = parentOf(context, host);
    if (isPage(page)) {
      const adjacent = requireNeighbors(context, page)
        .filter(({ id }) => id !== host.id)
        .map((node) => measured(node, context.changed).box);
      const expansion = occupiedOrigin(
        context,
        parts,
        others,
        anchor,
        true,
        (box) => {
          const grown = resizedHost(hostBox, box);
          if (grown.width > maxGeometry || grown.height > maxGeometry || box.x < 0 || box.y < 0)
            return false;
          return adjacent.every((neighbor) => {
            context.spend();
            return !intersects(grown, neighbor);
          });
        },
        (box) => boxSize(resizedHost(hostBox, box)).area,
      );
      if (expansion) {
        const next = applyPosition(expansion);
        changeBounds(context, host, resizedHost(hostBox, next));
        return;
      }
    }
  }
  throw new Error("The new bounds would overlap nearby layers or overflow the parent.");
}

function resizedHost(before: Bounds, child: Bounds): Bounds {
  return {
    ...before,
    height: Math.max(before.height, Math.ceil(child.y + child.height + 32)),
    width: Math.max(before.width, Math.ceil(child.x + child.width + 32)),
  };
}

function rearrange(
  context: Context,
  parent: SnapshotNode,
  selected: ReadonlySet<string> | undefined,
  depth: number,
  compact: boolean,
  nested = false,
) {
  canArrange(context, parent);
  const children = requireNeighbors(context, parent);
  if (children.some(({ mask }) => mask === true))
    throw new Error("A mask prevents safe changes in this category.");
  if (selected && children.filter(({ id }) => selected.has(id)).length !== selected.size) {
    throw new Error("Choose peer layers with the same parent.");
  }
  const direct = children.map((node) => measured(node, context.changed));
  const { groups, headings, orphaned } = families(direct, context.spend);
  const groupsToMove = groups.filter((group) => !selected || selected.has(group.items[0]!.node.id));
  const affected = new Set(groupsToMove.flatMap(({ items }) => items.map(({ node }) => node.id)));
  if (orphaned.some(({ node }) => node.visible !== false)) {
    throw new Error(
      "A Family label has no unambiguous nearby layer. Align the label above its family first.",
    );
  }
  if (selected) {
    for (const node of children) {
      if (selected.has(node.id) && !affected.has(node.id)) {
        context.skipped.push({
          id: node.id,
          reason: "This heading or label must stay with its category.",
        });
      }
    }
  }
  const moves = groupsToMove.filter(({ items }) => {
    if (items.every(({ node }) => movable(node))) return true;
    const node = items[0]!.node;
    context.skipped.push({
      id: node.id,
      reason: "The layer or its linked label is locked, hidden or protected.",
    });
    return false;
  });
  const movables = new Set(moves.flatMap(({ items }) => items.map(({ node }) => node.id)));
  const fitting = !selected && !isPage(parent);
  const oldBox = fitting
    ? measured(parent, context.changed).box
    : enclosing(moves.map(({ box }) => box));

  if (compact && depth > 1) {
    for (const { items } of moves) {
      const node = items[0]!.node;
      if (!isCategory(node)) continue;
      const offset = context.journal.length;
      const skipOffset = context.skipped.length;
      try {
        rearrange(context, node, undefined, depth - 1, true, true);
      } catch (error) {
        if (error instanceof SearchBudgetError) throw error;
        rollbackPreview(context, offset);
        context.skipped.length = skipOffset;
        context.skipped.push({
          id: node.id,
          reason: error instanceof Error ? error.message : "Unsafe container.",
        });
      }
    }
  }

  // Re-measure resized descendants, retaining the original label alignment.
  for (const family of moves) {
    family.items = family.items.map(({ node }) => measured(node, context.changed));
    family.box = enclosing(family.items.map(({ box }) => box));
  }
  if (!moves.length) {
    if (nested) throw new Error("No eligible content layers.");
    return { after: oldBox, before: oldBox, items: 0, lanes: 0, pairs: 0 };
  }

  const fixed = direct.filter(({ node }) => !movables.has(node.id));
  const headingIds = new Set(headings.map(({ node }) => node.id));
  const obstructions = fitting ? fixed.filter(({ node }) => !headingIds.has(node.id)) : fixed;
  const leftHeadings = headings.filter(({ node }) => !/^Back to cover$/i.test(node.name));
  const padding =
    fitting && leftHeadings.length
      ? Math.min(128, Math.max(32, Math.min(...leftHeadings.map(({ box }) => box.x))))
      : 32;
  const headerBottom = Math.max(0, ...headings.map(({ box }) => box.y + box.height));
  const anchor = fitting
    ? {
        ...oldBox,
        x: padding,
        y: headings.length ? headerBottom + Math.max(32, Math.min(96, context.settings.gapY)) : 32,
      }
    : oldBox;
  const slots = packFamilies(moves, context.settings);
  const surrounding =
    selected && !isPage(parent) ? localBounds(measured(parent, context.changed).box) : undefined;
  // Side-aligned controls and spanning divider rectangles follow the resized
  // category edge. Headings, unrecognized rules and locked layers stay fixed.
  const rightAligned = ({ node, box }: Measured) => {
    const inset = oldBox.width - box.x - box.width;
    return fitting && movable(node) && inset >= 0 && inset <= 128;
  };
  const back = headings.find(
    (part) => /^Back to cover$/i.test(part.node.name) && rightAligned(part),
  );
  const rules = headings.filter(
    (part) =>
      / rule$/i.test(part.node.name) &&
      part.node.type === "RECTANGLE" &&
      part.box.height > 0 &&
      part.box.width >= oldBox.width / 2 &&
      rightAligned(part),
  );
  const followsEdge = new Set([back?.node.id, ...rules.map(({ node }) => node.id)]);
  const staticFixed = fixed.filter(({ node }) => !followsEdge.has(node.id));
  const fixedBox = enclosing(staticFixed.map(({ box }) => box));
  const headerRight = Math.max(
    0,
    ...headings.filter(({ node }) => !followsEdge.has(node.id)).map(({ box }) => box.x + box.width),
  );
  const minRuleRight = Math.max(0, ...rules.map(({ box }) => box.x + 1));
  const minHeaderRight = headerRight + (back ? back.box.width + 32 : 0);
  const fitted = (occupied: Bounds) => ({
    ...oldBox,
    height: Math.ceil(
      Math.max(occupied.y + occupied.height, fixedBox.y + fixedBox.height, headerBottom) +
        bottomPadding,
    ),
    width: Math.ceil(
      Math.max(
        occupied.x + occupied.width,
        fixedBox.x + fixedBox.width,
        minHeaderRight,
        minRuleRight,
      ) + padding,
    ),
  });
  const origin = occupiedOrigin(
    context,
    slots.map(({ box }) => box),
    obstructions.map(({ box }) => box),
    anchor,
    compact || context.settings.relocate,
    (box) => {
      if (surrounding && !encloses(surrounding, box)) return false;
      if (!fitting) return true;
      const size = fitted(box);
      return (
        fixedBox.x >= 0 &&
        fixedBox.y >= 0 &&
        size.width <= maxGeometry &&
        size.height <= maxGeometry
      );
    },
    compact && fitting ? (box) => boxSize(fitted(box)).area : undefined,
  );
  if (!origin) throw new Error("Layout would overlap fixed layers or overflow the parent.");

  const nextBoxes = slots.map(({ box }) => placed(box, origin.left, origin.top));
  const nextBox = fitting ? fitted(enclosing(nextBoxes)) : enclosing(nextBoxes);
  if (compact && !context.settings.compact && boxSize(nextBox).area > boxSize(oldBox).area) {
    throw new Error(
      "Compacting would increase the occupied area. Change the layout explicitly to expand it.",
    );
  }
  if (fitting) {
    const header = [
      ...(back
        ? [{ ...back, next: { ...back.box, x: nextBox.width - padding - back.box.width } }]
        : []),
      ...rules.map((part) => ({
        ...part,
        next: { ...part.box, width: nextBox.width - padding - part.box.x },
      })),
    ];
    for (const { node, box, next } of header) {
      if (
        next.x < 0 ||
        next.y < 0 ||
        staticFixed.some(({ box: obstacle }) => {
          context.spend();
          return intersects(next, obstacle) && !intersects(box, obstacle);
        }) ||
        header.some((other) => {
          context.spend();
          return (
            other.node.id !== node.id && intersects(next, other.next) && !intersects(box, other.box)
          );
        })
      ) {
        throw new Error("Fitting would overlap a fixed heading or layer.");
      }
      changeBounds(context, node, next);
    }
    if (nested) changeBounds(context, parent, nextBox);
    else verifyOutwardFit(context, parent, nextBox);
  }
  for (let index = 0; index < slots.length; index++) {
    const { family } = slots[index]!;
    const box = nextBoxes[index]!;
    for (const part of family.items) {
      const bounds = placed(part.box, box.x - family.box.x, box.y - family.box.y);
      changeBounds(context, part.node, bounds);
    }
  }

  return {
    after: nextBox,
    before: oldBox,
    items: moves.length,
    lanes: Math.min(context.settings.columns, moves.length),
    pairs: moves.reduce((count, group) => count + group.items.length - 1, 0),
    unfilledArea: Math.max(
      0,
      boxSize(enclosing(nextBoxes)).area -
        nextBoxes.reduce((area, box) => area + boxSize(box).area, 0),
    ),
  };
}

function operationsFor(context: Context) {
  const result: Operation[] = [];
  for (const [id, after] of [...context.changed].sort(([a], [b]) => compareId(a, b))) {
    const before = context.byId.get(id)?.bounds;
    if (!before) throw new Error("Original local bounds are missing.");
    const moved = { ...before, x: after.x, y: after.y };
    if (!equalBox(before, moved)) result.push({ after: moved, before, id, kind: "move" });
    if (!equalBox(moved, after)) result.push({ after, before: moved, id, kind: "resize" });
  }
  return result;
}

export function previewLayout(
  snapshot: SnapshotV1,
  options: LayoutOptions,
  kind: "layout" | "compact",
): PlanV1 {
  const settings = layoutOptions(options);
  const plan = createPlan(snapshot, kind, settings);
  const tracked = new Map<string, SnapshotNode>();
  let work = 0;
  const context: Context = {
    ...indexNodes(snapshot),
    allowGrowth: kind === "layout" || settings.compact,
    changed: new Map(),
    journal: [],
    settings,
    skipped: [],
    snapshot,
    spend: (cost = 1) => {
      work += cost;
      if (work > maxWork)
        throw new SearchBudgetError("Choose a smaller scope to bound the layout search.");
    },
    track: (node) => {
      tracked.set(node.id, node);
    },
  };
  try {
    const first = context.byId.get(snapshot.roots[0] ?? "");
    if (!first) throw new Error("Choose a category or peer layers.");
    const siblings = settings.target === "siblings";
    if (!siblings && snapshot.roots.length !== 1)
      throw new Error("Choose one category for children mode.");
    const parent = siblings ? parentOf(context, first) : first;
    const layout = rearrange(
      context,
      parent,
      siblings ? new Set(snapshot.roots) : undefined,
      settings.depth,
      kind === "compact" || settings.compact,
    );
    const operations = operationsFor(context);
    const before = boxSize(layout.before);
    const after = boxSize(layout.after);
    return {
      ...plan,
      constraints: [...tracked.values()]
        .sort((a, b) => compareId(a.id, b.id))
        .map(layoutNodeConstraint),
      operations,
      skipped: [...new Map(context.skipped.map((skip) => [skip.id, skip])).values()],
      summary: {
        after,
        before,
        items: layout.items,
        lanes: layout.lanes,
        moved: operations.filter(({ kind }) => kind === "move").length,
        occupiedArea: after.area,
        pairs: layout.pairs,
        resized: operations.filter(({ kind }) => kind === "resize").length,
        savedPercent: before.area ? Math.round((1 - after.area / before.area) * 1000) / 10 : 0,
        unfilledPackingArea: "unfilledArea" in layout ? layout.unfilledArea : 0,
      },
    };
  } catch (error) {
    return {
      ...plan,
      conflicts: [error instanceof Error ? error.message : "Cannot safely preview layout."],
    };
  }
}

export function planLayout(snapshot: SnapshotV1, options: LayoutOptions = {}): PlanV1 {
  return previewLayout(snapshot, options, "layout");
}
