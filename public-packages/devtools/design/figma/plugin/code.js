function isLayoutParent(node) {
  return !!node && (node.type === "PAGE" || node.type === "FRAME" || node.type === "SECTION");
}
// The preview reads direct children only. Scene nodes stay in the sandbox.
const relaunchCommand = "6f92abce-ecf4-4212-b78e-a8f5bf759906";
const send = (payload) => figma.ui.postMessage(payload);
const waitFrame = () => new Promise((resolve) => setTimeout(() => resolve(0), 0));
function markLayer(layer) {
  if (!layer) return;
  if (typeof layer.setRelaunchData !== "function") return;
  try {
    layer.setRelaunchData({ [relaunchCommand]: "Open design tools" });
  } catch {
    /* Optional on older editors. */
  }
}
function rect(node) {
  return {
    h: node.height,
    id: node.id,
    name: node.name,
    node,
    w: node.width,
    x: node.x,
    y: node.y,
  };
}
function pack(parts, options, startX, startY) {
  const { count, gx, gy, horizontal, grid, order } = options;
  const length = (n) => (horizontal ? n.w : n.h);
  const cross = (n) => (horizontal ? n.h : n.w);
  const visual = (a, b) => a.y - b.y || a.x - b.x;
  const byName = (name) => name.toLowerCase().replace(/\d+/g, (s) => s.padStart(12, "0"));
  parts.sort(visual);
  if (order === "name")
    parts.sort((a, b) => byName(a.name).localeCompare(byName(b.name)) || visual(a, b));
  if (order === "long") parts.sort((a, b) => length(b) - length(a) || visual(a, b));
  if (order === "shuffle") {
    let seed = options.seed || 1;
    for (let i = parts.length - 1; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      const t = parts[i];
      parts[i] = parts[j];
      parts[j] = t;
    }
  }
  const ends = new Array(Math.min(parts.length, count)).fill(0);
  const widths = ends.slice();
  const slots = parts.map((n, i) => {
    const lane = grid ? i % count : ends.indexOf(Math.min(...ends));
    if (grid && lane === 0) ends.fill(Math.max(...ends));
    const offset = ends[lane];
    ends[lane] += Math.ceil(length(n)) + (horizontal ? gx : gy);
    widths[lane] = Math.max(widths[lane], Math.ceil(cross(n)));
    return { lane, offset };
  });
  const starts = [0];
  for (let i = 1; i < widths.length; i++)
    starts.push(starts[i - 1] + widths[i - 1] + (horizontal ? gy : gx));
  return parts.map((p, i) => {
    const { lane, offset } = slots[i];
    const pos = starts[lane];
    return {
      h: p.h,
      lane,
      w: p.w,
      x: startX + (horizontal ? offset : pos),
      y: startY + (horizontal ? pos : offset),
    };
  });
}
function families(items) {
  const labels = [];
  const cards = [];
  const top = [];
  for (const item of items) {
    if (
      /^(Section title|Category heading|Category title|Back to cover|Section rule|Category rule)$/i.test(
        item.name,
      )
    )
      top.push(item);
    else if (isLooseLabel(item)) labels.push(item);
    else cards.push(item);
  }
  // Match by the left edge and distance below the label. Layer order often differs from reading order.
  const columns = new Map();
  for (const c of cards) {
    const key = Math.floor(c.x / 16);
    const bucket = columns.get(key);
    if (bucket) bucket.push(c);
    else columns.set(key, [c]);
  }
  for (const col of columns.values()) col.sort((a, b) => a.y - b.y);
  const pairs = new Map();
  for (const label of labels) {
    const edge = label.y + label.h;
    let best = null;
    let score = Number.POSITIVE_INFINITY;
    let ambiguous = false;
    const column = Math.floor(label.x / 16);
    for (let k = column - 1; k <= column + 1; k++) {
      const col = columns.get(k) || [];
      let lo = 0;
      let hi = col.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (col[mid].y < edge - 0.1) lo = mid + 1;
        else hi = mid;
      }
      for (let j = lo; j < col.length && col[j].y <= edge + 220; j++) {
        const c = col[j];
        const dx = Math.abs(c.x - label.x);
        if (dx > 16) continue;
        const cost = dx * 3 + c.y - edge;
        if (cost < score) {
          score = cost;
          best = c;
          ambiguous = false;
        } else if (cost === score) ambiguous = true;
      }
    }
    if (!best || ambiguous || pairs.has(best))
      throw new Error(`Check “${label.name}”. Place its label directly above one matching layer.`);
    pairs.set(best, label);
  }
  const parts = cards.map((c) => {
    const label = pairs.get(c);
    if (!label) return { h: c.h, items: [c], name: c.name, w: c.w, x: c.x, y: c.y };
    const x = Math.min(label.x, c.x);
    return {
      h: c.y + c.h - label.y,
      items: [label, c],
      name: c.name,
      w: Math.max(c.x + c.w, label.x + label.w) - x,
      x,
      y: label.y,
    };
  });
  return { pairs: pairs.size, parts, top };
}
const intersects = (a, b) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function outsideParent(host, b) {
  return (
    host.type !== "PAGE" &&
    (b.x < 0 || b.y < 0 || b.x + b.w > host.width || b.y + b.h > host.height)
  );
}
function gridSize(m, size) {
  if (!m.grid) return {};
  const { count, crossCount } = m;
  if (crossCount !== undefined) {
    if (!Number.isInteger(crossCount) || crossCount < 1 || crossCount > 5000)
      throw new Error("Use 1–5,000 cells on the second axis or leave it on Auto.");
    if (size > count * crossCount)
      throw new Error(
        `${size} items won’t fit in ${count * crossCount} cells. Use at least ${Math.ceil(size / count)}${m.horizontal ? " columns." : " rows."}`,
      );
  }
  const main = Math.min(count, size);
  const cross = Math.ceil(size / count);
  return m.horizontal ? { columns: cross, rows: main } : { columns: main, rows: cross };
}
// Pack into a gap on an existing shelf first. Expand only a top-level section,
// never a frame, and never into the bounds of another visible page item.
function relocateNested(host, pos, others, gx, gy) {
  const inset = 32;
  const ys = new Set([inset, Math.max(inset, pos.y)]);
  const sorted = others.slice().sort((a, b) => a.x - b.x);
  const allowGrowth =
    host.type === "SECTION" && host.parent && host.parent.type === "PAGE" && !host.locked;
  const neighbors =
    allowGrowth && host.parent && host.parent.type === "PAGE"
      ? host.parent.children.filter((n) => n.visible && n.id !== host.id).map(rect)
      : [];
  // Keep the search bounded on large libraries. Always try an empty final shelf.
  const gapX = Math.max(16, gx);
  const gapY = Math.max(16, gy);
  let bottom = inset;
  for (const other of others) {
    bottom = Math.max(bottom, other.y + other.h + gapY);
    if (ys.size * (others.length + neighbors.length) < 120000) ys.add(other.y + other.h + gapY);
  }
  ys.add(bottom);
  let best;
  const hw = host.width;
  const hh = host.height;
  for (const y of ys) {
    let x = inset;
    for (const n of sorted) {
      if (n.y >= y + pos.h || n.y + n.h <= y || n.x + n.w <= x) continue;
      if (x + pos.w <= n.x) break;
      x = n.x + n.w + gapX;
    }
    const width = Math.max(hw, Math.ceil(x + pos.w + inset));
    const height = Math.max(hh, Math.ceil(y + pos.h + inset));
    const bigger = width > hw || height > hh;
    if (
      bigger &&
      (!allowGrowth ||
        width > 100000 ||
        height > 100000 ||
        neighbors.some((n) => intersects(n, { h: height, w: width, x: host.x, y: host.y })))
    )
      continue;
    const cost =
      (bigger ? 1e12 : 0) + (width * height - hw * hh) + Math.abs(pos.x - x) + Math.abs(pos.y - y);
    if (!best || cost < best.cost) best = { cost, height, width, x, y };
  }
  if (!best) return;
  pos.x = best.x;
  pos.y = best.y;
  if (host.type === "SECTION" && (best.width > hw || best.height > hh)) {
    return { before: rect(host), height: best.height, host, width: best.width };
  }
}
function pageGap(pos, others, gx, gy) {
  const bottomY =
    Math.max(
      ...others.filter((o) => pos.x < o.x + o.w && o.x < pos.x + pos.w).map((o) => o.y + o.h),
    ) + Math.max(64, gy);
  const rightX =
    Math.max(
      ...others.filter((o) => pos.y < o.y + o.h && o.y < pos.y + pos.h).map((o) => o.x + o.w),
    ) + Math.max(64, gx);
  if (bottomY - pos.y < rightX - pos.x) pos.y = bottomY;
  else pos.x = rightX;
}
function checkPosition(host, targets, others, pos, m) {
  const conflict = () => targets.some((a) => others.some((b) => intersects(a, b)));
  const outside = () => targets.some((t) => outsideParent(host, t));
  let expansion;
  let relocated = false;
  if (pos && m.relocate && (conflict() || outside())) {
    const { x, y } = pos;
    if (host.type === "PAGE") pageGap(pos, others, m.gx, m.gy);
    else expansion = relocateNested(host, pos, others, m.gx, m.gy);
    relocated = x !== pos.x || y !== pos.y;
  }
  let error = "";
  if (!expansion && outside())
    error = "Would overflow the parent. Try fewer columns or enable relocation.";
  else if (conflict())
    error = "Would overlap a nearby layer. Adjust gaps or allow safe relocation.";
  const growth = expansion
    ? `${expansion.host.name} will expand to ${expansion.width} × ${expansion.height} px. Other categories stay in place.`
    : "";
  return { error, expansion, growth, relocated };
}
async function collectLayout(nodes, parent, inside, whole, checkpoint) {
  const items = [];
  const fixed = [];
  if (nodes.length > 5000) throw new Error("Choose up to 5,000 direct siblings.");
  for (let i = 0; i < nodes.length; i++) {
    if (i > 0 && i % 64 === 0) await checkpoint(i, nodes.length);
    const n = nodes[i];
    if (!n.parent || n.parent.id !== parent.id)
      throw new Error("Choose siblings on the page or in one free-layout container.");
    if ((whole || inside) && (!n.visible || n.locked)) {
      if (inside) fixed.push(rect(n));
      continue;
    }
    if (n.locked || !n.visible || ("rotation" in n && n.rotation) || ("isMask" in n && n.isMask))
      throw new Error(`Cannot move “${n.name}”. Exclude locked, hidden, rotated or mask layers.`);
    items.push(rect(n));
  }
  if (items.length < 2)
    throw new Error("Choose at least two visible layers or a free-layout category with children.");
  return { fixed, items };
}
async function obstacles(host, moving, count, checkpoint) {
  const others = [];
  const siblings = host.children;
  if (count * Math.max(0, siblings.length - moving.size) > 1500000)
    throw new Error("Choose the whole category or page for a faster collision check.");
  for (let i = 0; i < siblings.length; i++) {
    if (i > 0 && i % 128 === 0) await checkpoint(i, siblings.length);
    const n = siblings[i];
    if (!moving.has(n.id) && n.visible) others.push(rect(n));
  }
  return others;
}
function isLooseLabel(c) {
  return /^(Family\s*[·:|]|Family title$)/i.test(c.name) && c.node.type === "TEXT";
}
function pinnedBounds(fixed, changes) {
  if (fixed.length * changes.length > 1500000)
    throw new Error("Split the selection for a smaller collision check.");
  for (const item of fixed) {
    if (!item.node.visible) continue;
    if (isLooseLabel(item)) throw new Error(`Unlock “${item.name}” to move it with its content.`);
    if (changes.some((c) => intersects(item, { h: c.c.h, w: c.w, x: c.x, y: c.y })))
      throw new Error(`Would overlap locked layer “${item.name}”.`);
  }
  return {
    bottom: Math.max(0, ...fixed.map((c) => c.y + c.h)),
    right: Math.max(0, ...fixed.map((c) => c.x + c.w)),
  };
}
async function plan(
  m,
  checkpoint = async () => {
    await waitFrame();
  },
) {
  const { count, gx, gy } = m;
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 32 ||
    [gx, gy].some((x) => !Number.isInteger(x) || x < 0 || x > 5000)
  )
    throw new Error("Use 1–32 lanes and gaps of 0–5000 px.");
  const page = figma.currentPage;
  const whole = m.scope === "page";
  const sel = whole ? page.children : page.selection;
  const insideNode =
    !whole && sel.length === 1 && (sel[0].type === "FRAME" || sel[0].type === "SECTION")
      ? sel[0]
      : null;
  const inside = insideNode !== null;
  const parent = whole ? page : insideNode || (sel.length ? sel[0].parent : null);
  if (!parent) throw new Error("Select a category, frame or sibling layers.");
  if (
    !isLayoutParent(parent) ||
    (parent.type === "FRAME" && parent.layoutMode && parent.layoutMode !== "NONE")
  )
    throw new Error("Choose siblings on the page or in one free-layout container.");
  for (let a = parent; a && a.type !== "PAGE" && a.type !== "DOCUMENT"; a = a.parent)
    if (
      a.locked ||
      a.visible === false ||
      ["INSTANCE", "COMPONENT", "COMPONENT_SET"].includes(a.type)
    )
      throw new Error("Choose unlocked layers outside a master or instance.");
  const host = inside ? parent.parent : parent;
  if (
    !isLayoutParent(host) ||
    (inside &&
      (("rotation" in insideNode && insideNode.rotation) ||
        (host.type === "FRAME" && host.layoutMode && host.layoutMode !== "NONE")))
  )
    throw new Error("This container cannot be resized safely. Select siblings instead.");
  const { items, fixed } = await collectLayout(
    inside ? insideNode.children : sel,
    parent,
    inside,
    whole,
    checkpoint,
  );
  const { top, parts, pairs } =
    inside || items.some(isLooseLabel)
      ? families(items)
      : {
          pairs: 0,
          parts: items.map((c) => ({ h: c.h, items: [c], name: c.name, w: c.w, x: c.x, y: c.y })),
          top: [],
        };
  if (!parts.length) throw new Error("There are no content layers below the heading.");
  const grid = gridSize(m, parts.length);
  const left = top.filter((t) => !/^Back to cover$/i.test(t.name));
  const padding = left.length ? Math.min(128, Math.max(32, Math.min(...left.map((t) => t.x)))) : 32;
  const floor = Math.max(0, ...top.map((t) => t.y + t.h));
  const sx = inside ? padding : Math.min(...parts.map((n) => n.x));
  const sy = inside
    ? top.length
      ? floor + Math.max(32, Math.min(96, gy))
      : 32
    : Math.min(...parts.map((n) => n.y));
  const boxes = pack(parts, m, sx, sy);
  const right = Math.ceil(Math.max(...boxes.map((b) => b.x + b.w)));
  const bottom = Math.ceil(Math.max(...boxes.map((b) => b.y + b.h)));
  const back = top.find((t) => /^Back to cover$/i.test(t.name));
  const rules = top.filter((t) => / rule$/i.test(t.name) && "resizeWithoutConstraints" in t.node);
  const headerRight = Math.max(
    0,
    ...top.filter((t) => t !== back && !rules.includes(t)).map((t) => t.x + t.w),
  );
  const changes = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const b = boxes[i];
    for (const c of p.items)
      changes.push({ c, w: c.w, x: b.x + (c.x - p.x), y: b.y + (c.y - p.y) });
  }
  const pinned = pinnedBounds(fixed, changes);
  const w = inside
    ? Math.ceil(Math.max(right, pinned.right, headerRight + (back ? back.w + 32 : 0)) + padding)
    : right - sx;
  const h = inside ? Math.ceil(Math.max(bottom, pinned.bottom)) + 32 : bottom - sy;
  if (inside) {
    for (const c of top) {
      const size = rules.includes(c) ? w - padding - c.x : c.w;
      if (rules.includes(c) && size <= 0)
        throw new Error("The header rule would have no width. Check its inset.");
      changes.push({ c, w: size, x: c === back ? w - padding - c.w : c.x, y: c.y });
    }
    if (w > 100000 || h > 100000)
      throw new Error("This container exceeds 100,000 px. Adjust lanes or gaps.");
  }
  const moving = new Set(inside ? [parent.id] : changes.map((s) => s.c.id));
  const outer = inside ? rect(insideNode) : null;
  const pos = outer ? { h, w, x: outer.x, y: outer.y } : null;
  const targets = pos ? [pos] : boxes;
  const others = await obstacles(host, moving, targets.length, checkpoint);
  const { error, relocated, expansion, growth } = checkPosition(host, targets, others, pos, m);
  const fingerprint = JSON.stringify([
    page.id,
    parent.id,
    count,
    gx,
    gy,
    !!m.horizontal,
    !!m.grid,
    m.crossCount,
    m.order,
    m.seed,
    whole,
    inside,
    pos,
    outer && [outer.x, outer.y, outer.w, outer.h],
    expansion && [host.id, expansion.width, expansion.height],
    items.map((c) => [c.id, c.name, c.x, c.y, c.w, c.h]),
  ]);
  const data = {
    changes,
    expansion,
    fingerprint,
    preview: {
      boxes,
      error,
      growth,
      h,
      inside,
      pairs,
      relocated,
      w,
      ...grid,
      lanes: Math.min(count, parts.length),
      layers: items.length,
      title: inside ? parent.name : whole ? page.name : "Selection",
    },
  };
  if (insideNode && outer && pos) return { ...data, inside: true, outer, parent: insideNode, pos };
  return { ...data, inside: false, outer: null, parent, pos: null };
}
async function inspectLibrary(kind, scope, progress, cancelled) {
  function check() {
    if (cancelled()) throw new Error("Scan cancelled.");
  }
  async function pause(message) {
    check();
    if (message) progress(message);
    await new Promise((resolve) => setTimeout(() => resolve(0), 0));
    check();
  }
  function hex(color) {
    const bytes = [color.r, color.g, color.b];
    if (color.a != null && color.a !== 1) bytes.push(color.a);
    return (
      "#" +
      bytes
        .map((v) =>
          Math.max(0, Math.min(255, Math.round(v * 255)))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  function display(v) {
    if (v == null) return "Missing";
    if (typeof v !== "object") return String(v);
    if ("r" in v && "g" in v && "b" in v) return hex(v);
    return JSON.stringify(v);
  }
  function bindings(obj) {
    if (!obj.boundVariables) return "";
    const ids = [];
    for (const key of Object.keys(obj.boundVariables)) {
      const field = obj.boundVariables[key];
      for (const v of Array.isArray(field) ? field : [field]) {
        if (!v) continue;
        if (v.id) ids.push(`${key} → ${v.id}`);
      }
    }
    return ids.length ? ` · ${ids.join(", ")}` : "";
  }
  function normalize(label) {
    return label
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .toLowerCase()
      .replace(/^my\s*(?:dev\s*)?studio\s*\/\s*/, "")
      .replace(/(?:\s*\(\s*copy(?:\s+\d+)?\s*\)|\s+copy(?:\s+\d+)?)$/, "")
      .replace(/[\s\-_./·:()]+/g, " ")
      .trim();
  }
  async function components() {
    const here = figma.currentPage;
    const pages = scope === "file" ? figma.root.children : [here];
    const rows = [];
    const uses = new Map();
    const groups = new Map();
    const types = ["COMPONENT_SET", "COMPONENT", "INSTANCE"];
    let layers = 0;
    let total = 0;
    let unresolved = 0;
    let unread = 0;
    let last = Date.now();
    function collect(n, page) {
      if (n.type === "COMPONENT" && n.parent && n.parent.type === "COMPONENT_SET") return;
      const variants =
        n.type === "COMPONENT_SET" ? n.children.filter((c) => c.type === "COMPONENT") : [];
      const row = {
        count: 0,
        detail: "",
        duplicate: false,
        group: page.name,
        id: n.id,
        instanceIds: [],
        meta: "",
        name: n.name,
        pageId: page.id,
        uncertain: false,
        variants: variants.length,
      };
      const keys = [];
      const key = normalize(n.name);
      if (key) keys.push(`Name: ${key}`);
      const leaf = normalize(n.name.split("/").pop());
      if (!/(^|[ /])(icons?|artwork)\b/i.test(n.name)) {
        if (
          leaf &&
          !/^(?:item|content|label|header|footer|icon|tile|body|default|section|button|card|row|group|list|part|control|root|layouts)$/.test(
            leaf,
          )
        )
          keys.push(`Leaf: ${leaf}`);
        // Sampling one variant is a review hint. Never infer equivalence from it.
        const sample = variants[0] || n;
        const parts = sample.children || [];
        if (
          parts.length >= 2 &&
          parts.length <= 24 &&
          parts.some((c) => ["FRAME", "INSTANCE", "TEXT", "SLOT"].includes(c.type))
        ) {
          keys.push(
            "Structure: " +
              JSON.stringify([
                n.type,
                variants.length,
                sample.width,
                sample.height,
                sample.layoutMode,
                parts.map((c) => [c.type, c.name, c.width, c.height]),
              ]),
          );
        }
      }
      for (const token of keys) {
        if (!groups.has(token)) groups.set(token, []);
        groups.get(token).push(row);
      }
      rows.push({ ids: variants.length ? variants.map((v) => v.id) : [n.id], keys, row });
    }
    async function usage(n) {
      total++;
      try {
        const main = await n.getMainComponentAsync();
        if (!main) {
          unresolved++;
          return;
        }
        const id = main.id;
        if (!uses.has(id)) uses.set(id, { count: 0, ids: [] });
        const entry = uses.get(id);
        if (entry.ids.length < 8) entry.ids.push(n.id);
        entry.count++;
      } catch {
        unresolved++;
      }
    }
    for (let p = 0; p < pages.length; p++) {
      const page = pages[p];
      const label = `Page ${p + 1}/${pages.length} · ${page.name}`;
      await pause(label);
      try {
        if (page.id !== here.id) await page.loadAsync();
      } catch {
        unread++;
        continue;
      }
      // Never query an entire section at once. Yield between subtrees and use
      // native filtering only inside individual components and instances.
      let roots;
      try {
        roots = page.children;
      } catch {
        unread++;
        continue;
      }
      const batch = [];
      for (const root of roots) {
        check();
        const stack = [root];
        let matches = [];
        let cursor = 0;
        while (stack.length || cursor < matches.length) {
          const native = cursor < matches.length;
          const n = native ? matches[cursor++] : stack.pop();
          if (++layers > 500000 || rows.length > 20000 || total > 250000)
            throw new Error(
              "Scan limit reached. Choose a smaller page. No partial counts returned.",
            );
          try {
            const type = n.type;
            if (type === "INSTANCE") batch.push(n);
            else if (type === "COMPONENT" || type === "COMPONENT_SET") collect(n, page);
            if (!native) {
              if ((type === "INSTANCE" || type === "COMPONENT") && n.findAllWithCriteria) {
                matches = n.findAllWithCriteria({ types });
                cursor = 0;
              } else {
                const children = n.children;
                if (children) for (const child of children) stack.push(child);
              }
            }
          } catch {
            unread++;
          }
          if (batch.length >= 48) {
            await Promise.all(batch.splice(0).map(usage));
            check();
          }
          if (layers % 96 === 0 && (Date.now() - last >= 70 || layers % 960 === 0)) {
            await pause(`${label} · ${total} instances`);
            last = Date.now();
          }
        }
      }
      await Promise.all(batch.map(usage));
    }
    check();
    const partial = !!(unread || unresolved || figma.skipInvisibleInstanceChildren);
    let linked = 0;
    let matched = 0;
    const result = [];
    for (const family of rows) {
      const row = family.row;
      for (const id of family.ids) {
        const use = uses.get(id);
        if (!use) continue;
        row.count += use.count;
        row.instanceIds.push(...use.ids.slice(0, 8 - row.instanceIds.length));
      }
      linked += row.count;
      const hit = family.keys.find((k) => groups.get(k).length > 1);
      const peers = hit ? groups.get(hit) : [];
      row.uncertain = partial;
      row.duplicate = !!hit;
      if (row.duplicate) matched++;
      const reason = (hit || "").startsWith("Structure")
        ? "similar structure"
        : (hit || "").startsWith("Leaf")
          ? "shared final name"
          : "matching name";
      row.meta = row.count
        ? row.count + (partial ? "+ uses" : row.count === 1 ? " use" : " uses")
        : partial
          ? "Unknown"
          : "No uses here";
      row.detail =
        (row.variants ? `${row.variants} variants` : "Component") +
        (row.duplicate
          ? " · " +
            peers.length +
            " with " +
            reason +
            " · " +
            peers
              .slice(0, 4)
              .filter((r) => r.id !== row.id)
              .slice(0, 3)
              .map((r) => `${r.name} (${r.id})`)
              .join(", ")
          : "");
      result.push(row);
      if (result.length % 600 === 0) await pause(`Comparing ${result.length} families`);
    }
    const warnings = partial
      ? " · Incomplete: " +
        unresolved +
        " unresolved, " +
        unread +
        " unread" +
        (figma.skipInvisibleInstanceChildren ? ", hidden children skipped" : "")
      : "";
    return {
      rows: result,
      summary:
        (scope === "file" ? "File" : "Page") +
        " · " +
        rows.length +
        " families · " +
        matched +
        " candidates · " +
        linked +
        " uses · " +
        (total - linked - unresolved) +
        " other references" +
        warnings,
    };
  }
  async function variables() {
    await pause("Reading local variables");
    const [collections, vars] = await Promise.all([
      figma.variables.getLocalVariableCollectionsAsync(),
      figma.variables.getLocalVariablesAsync(),
    ]);
    check();
    const byId = new Map();
    const names = new Map();
    for (const c of collections) byId.set(c.id, c);
    for (const v of vars) names.set(v.id, v.name);
    let fileKey = "";
    try {
      fileKey = figma.fileKey || "";
    } catch {
      /* Editor may withhold it. */
    }
    const snapshot = {
      collections: collections.map((c) => ({
        id: c.id,
        modes: c.modes.map((m) => ({ modeId: m.modeId })),
      })),
      mappings: [],
      schemaVersion: 1,
      source: { capturedAt: new Date().toISOString(), fileKey, kind: "editable" },
      variables: [],
    };
    let aliases = 0;
    let missing = 0;
    let entries = 0;
    const rows = [];
    for (const v of vars) {
      if (rows.length % 96 === 0) await pause(`Reading ${rows.length}/${vars.length} variables`);
      const id = v.id;
      const cid = v.variableCollectionId;
      const type = v.resolvedType;
      const values = v.valuesByMode;
      const c = byId.get(cid);
      const modes = [];
      let swatch = "";
      const slots = new Map();
      if (c) for (const m of c.modes) slots.set(m.modeId, m.name);
      for (const mid of Object.keys(values)) if (!slots.has(mid)) slots.set(mid, mid);
      for (const [mid, name] of slots) {
        if (++entries > 150000)
          throw new Error("Too many variable values to export in one snapshot.");
        const val = values[mid];
        const aliasId = val && val.type === "VARIABLE_ALIAS" ? val.id : "";
        if (aliasId) aliases++;
        if (val == null) missing++;
        if (!swatch && type === "COLOR" && val && !aliasId) swatch = hex(val);
        const value = aliasId
          ? `→ ${names.get(aliasId) || "External or missing"} (${aliasId})`
          : display(val);
        modes.push({ aliasId, id: mid, name, value });
      }
      snapshot.variables.push({
        id,
        resolvedType: type,
        valuesByMode: values,
        variableCollectionId: cid,
      });
      rows.push({
        codeSyntax: v.codeSyntax || {},
        collectionId: cid,
        detail: modes.map((m) => `${m.name} ${m.value}`).join(" · "),
        group: c ? c.name : cid,
        id,
        meta: type,
        modes,
        name: v.name,
        scopes: v.scopes || [],
        swatch,
        type,
      });
    }
    return {
      rows,
      snapshot,
      summary:
        vars.length +
        " variables · " +
        collections.length +
        " collections · " +
        entries +
        " values · " +
        aliases +
        " aliases" +
        (missing ? ` · ${missing} missing` : ""),
    };
  }
  function layerInfo(layer) {
    const parts = [layer.type || layer.pattern];
    if (layer.color) parts.push(hex(layer.color));
    if (layer.offset && typeof layer.offset === "object")
      parts.push(`x ${layer.offset.x}, y ${layer.offset.y}`);
    for (const prop of [
      "radius",
      "spread",
      "opacity",
      "count",
      "sectionSize",
      "gutterSize",
      "alignment",
      "patternSize",
      "blendMode",
    ]) {
      if (layer[prop] != null) parts.push(`${prop} ${layer[prop]}`);
    }
    if (layer.gradientStops)
      parts.push(layer.gradientStops.map((stop) => hex(stop.color) + bindings(stop)).join(" → "));
    if (layer.visible === false) parts.push("hidden");
    return parts.join(" ") + bindings(layer);
  }
  async function styles() {
    const rows = [];
    const categories = kind === "effects" ? ["Effect"] : ["Paint", "Text", "Grid"];
    for (const group of categories) {
      await pause(`Reading ${group.toLowerCase()} styles`);
      const list =
        group === "Effect"
          ? await figma.getLocalEffectStylesAsync()
          : group === "Paint"
            ? await figma.getLocalPaintStylesAsync()
            : group === "Text"
              ? await figma.getLocalTextStylesAsync()
              : await figma.getLocalGridStylesAsync();
      for (const s of list) {
        if (rows.length % 100 === 0) await pause(`${group} styles · ${rows.length}`);
        const layers = s.effects || s.paints || s.layoutGrids || [];
        const first = layers[0];
        const color = first ? first.color : undefined;
        const swatch = color ? hex(color) : "";
        const detail =
          group === "Text"
            ? s.fontName.family +
              " " +
              s.fontName.style +
              " · " +
              s.fontSize +
              " px · line " +
              display(s.lineHeight) +
              " · tracking " +
              display(s.letterSpacing)
            : layers.map(layerInfo).join(" / ");
        rows.push({
          boundVariables: s.boundVariables || {},
          detail: detail + bindings(s),
          group,
          id: s.id,
          layers,
          meta: group === "Text" ? `${s.fontSize} px` : `${layers.length} layers`,
          name: s.name,
          swatch,
        });
      }
    }
    return {
      rows,
      summary: rows.length + (kind === "effects" ? " local effects" : " local styles"),
    };
  }
  check();
  if (kind === "components" && (scope === "page" || scope === "file")) return components();
  if (kind === "variables") return variables();
  if (kind === "styles" || kind === "effects") return styles();
  throw new Error("Choose a supported inspection and scope.");
}
let inventory = null;
let renameDraft = null;
function nameKey(kind, r, name) {
  const group =
    kind === "components" ? "component" : kind === "variables" ? r.collectionId : r.group;
  return (
    group +
    "|" +
    name
      .toLowerCase()
      .split("/")
      .map((s) => s.trim())
      .join("/")
  );
}
function componentRenamePath(node, item) {
  const masters = [];
  let page;
  for (let layer = node; layer; layer = layer.parent) {
    // Keep the standalone manifest compatible with the bundled archive metadata.
    const marker = layer.getPluginData?.("mystudio-archive-root");
    if (marker === "true" || marker === `v1:${layer.id}`)
      throw new Error(`“${layer.name}” is archived. Use an active layer instead.`);
    if (layer.type === "PAGE") {
      page = layer;
      break;
    }
    if (
      layer.removed ||
      layer.remote ||
      layer.locked ||
      layer.visible === false ||
      layer.type === "INSTANCE" ||
      (layer !== node && layer.sectionContentsHidden)
    )
      throw new Error(
        `“${layer.name}” is locked, hidden or protected. Select an editable local layer.`,
      );
    if (layer.type === "COMPONENT" || layer.type === "COMPONENT_SET") masters.push(layer);
  }
  if (
    !node ||
    !["COMPONENT", "COMPONENT_SET"].includes(node.type) ||
    node.name !== item.from ||
    page?.id !== item.pageId
  ) {
    throw new Error("A component changed or moved. Scan again.");
  }
  return masters;
}
async function checkComponentRename(node, item) {
  try {
    const masters = componentRenamePath(node, item);
    for (const layer of masters) {
      let status;
      try {
        status = await layer.getPublishStatusAsync?.();
      } catch {
        // A failed publication lookup leaves status unknown.
      }
      if (status === "CURRENT" || status === "CHANGED")
        return `“${layer.name}” is published. Rename only unpublished components.`;
      if (status !== "UNPUBLISHED")
        return `Publication status for “${layer.name}” could not be verified. Preview it again in Figma.`;
    }
    const currentMasters = componentRenamePath(node, item);
    if (
      currentMasters.length !== masters.length ||
      currentMasters.some((layer, index) => layer.id !== masters[index].id)
    )
      return "A component moved. Scan again.";
  } catch (error) {
    return error instanceof Error ? error.message : "The component could not be verified.";
  }
}
async function previewNames(m) {
  renameDraft = null;
  if (!inventory || !Array.isArray(m.ids) || !m.ids.length || m.ids.length > 200)
    throw new Error("Scan first, then narrow the change to 1–200 items.");
  const source = inventory;
  const epoch = operation;
  const { kind, rows } = source;
  const ids = new Set(m.ids);
  const items = rows.filter((r) => ids.has(r.id));
  if (items.length !== m.ids.length) throw new Error("Results changed. Scan again.");
  const find = String(m.find || "");
  const dest = String(m.to || "").trim();
  if (
    !["replace", "ungroup", "group", "move"].includes(m.action) ||
    (m.action === "replace" && !find) ||
    (m.action === "group" && !dest)
  )
    throw new Error("Enter a folder or text to find.");
  const proposals = [];
  for (const r of items) {
    const from = r.name;
    const path = from.split("/");
    let to = from;
    if (m.action === "replace") to = from.split(find).join(dest);
    if (m.action === "group") to = `${dest}/${from}`;
    if (m.action === "ungroup" && path.length > 1) to = path.slice(1).join("/");
    if (m.action === "move") to = (dest ? `${dest}/` : "") + path[path.length - 1];
    if (to === from) continue;
    if (
      to.length > 240 ||
      Array.from(to).some((c) => c.charCodeAt(0) < 32) ||
      to.split("/").some((s) => !s.trim())
    )
      throw new Error("Check empty folders, control characters or names over 240 characters.");
    proposals.push({
      collectionId: r.collectionId,
      from,
      group: r.group,
      id: r.id,
      pageId: r.pageId,
      to,
    });
  }
  if (!proposals.length) throw new Error("No names would change.");
  const rename = [];
  const renameSkipped = [];
  const existing = new Set(rows.map((r) => nameKey(kind, r, r.name)));
  for (let offset = 0; offset < proposals.length; offset += 24) {
    const batch = proposals.slice(offset, offset + 24);
    const reasons =
      kind === "components"
        ? await Promise.all(
            batch.map(async (item) => {
              const node = await figma.getNodeByIdAsync(item.id).catch(() => null);
              return checkComponentRename(node, item);
            }),
          )
        : [];
    if (
      epoch !== operation ||
      source !== inventory ||
      (kind === "components" && source.scope === "page" && figma.currentPage.id !== source.pageId)
    ) {
      throw new Error("Results changed. Scan again.");
    }
    for (let index = 0; index < batch.length; index++) {
      const item = batch[index];
      const reason = reasons[index];
      if (reason) {
        renameSkipped.push({ from: item.from, id: item.id, reason });
        continue;
      }
      const key = nameKey(kind, item, item.to);
      if (existing.has(key) && key !== nameKey(kind, item, item.from))
        throw new Error(`Name conflict · ${item.to}`);
      existing.add(key);
      rename.push(item);
    }
  }
  const ticket = rename.length ? String(++serial) : "";
  if (ticket) renameDraft = { kind, pageId: source.pageId, rename, scope: source.scope, ticket };
  send({ rename, renameSkipped, ticket });
}
async function applyNames(m) {
  const plan = renameDraft;
  renameDraft = null;
  const epoch = operation;
  if (!plan || plan.ticket !== m.ticket) throw new Error("Preview this change again.");
  const { kind, scope, pageId, rename } = plan;
  let current = [];
  if (kind === "components") {
    if (scope === "page" && figma.currentPage.id !== pageId)
      throw new Error("Page changed. Scan again.");
    const pages = scope === "file" ? figma.root.children : [figma.currentPage];
    for (const page of pages) {
      await page.loadAsync();
      const roots = page.findAllWithCriteria({ types: ["COMPONENT", "COMPONENT_SET"] });
      for (const node of roots) {
        if (node.parent && node.parent.type !== "COMPONENT_SET" && !node.remote)
          current.push({ id: node.id, name: node.name, node, pageId: page.id });
      }
    }
  } else if (kind === "variables") {
    const vars = await figma.variables.getLocalVariablesAsync();
    current = vars.map((node) => ({
      collectionId: node.variableCollectionId,
      id: node.id,
      name: node.name,
      node,
    }));
  } else {
    const add = (list, group) => {
      for (const node of list) current.push({ group, id: node.id, name: node.name, node });
    };
    if (kind === "effects") add(await figma.getLocalEffectStylesAsync(), "Effect");
    else {
      add(await figma.getLocalPaintStylesAsync(), "Paint");
      add(await figma.getLocalTextStylesAsync(), "Text");
      add(await figma.getLocalGridStylesAsync(), "Grid");
    }
  }
  const byId = new Map(current.map((r) => [r.id, r]));
  if (kind === "components") {
    for (let offset = 0; offset < rename.length; offset += 24) {
      const blockers = await Promise.all(
        rename
          .slice(offset, offset + 24)
          .map((item) => checkComponentRename(byId.get(item.id)?.node, item)),
      );
      if (epoch !== operation) throw new Error("The rename was cancelled. Preview it again.");
      const blocker = blockers.find(Boolean);
      if (blocker) throw new Error(blocker);
    }
    if (scope === "page" && figma.currentPage.id !== pageId)
      throw new Error("Page changed. Scan again.");
  }
  const keys = new Set(current.map((r) => nameKey(kind, r, r.node.name)));
  for (const item of rename) {
    const r = byId.get(item.id);
    if (
      !r ||
      r.node.remote ||
      r.node.name !== item.from ||
      r.pageId !== item.pageId ||
      r.collectionId !== item.collectionId ||
      ((kind === "styles" || kind === "effects") && r.group !== item.group)
    )
      throw new Error("A source changed. Scan again.");
    if (kind === "components") componentRenamePath(r.node, item);
    const key = nameKey(kind, r, item.to);
    if (keys.has(key) && key !== nameKey(kind, r, item.from))
      throw new Error(`Name conflict · ${item.to}`);
    keys.add(key);
  }
  const done = [];
  try {
    for (const item of rename) {
      const node = byId.get(item.id).node;
      node.name = item.to;
      done.push({ from: item.from, node });
      if (node.name !== item.to) throw new Error("Figma adjusted a name. Review the paths.");
    }
    figma.commitUndo();
  } catch (e) {
    let restoreFailed = false;
    for (const d of done.reverse())
      try {
        d.node.name = d.from;
      } catch {
        restoreFailed = true;
      }
    if (restoreFailed)
      throw new Error("Some names could not be restored. Use Undo and review the file.");
    throw e;
  }
  inventory = null;
  send({ renamed: done.length });
}

let previewState = null;
let serial = 0;
let busy = false;
let operation = 0;
let refreshTimer;
let layoutRevision = 0;
function failure(e, request) {
  send({ error: e instanceof Error ? e.message : String(e), request });
}
function position(n, x, y) {
  if (n.x !== x) n.x = x;
  if (n.y !== y) n.y = y;
}
function applyStep(step, restore) {
  const { c } = step;
  const w = restore ? c.w : step.w;
  if (c.w !== step.w && "resizeWithoutConstraints" in c.node)
    c.node.resizeWithoutConstraints(w, c.h);
  position(c.node, restore ? c.x : step.x, restore ? c.y : step.y);
}
function sameLayout(box, ownerId) {
  const n = box.node;
  return (
    !n.removed &&
    !n.locked &&
    n.visible !== false &&
    !("rotation" in n && n.rotation) &&
    !("isMask" in n && n.isMask) &&
    n.parent &&
    n.parent.id === ownerId &&
    n.x === box.x &&
    n.y === box.y &&
    n.width === box.w &&
    n.height === box.h &&
    n.name === box.name
  );
}
async function arrange(p) {
  const { parent, inside, changes, outer, pos, expansion } = p;
  const steps = changes.filter((s) => s.x !== s.c.x || s.y !== s.c.y || s.w !== s.c.w);
  const pageId = figma.currentPage.id;
  const parentId = parent.id;
  const ownerId = inside && parent.parent ? parent.parent.id : null;
  const writes = [];
  const stale = () => new Error("Layout changed during the operation. Refresh and try again.");
  let resized = null;
  let expanded = null;
  function verifyParent() {
    if (
      figma.currentPage.id !== pageId ||
      parent.removed ||
      (parent.type !== "PAGE" && (parent.locked || parent.visible === false)) ||
      (parent.type === "FRAME" && parent.layoutMode !== "NONE") ||
      (resized && !sameLayout(resized, ownerId)) ||
      (expanded && !sameLayout(expanded, pageId))
    )
      throw stale();
  }
  try {
    verifyParent();
    if (expansion) {
      if (!sameLayout(expansion.before, pageId)) throw stale();
      try {
        expansion.host.resizeWithoutConstraints(expansion.width, expansion.height);
      } finally {
        expanded = rect(expansion.host);
      }
    }
    if (inside) {
      if (!sameLayout(outer, ownerId)) throw stale();
      try {
        if (pos.x !== outer.x || pos.y !== outer.y) position(parent, pos.x, pos.y);
        if (outer.w !== pos.w || outer.h !== pos.h) parent.resizeWithoutConstraints(pos.w, pos.h);
      } finally {
        resized = rect(parent);
      }
    }
    let last = Date.now();
    for (const step of steps) {
      if (!sameLayout(step.c, parentId)) throw stale();
      // Record the actual written floats, even if a setter fails mid-step.
      try {
        applyStep(step, false);
      } finally {
        writes.push({ after: rect(step.c.node), step });
      }
      if (
        writes.length < steps.length &&
        (writes.length % 48 === 0 ||
          (step.c.node.type === "SECTION" && writes.length % 3 === 0) ||
          Date.now() - last > 40)
      ) {
        send({ progress: `Arranging ${writes.length} / ${steps.length}` });
        await waitFrame();
        last = Date.now();
        verifyParent();
      }
    }
    for (let i = 0; i < writes.length; i++) {
      const after = writes[i].after;
      if (!sameLayout(after, parentId)) throw stale();
      if (!inside && (after.node.type === "SECTION" || after.node.type === "FRAME"))
        markLayer(after.node);
      if (i % 100 === 99 && i + 1 < writes.length) {
        await waitFrame();
        verifyParent();
      }
    }
    if (inside) markLayer(parent);
    figma.commitUndo();
    send({ done: changes.length, moved: steps.length });
  } catch (error) {
    let failed = false;
    let skipped = false;
    for (let i = writes.length - 1; i >= 0; i--) {
      const { step, after } = writes[i];
      try {
        if (sameLayout(after, parentId)) applyStep(step, true);
        else skipped = true;
      } catch (_a) {
        failed = true;
      }
      if (i && i % 60 === 0) {
        send({ progress: `Restoring ${i} layers…` });
        await waitFrame();
      }
    }
    if (resized && inside) {
      try {
        if (sameLayout(resized, ownerId)) {
          parent.resizeWithoutConstraints(outer.w, outer.h);
          position(parent, outer.x, outer.y);
        } else skipped = true;
      } catch (_b) {
        failed = true;
      }
    }
    if (expansion && expanded) {
      try {
        if (!skipped && !failed && sameLayout(expanded, pageId))
          expansion.host.resizeWithoutConstraints(expansion.before.w, expansion.before.h);
        else skipped = true;
      } catch (_c) {
        failed = true;
      }
    }
    if (failed) throw new Error("Layout interrupted. Use Undo to restore the previous layout.");
    if (skipped)
      throw new Error("Layout changed during the operation. Concurrent edits were preserved.");
    throw error;
  }
}
async function reveal(id) {
  const n = await figma.getNodeByIdAsync(id);
  if (!n || n.type === "PAGE" || n.type === "DOCUMENT")
    throw new Error("Layer unavailable. Scan again.");
  let page = n.parent;
  while (page && page.type !== "PAGE") page = page.parent;
  if (!page) throw new Error("This layer has no page.");
  if (page !== figma.currentPage) await figma.setCurrentPageAsync(page);
  page.selection = [n];
  figma.viewport.scrollAndZoomIntoView([n]);
  send({ notice: `Showing ${n.name}` });
}
figma.showUI(__html__, { height: 508, themeColors: true, width: 412 });
markLayer(figma.root);
function changed() {
  layoutRevision++;
  previewState = null;
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    if (!busy) send({ refresh: true });
  }, 180);
}
figma.on("selectionchange", changed);
figma.on("currentpagechange", changed);
figma.ui.onmessage = async (m) => {
  try {
    if (m.type === "cancel") {
      operation++;
      return;
    }
    if (m.type === "resize") {
      if (Number.isFinite(m.height))
        figma.ui.resize(412, Math.min(730, Math.max(300, Math.ceil(m.height))));
      return;
    }
    if (busy) return;
    if (m.type === "reviewComponentInventory") {
      // The bundled scanner populates the legacy folder actions from the shared audit.
      inventory = {
        kind: "components",
        pageId: m.pageId,
        rows: m.rows,
        scope: m.scope,
      };
      renameDraft = null;
      return;
    }
    if (m.type === "renamePreview") {
      busy = true;
      try {
        await previewNames(m);
      } finally {
        busy = false;
      }
      return;
    }
    if (m.type === "renameApply") {
      busy = true;
      try {
        await applyNames(m);
      } finally {
        busy = false;
      }
      return;
    }
    if (m.type === "reveal") {
      await reveal(m.id);
      return;
    }
    if (m.type === "scan") {
      layoutRevision++;
      previewState = null;
      const id = ++operation;
      const sourcePage = m.kind === "components" ? figma.currentPage.id : undefined;
      renameDraft = null;
      busy = true;
      try {
        const result = await inspectLibrary(
          m.kind,
          m.scope,
          (progress) => send({ progress }),
          () => id !== operation,
        );
        if (id === operation) {
          // Transfer bounded chunks. Rendering starts only when a scan is complete.
          const { rows, snapshot, summary } = result;
          for (let offset = 0; offset < rows.length; offset += 128) {
            if (id !== operation) throw new Error("Scan cancelled.");
            send({
              batch: rows.slice(offset, offset + 128),
              start: offset === 0,
              variables: snapshot ? snapshot.variables.slice(offset, offset + 128) : undefined,
            });
            if (offset % 1024 === 0) await waitFrame();
          }
          if (id === operation) {
            inventory = {
              kind: m.kind,
              pageId: sourcePage,
              rows: rows.map((r) => ({
                collectionId: r.collectionId,
                group: r.group,
                id: r.id,
                name: r.name,
                pageId: r.pageId,
              })),
              scope: m.scope,
            };
            send({
              complete: true,
              kind: m.kind,
              scope: m.scope,
              snapshot: snapshot ? { ...snapshot, variables: [] } : undefined,
              summary,
            });
          } else send({ cancelled: true });
        } else send({ cancelled: true });
      } catch (e) {
        if (id !== operation) send({ cancelled: true });
        else throw e;
      } finally {
        busy = false;
      }
      return;
    }
    const revision = ++layoutRevision;
    const checkpoint = async (current, total) => {
      if (revision !== layoutRevision) throw new Error("Superseded preview");
      if (!m.apply) send({ progress: `Reading layers ${current} / ${total}`, request: m.request });
      await waitFrame();
    };
    let p;
    try {
      p = await plan(m, checkpoint);
    } catch (error) {
      if (revision === layoutRevision) throw error;
      if (m.apply) failure(new Error("Selection changed. Refresh the preview."), m.request);
      return;
    }
    if (revision !== layoutRevision) {
      if (m.apply) failure(new Error("Selection changed. Refresh the preview."), m.request);
      return;
    }
    if (!m.apply || p.preview.error) {
      const token = String(++serial);
      previewState = { fingerprint: p.fingerprint, token };
      send({ ...p.preview, request: m.request, token });
      return;
    }
    if (
      !previewState ||
      previewState.token !== m.token ||
      previewState.fingerprint !== p.fingerprint
    )
      throw new Error("Selection changed. Refresh the preview.");
    busy = true;
    previewState = null;
    try {
      await arrange(p);
    } finally {
      busy = false;
    }
  } catch (e) {
    failure(e, "request" in m ? m.request : undefined);
  }
};
