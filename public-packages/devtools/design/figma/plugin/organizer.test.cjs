const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const source = fs.readFileSync(path.join(__dirname, "code.js"), "utf8");
const fixture = () => {
  const styles = ["Shadow/Card", "Shadow/Menu", "Brand/Card"].map((name, i) => ({
    effects: [],
    id: `s${i}`,
    name,
    type: "EFFECT",
  }));
  let reply;
  let undo = 0;
  const figma = {
    commitUndo() {
      undo++;
    },
    getLocalEffectStylesAsync: async () => styles,
    on() {},
    showUI() {},
    ui: {
      postMessage(m) {
        reply = m;
      },
    },
  };
  vm.runInNewContext(source, { __html__: "", clearTimeout, figma, setTimeout });
  const run = async (m) => {
    reply = null;
    await figma.ui.onmessage(m);
    return reply;
  };
  const scan = () => run({ kind: "effects", scope: "file", type: "scan" });
  const proposal = {
    action: "replace",
    find: "Shadow/",
    ids: ["s0", "s1"],
    to: "Elevation/",
    type: "renamePreview",
  };
  return { proposal, run, scan, styles, undo: () => undo };
};
test("rename only previewed styles, preserve IDs and reject replay", async () => {
  const { run, scan, styles, proposal, undo } = fixture();
  await scan();
  const p = await run(proposal);
  assert.equal(p.rename.length, 2);
  assert.equal(p.rename[0].to, "Elevation/Card");
  assert.equal(styles[0].name, "Shadow/Card");
  const result = await run({ ticket: p.ticket, type: "renameApply" });
  assert.equal(result.renamed, 2);
  assert.equal(undo(), 1);
  assert.deepEqual(
    styles.map((s) => `${s.id}:${s.name}`),
    ["s0:Elevation/Card", "s1:Elevation/Menu", "s2:Brand/Card"],
  );
  assert.ok((await run({ ticket: p.ticket, type: "renameApply" })).error);
});
test("conflicts, stale names and invalid paths block all writes", async () => {
  const { run, scan, styles, proposal, undo } = fixture();
  await scan();
  assert.ok((await run({ ...proposal, to: "Brand/" })).error);
  assert.ok((await run({ ...proposal, ids: ["unknown"] })).error);
  assert.ok((await run({ ...proposal, to: "Test//" })).error);
  const p = await run(proposal);
  styles[1].name = "Edited";
  assert.ok((await run({ ticket: p.ticket, type: "renameApply" })).error);
  assert.equal(styles[0].name, "Shadow/Card");
  assert.equal(undo(), 0);
});
test("folder actions keep nested paths and roll back partial writes", async () => {
  const { run, scan, styles, proposal, undo } = fixture();
  await scan();
  const p = await run({ ...proposal, action: "group", to: "Surface" });
  assert.equal(p.rename[0].to, "Surface/Shadow/Card");
  const rem = await run({ ...proposal, action: "ungroup" });
  assert.equal(rem.rename[0].to, "Card");
  Object.defineProperty(styles[1], "name", {
    get: () => "Shadow/Menu",
    set() {
      throw new Error("Read only");
    },
  });
  assert.ok((await run({ ticket: rem.ticket, type: "renameApply" })).error);
  assert.equal(styles[0].name, "Shadow/Card");
  assert.equal(undo(), 0);
});

test("legacy component folder previews skip published and unknown masters and recheck confirmation", async () => {
  const commits = [];
  let reply;
  const page = { id: "0:1", loadAsync: async () => {}, type: "PAGE" };
  const masters = ["UNPUBLISHED", "CURRENT", undefined].map((status, index) => ({
    getPublishStatusAsync: async () => status,
    id: `3:${index}`,
    name: `Example ${index}`,
    parent: page,
    type: index === 1 ? "COMPONENT_SET" : "COMPONENT",
    visible: true,
  }));
  page.findAllWithCriteria = () => masters;
  const figma = {
    commitUndo: () => commits.push(true),
    currentPage: page,
    getNodeByIdAsync: async (id) => masters.find((node) => node.id === id),
    on() {},
    root: { children: [page] },
    showUI() {},
    ui: {
      postMessage: (message) => {
        reply = message;
      },
    },
  };
  vm.runInNewContext(source, { __html__: "", clearTimeout, figma, setTimeout });
  await figma.ui.onmessage({
    pageId: page.id,
    rows: masters.map(({ id, name }) => ({ id, name, pageId: page.id })),
    scope: "page",
    type: "reviewComponentInventory",
  });
  await figma.ui.onmessage({
    action: "group",
    ids: masters.map(({ id }) => id),
    to: "Reviewed",
    type: "renamePreview",
  });
  const { rename, renameSkipped, ticket } = reply;
  assert.equal(rename.length, 1);
  assert.equal(rename[0].id, masters[0].id);
  assert.match(renameSkipped[0].reason, /is published/);
  assert.match(renameSkipped[1].reason, /could not be verified/);
  masters[0].getPublishStatusAsync = async () => "CHANGED";
  await figma.ui.onmessage({ ticket, type: "renameApply" });
  assert.match(reply.error, /is published/);
  assert.equal(masters[0].name, "Example 0");
  assert.equal(commits.length, 0);

  masters[0].getPublishStatusAsync = async () => "UNPUBLISHED";
  page.getPluginData = () => `v1:${page.id}`;
  await figma.ui.onmessage({
    action: "group",
    ids: [masters[0].id],
    to: "Reviewed",
    type: "renamePreview",
  });
  assert.equal(reply.ticket, "");
  assert.match(reply.renameSkipped[0].reason, /archived/);
});
