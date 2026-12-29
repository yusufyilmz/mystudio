const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const code = fs.readFileSync(path.join(__dirname, "code.js"), "utf8");
const page = { children: [], id: "page", type: "PAGE" };
const nodes = [100, 20, 40, 120, 23].map((height, i) => ({
  height,
  id: String(i),
  name: `N${i}`,
  parent: page,
  visible: true,
  width: 50 + i * 15,
  x: i * 200,
  y: 0,
}));
page.selection = page.children = nodes;
let result;
const figma = {
  commitUndo() {},
  currentPage: page,
  on() {},
  showUI() {},
  ui: {
    postMessage(m) {
      result = m;
    },
  },
};
vm.runInNewContext(code, { __html__: "", clearTimeout, figma, setTimeout });
async function run(options = {}) {
  const m = { count: 2, gx: 10, gy: 20, order: "visual", ...options };
  await figma.ui.onmessage(m);
  return result;
}
async function testLayout() {
  const original = nodes.map((n) => n.x);
  assert.equal((await run()).boxes[2].y, 40);
  assert.deepEqual(
    nodes.map((n) => n.x),
    original,
  );
  for (const horizontal of [false, true])
    for (const grid of [false, true])
      for (const count of [1, 2, 4, 5]) {
        const { boxes } = await run({ count, grid, horizontal });
        for (const [i, a] of boxes.entries())
          for (const b of boxes.slice(0, i))
            assert.ok(
              a.x + a.w + 10 <= b.x ||
                b.x + b.w + 10 <= a.x ||
                a.y + a.h + 20 <= b.y ||
                b.y + b.h + 20 <= a.y,
            );
      }
  assert.ok((await run({ count: 0 })).error);
  nodes[0].locked = true;
  assert.ok((await run()).error);
  nodes[0].locked = false;
  let token = (await run()).token;
  nodes[1].x++;
  assert.ok((await run({ apply: true, token })).error);
  token = (await run()).token;
  await run({ apply: true, token });
  assert.equal(nodes[2].y, 40);
  const frame = {
    children: nodes,
    height: 800,
    id: "frame",
    layoutMode: "NONE",
    parent: page,
    resizeWithoutConstraints(w, h) {
      this.width = w;
      this.height = h;
    },
    type: "FRAME",
    visible: true,
    width: 2000,
    x: 10,
    y: 20,
  };
  page.selection = [frame];
  page.children = [frame];
  nodes.forEach((n) => {
    n.parent = frame;
  });
  const preview = await run();
  assert.ok(preview.inside);
  await run({ apply: true, token: preview.token });
  assert.equal(frame.width, preview.w);
  assert.equal(frame.height, preview.h);
  assert.equal(nodes[0].x, 32);
  page.children.push({ height: 30, visible: true, width: 20, x: 20, y: 30 });
  assert.match((await run()).error, /overlap/);
  page.children.pop();
  function item(id, name, x, y, width, height, type = "SECTION") {
    return {
      height,
      id,
      name,
      parent: frame,
      resizeWithoutConstraints(w, h) {
        this.width = w;
        this.height = h;
      },
      type,
      visible: true,
      width,
      x,
      y,
    };
  }
  const label = item("l", "Family · Example", 36, 283, 150, 59, "TEXT");
  const master = item("a", "Example", 36, 378, 250, 450);
  const header = item("h", "Section title", 36, 32, 280, 163, "TEXT");
  const rule = item("r", "Section rule", 36, 223, 702, 5, "FRAME");
  const tall = item("b", "Tall", 420, 378, 100, 620);
  const tallLabel = item("t", "Family · Tall", 420, 283, 180, 59, "TEXT");
  frame.children = [master, tallLabel, rule, label, header, tall];
  const category = await run({ order: "long" });
  assert.ifError(category.error || undefined);
  assert.equal(category.boxes.length, 2);
  assert.equal(category.pairs, 2);
  assert.equal((await run({ apply: true, order: "long", token: category.token })).done, 6);
  assert.equal(label.x, master.x);
  assert.equal(master.y - label.y, 95);
  assert.equal(tall.y - tallLabel.y, 95);
  assert.ok(tall.x < master.x);
  assert.ok(tallLabel.y > rule.y + rule.height);
  assert.equal(header.x, 36);
  assert.equal(rule.width, frame.width - 72);
  assert.ok(master.x + master.width <= frame.width);
  const wall = item("wall", "Neighbor", frame.x + frame.width + 8, frame.y, 9000, 900);
  wall.parent = page;
  page.children.push(wall);
  const fit = await run({ gx: 500, relocate: true });
  assert.ok(fit.relocated && !fit.error);
  assert.equal(wall.x, frame.x + frame.width + 8);
  page.children.pop();
  frame.children = Array.from({ length: 1200 }, (_, i) =>
    item(`n${i}`, `Layer ${i}`, i * 11, 0, 10, 15),
  );
  let reads = 0;
  for (const n of frame.children)
    Object.defineProperty(n, "children", {
      get() {
        reads++;
        throw new Error("Deep traversal");
      },
    });
  const many = await run({ count: 5, order: "long" });
  assert.equal(many.boxes.length, 1200);
  assert.ok(String(many.token).length < 40);
  assert.equal(reads, 0);
  frame.children[100].height++;
  assert.match(
    (await run({ apply: true, count: 5, order: "long", token: many.token })).error,
    /changed/,
  );
  const current = await run({ count: 5, order: "long" });
  const frameOriginal = [frame.width, frame.height];
  const post = figma.ui.postMessage;
  let disturbed = false;
  figma.ui.postMessage = (m) => {
    post(m);
    if (!m.progress || disturbed) return;
    disturbed = true;
    frame.children[3].x = 6123;
    frame.children[180].locked = true;
    frame.children[190].x = 5200;
  };
  const aborted = await run({ apply: true, count: 5, order: "long", token: current.token });
  figma.ui.postMessage = post;
  assert.ok(disturbed);
  assert.match(aborted.error, /changed/i);
  assert.equal(frame.children[3].x, 6123);
  assert.equal(frame.children[190].x, 5200);
  assert.deepEqual(frameOriginal, [frame.width, frame.height]);
  assert.equal(frame.children[5].x, 55);
  assert.equal(frame.children[180].x, 180 * 11);
  page.children = [frame];
  page.selection = [];
  const archived = item("arch", "Archive", 900, 900, 20, 20);
  archived.visible = false;
  const second = item("two", "Another", 1000, 1000, 100, 1400);
  second.parent = archived.parent = page;
  page.children.push(second, archived);
  assert.equal((await run({ scope: "page" })).boxes.length, 2);
  assert.equal(archived.x, 900);
  for (const script of fs
    .readFileSync(path.join(__dirname, "ui.html"), "utf8")
    .matchAll(/<script>([\s\S]*?)<\/script>/g))
    new vm.Script(script[1]);
}
testLayout().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
