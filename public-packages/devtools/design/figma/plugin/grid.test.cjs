const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

function open(size) {
  const page = { id: "page", type: "PAGE" };
  page.children = Array.from({ length: size }, (_, i) => ({
    height: 20 + i,
    id: String(i),
    name: String(i),
    parent: page,
    type: "FRAME",
    visible: true,
    width: 50 + i,
    x: 0,
    y: i * 21,
  }));
  page.selection = page.children;
  const messages = [];
  const figma = {
    commitUndo() {},
    currentPage: page,
    on() {},
    showUI() {},
    ui: {
      postMessage(m) {
        messages.push(m);
      },
    },
  };
  const source = fs.readFileSync(path.join(__dirname, "code.js"), "utf8");
  vm.runInNewContext(source, { __html__: "", clearTimeout, figma, setTimeout });
  const send = async (input = {}) => {
    await figma.ui.onmessage({ count: 3, grid: true, gx: 10, gy: 15, order: "long", ...input });
    return messages.at(-1);
  };
  return { messages, page, send };
}

test("aligned grid honors columns × rows, validates before mutation and identifies stale settings", async () => {
  const { page, send } = open(5);
  const x = page.children.map((n) => n.x);
  const tooSmall = await send({ crossCount: 1, request: 41 });
  assert.equal(tooSmall.request, 41);
  assert.match(tooSmall.error, /5 items/i);
  for (const crossCount of [0, -1, 1.4, 5001])
    assert.match((await send({ crossCount })).error, /1.*5,?000/);
  const p = await send({ crossCount: 2 });
  assert.deepEqual([p.columns, p.rows, p.boxes.length], [3, 2, 5]);
  assert.equal(p.boxes[0].y, p.boxes[2].y);
  assert.equal(p.boxes[0].x, p.boxes[3].x);
  assert.match((await send({ apply: true, crossCount: 3, token: p.token })).error, /changed/i);
  assert.deepEqual(
    page.children.map((n) => n.x),
    x,
  );
  const horizontal = await send({ crossCount: 2, horizontal: true });
  assert.deepEqual([horizontal.columns, horizontal.rows], [2, 3]);
  assert.equal(horizontal.boxes[0].x, horizontal.boxes[2].x);
  assert.equal(horizontal.boxes[0].y, horizontal.boxes[3].y);
  assert.equal((await send()).rows, 2);
  assert.equal((await send({ crossCount: 1, grid: false })).boxes.length, 5);
});

test("large previews yield before completing, and a newer request supersedes stale work", async () => {
  const { send, messages } = open(640);
  const a = send({ request: 42 });
  assert.ok(!messages.some((m) => m.boxes));
  const b = send({ count: 5, grid: false, request: 43 });
  await Promise.all([a, b]);
  assert.ok(messages.some((m) => m.progress && m.request === 43));
  assert.deepEqual(
    messages.filter((m) => m.boxes).map((m) => m.request),
    [43],
  );
  assert.equal(messages.at(-1).boxes.length, 640);
});
