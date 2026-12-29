import type { Bounds, SnapshotNode } from "./snapshot.ts";

export type Measured = { node: SnapshotNode; box: Bounds };
export type Family = { items: Measured[]; box: Bounds };

export type LayoutOptions = {
  mode?: "masonry" | "grid";
  order?: "original" | "longest-first";
  target?: "children" | "siblings";
  columns?: number;
  rows?: number;
  gapX?: number;
  gapY?: number;
  depth?: number;
  relocate?: boolean;
  compact?: boolean;
};

export function layoutOptions(options: LayoutOptions) {
  const {
    mode = "masonry",
    order = "original",
    target = "children",
    columns = 5,
    rows,
    gapX = 32,
    gapY = 32,
    depth = 1,
    relocate = false,
    compact = false,
  } = options;
  const valid = (value: number, min: number, max: number) =>
    Number.isInteger(value) && value >= min && value <= max;
  if (
    (mode !== "masonry" && mode !== "grid") ||
    (order !== "original" && order !== "longest-first") ||
    (target !== "children" && target !== "siblings") ||
    !valid(columns, 1, 32) ||
    (rows !== undefined && (mode !== "grid" || !valid(rows, 1, 32))) ||
    !valid(gapX, 0, 5000) ||
    !valid(gapY, 0, 5000) ||
    !valid(depth, 1, 8)
  ) {
    throw new Error("Use 1–32 columns or grid rows, 0–5000 px gaps and a depth of 1–8.");
  }
  return {
    columns,
    mode,
    order,
    target,
    ...(rows === undefined ? {} : { rows }),
    compact,
    depth,
    gapX,
    gapY,
    relocate,
  };
}

export type LayoutSettings = ReturnType<typeof layoutOptions>;

export const isPage = ({ type }: SnapshotNode) => type === "PAGE" || type === "CANVAS";
export const isCategory = ({ type }: SnapshotNode) => type === "FRAME" || type === "SECTION";
export const isSafeTransform = ({ transform }: SnapshotNode) =>
  !transform ||
  (Math.abs(transform[0][0] - 1) < 1e-6 &&
    Math.abs(transform[1][1] - 1) < 1e-6 &&
    Math.abs(transform[0][1]) < 1e-6 &&
    Math.abs(transform[1][0]) < 1e-6);

export function encloses(bounds: Bounds, child: Bounds) {
  return (
    child.x >= bounds.x &&
    child.y >= bounds.y &&
    child.x + child.width <= bounds.x + bounds.width &&
    child.y + child.height <= bounds.y + bounds.height
  );
}

export function intersects(a: Bounds, b: Bounds, gapX = 0, gapY = 0) {
  return (
    a.x < b.x + b.width + gapX &&
    b.x < a.x + a.width + gapX &&
    a.y < b.y + b.height + gapY &&
    b.y < a.y + a.height + gapY
  );
}

export function enclosing(boxes: readonly Bounds[]): Bounds {
  if (!boxes.length) return { height: 0, width: 0, x: 0, y: 0 };
  let x = Number.POSITIVE_INFINITY;
  let y = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const box of boxes) {
    x = Math.min(x, box.x);
    y = Math.min(y, box.y);
    right = Math.max(right, box.x + box.width);
    bottom = Math.max(bottom, box.y + box.height);
  }
  return { height: bottom - y, width: right - x, x, y };
}

export const isHeading = (node: SnapshotNode) =>
  /^(Section title|Category heading|Category title|Back to cover|Section rule|Category rule)$/i.test(
    node.name,
  );

const isFamilyLabel = (node: SnapshotNode) =>
  node.labelFor !== undefined ||
  (node.type === "TEXT" && /^(Family\s*[·:|]|Family title$)/i.test(node.name));

function nearbyLabelTarget(
  label: Measured,
  columns: ReadonlyMap<number, readonly Measured[]>,
  spend: () => void,
) {
  const edge = label.box.y + label.box.height;
  const column = Math.floor(label.box.x / 16);
  let nearest: Measured | undefined;
  let ambiguous = false;
  let best = Number.POSITIVE_INFINITY;
  for (const key of [column - 1, column, column + 1]) {
    const cards = columns.get(key) ?? [];
    let left = 0;
    let right = cards.length;
    while (left < right) {
      const probe = (left + right) >> 1;
      if (cards[probe]!.box.y < edge - 0.1) left = probe + 1;
      else right = probe;
    }
    for (let index = left; index < cards.length && cards[index]!.box.y <= edge + 220; index++) {
      spend();
      const card = cards[index]!;
      const dx = Math.abs(label.box.x - card.box.x);
      if (dx > 16) continue;
      const cost = dx * 3 + card.box.y - edge;
      if (cost < best) {
        best = cost;
        nearest = card;
        ambiguous = false;
      } else if (cost === best) ambiguous = true;
    }
  }
  return ambiguous ? undefined : nearest;
}

export function families(layers: readonly Measured[], spend: () => void) {
  const cards = layers.filter(({ node }) => !isHeading(node) && !isFamilyLabel(node));
  const labels = layers.filter(({ node }) => isFamilyLabel(node) && !isHeading(node));
  const cardById = new Map(cards.map((card) => [card.node.id, card]));
  const columns = new Map<number, Measured[]>();
  if (labels.some(({ node }) => node.labelFor === undefined)) {
    for (const card of cards) {
      const column = Math.floor(card.box.x / 16);
      const bucket = columns.get(column);
      if (bucket) bucket.push(card);
      else columns.set(column, [card]);
    }
    for (const column of columns.values()) column.sort((a, b) => a.box.y - b.box.y);
  }
  const orphaned: Measured[] = [];
  const labelsByCard = new Map<string, Measured[]>();
  for (const label of labels) {
    const card = label.node.labelFor
      ? cardById.get(label.node.labelFor)
      : nearbyLabelTarget(label, columns, spend);
    if (!card || (label.box.y + label.box.height > card.box.y + 0.1 && !label.node.labelFor)) {
      orphaned.push(label);
      continue;
    }
    const group = labelsByCard.get(card.node.id);
    if (group) group.push(label);
    else labelsByCard.set(card.node.id, [label]);
  }
  return {
    groups: cards.map((card): Family => {
      const items = [card, ...(labelsByCard.get(card.node.id) ?? [])];
      return { box: enclosing(items.map(({ box }) => box)), items };
    }),
    headings: layers.filter(({ node }) => isHeading(node)),
    orphaned,
  };
}

export function packFamilies(groups: readonly Family[], options: LayoutSettings) {
  const { mode, order, columns, rows, gapX, gapY } = options;
  if (mode === "grid" && rows !== undefined && groups.length > columns * rows) {
    throw new Error(
      `${groups.length} items won’t fit in ${columns * rows} cells. Use at least ${Math.ceil(groups.length / columns)} rows.`,
    );
  }
  const visual = (a: Family, b: Family) =>
    a.box.y - b.box.y || a.box.x - b.box.x || (a.items[0]!.node.id < b.items[0]!.node.id ? -1 : 1);
  const ordered = [...groups].sort(
    (a, b) => (order === "longest-first" && b.box.height - a.box.height) || visual(a, b),
  );
  const ends = new Array<number>(Math.min(columns, groups.length)).fill(0);
  const widths = ends.slice();
  const slots = ordered.map((family, index) => {
    const lane = mode === "grid" ? index % columns : ends.indexOf(Math.min(...ends));
    if (mode === "grid" && lane === 0) ends.fill(Math.max(...ends));
    const { width, height } = family.box;
    const y = ends[lane]!;
    ends[lane] = y + Math.ceil(height) + gapY;
    widths[lane] = Math.max(widths[lane]!, Math.ceil(width));
    return { family, lane, y };
  });
  const starts = [0];
  for (let lane = 1; lane < widths.length; lane++) {
    starts.push(starts[lane - 1]! + widths[lane - 1]! + gapX);
  }
  return slots.map(({ family, lane, y }) => ({
    box: { ...family.box, x: starts[lane]!, y },
    family,
  }));
}
