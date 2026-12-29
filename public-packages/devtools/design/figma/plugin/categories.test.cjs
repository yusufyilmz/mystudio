const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "code.js"), "utf8");

function fixture() {
  const page = { children: [], id: "page", type: "PAGE" };
  const nodes = [];
  let result;
  const figma = {
    commitUndo() {},
    currentPage: page,
    on() {},
    showUI() {},
    ui: {
      postMessage(message) {
        result = message;
      },
    },
  };
  vm.runInNewContext(source, { __html__: "", clearTimeout, figma, setTimeout });

  function add(parent, name, x, y, width, height, type = "FRAME") {
    const n = {
      children: [],
      height,
      id: String(nodes.length),
      layoutMode: "NONE",
      name,
      parent,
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
    parent.children.push(n);
    nodes.push(n);
    return n;
  }

  async function send(options) {
    result = undefined;
    await figma.ui.onmessage({
      count: 2,
      gx: 20,
      gy: 20,
      order: "long",
      relocate: true,
      scope: "selection",
      ...options,
    });
    assert.ok(result, "The panel should receive a response");
    return result;
  }

  async function preview(selection) {
    page.selection = selection;
    const before = nodes.map(geometry);
    const message = await send({ apply: false });
    assert.deepEqual(nodes.map(geometry), before, "Preview must be read only");
    return message;
  }

  async function arrange(selection) {
    const message = await preview(selection);
    assert.ok(!message.error, message.error);
    assert.ok(message.token);
    const applied = await send({ apply: true, token: message.token });
    assert.ok(applied.done, applied.error || "Apply must finish");
  }
  return { add, arrange, page, preview };
}

function geometry(n) {
  return [n.id, n.parent.id, n.x, n.y, n.width, n.height];
}

function within(n, parent) {
  assert.equal(n.parent.id, parent.id);
  assert.ok(n.x >= 0 && n.y >= 0);
  assert.ok(n.x + n.width <= parent.width && n.y + n.height <= parent.height);
}

function separate(a, b) {
  assert.ok(
    a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y,
    `${a.name} overlaps ${b.name}`,
  );
}

// The original narrow column fits. Repacking two abreast hits the next category.
for (const grow of [false, true]) {
  test(
    grow
      ? "nested category grows its section downward when the right edge is blocked"
      : "nested category uses free space without growing its section",
    async () => {
      const { add, arrange, page } = fixture();
      const host = add(page, "Sections", 0, 0, 620, grow ? 390 : 880, "SECTION");
      const chosen = add(host, "Cards", 32, 32, 192, 324, "SECTION");
      const a = add(chosen, "A", 32, 32, 110, 110);
      const b = add(chosen, "B", 32, 170, 110, 95);
      const neighbor = add(host, "Navigation", 240, 32, 340, 324, "SECTION");
      const wall = add(page, "Adjacent page section", 650, 0, 700, 1600, "SECTION");
      const fixed = [geometry(neighbor), geometry(wall)];
      const original = geometry(host);
      const height = host.height;
      const before = geometry(chosen);
      await arrange([chosen]);
      assert.notDeepEqual(geometry(chosen), before);
      assert.deepEqual([geometry(neighbor), geometry(wall)], fixed);
      if (grow) assert.ok(host.height > height);
      else assert.deepEqual(geometry(host), original);
      within(chosen, host);
      within(neighbor, host);
      within(a, chosen);
      within(b, chosen);
      separate(a, b);
      separate(chosen, neighbor);
      separate(host, wall);
    },
  );
}

test("a category leaves hidden and locked content in place", async () => {
  const { add, arrange, page } = fixture();
  const host = add(page, "Cards", 0, 0, 650, 500, "SECTION");
  const a = add(host, "One", 80, 60, 110, 110);
  const b = add(host, "Two", 80, 200, 110, 105);
  const locked = add(host, "Pinned legend", 500, 60, 110, 95);
  locked.locked = true;
  const hidden = add(host, "Hidden helper", 300, 180, 90, 60);
  hidden.visible = false;
  const fixed = [geometry(locked), geometry(hidden)];
  const before = [geometry(a), geometry(b)];
  await arrange([host]);
  assert.deepEqual([geometry(locked), geometry(hidden)], fixed);
  assert.notDeepEqual([geometry(a), geometry(b)], before);
  for (const n of [a, b, locked]) within(n, host);
  separate(a, b);
  separate(a, locked);
  separate(b, locked);
});

test("a locked obstacle in the target area blocks the preview without moving layers", async () => {
  const { add, preview, page } = fixture();
  const host = add(page, "Cards", 0, 0, 650, 500, "SECTION");
  add(host, "One", 260, 120, 110, 110);
  add(host, "Two", 260, 260, 110, 105);
  add(host, "Pinned legend", 0, 0, 200, 200).locked = true;
  const result = await preview([host]);
  assert.match(result.error, /locked|obstacle|overlap|pinned/i);
});

test("selecting every sibling keeps separate family labels attached", async () => {
  const { add, arrange, page } = fixture();
  const host = add(page, "Category", 0, 0, 950, 1000, "SECTION");
  const label = add(host, "Family · Small", 40, 50, 180, 30, "TEXT");
  const small = add(host, "Small", 40, 100, 210, 135);
  const label2 = add(host, "Family · Large", 430, 50, 180, 30, "TEXT");
  const large = add(host, "Large", 430, 100, 230, 400);
  const offsets = () => [
    small.x - label.x,
    small.y - label.y,
    large.x - label2.x,
    large.y - label2.y,
  ];
  const before = offsets();
  await arrange([large, label, small, label2]);
  assert.deepEqual(offsets(), before);
  for (const n of host.children) within(n, host);
  for (const a of [label, small]) for (const b of [label2, large]) separate(a, b);
});

test("a Family frame containing its own content is a card, not a detached title", async () => {
  const { add, arrange, page } = fixture();
  const host = add(page, "Category", 0, 0, 950, 1000, "SECTION");
  const family = add(host, "Family · Actions", 40, 100, 200, 250);
  const content = add(family, "Primary button", 16, 16, 150, 48, "COMPONENT");
  const other = add(host, "Buttons", 420, 100, 220, 260);
  const before = geometry(content);
  await arrange([host]);
  assert.deepEqual(geometry(content), before);
  within(family, host);
  within(other, host);
  separate(family, other);
});
