const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const source = fs.readFileSync(path.join(__dirname, "code.js"), "utf8");
const plugin = (figma) =>
  vm.runInNewContext(`${source.split("figma.showUI(")[0]}\ninspectLibrary`, {
    __html__: "",
    clearTimeout,
    figma,
    setTimeout,
  });
function node(type, id, name, children = []) {
  const obj = { children, id, name, type };
  for (const child of children) child.parent = obj;
  return obj;
}
function inst(id, main) {
  return { ...node("INSTANCE", id, id), getMainComponentAsync: async () => main };
}
function criteria(arg) {
  return this.children.flatMap((n) => [
    ...(arg.types.includes(n.type) ? [n] : []),
    ...criteria.call(n, arg),
  ]);
}
function library() {
  const variant = node("COMPONENT", "v", "State=On");
  const set = node("COMPONENT_SET", "set", "MyDevStudio / ThemePicker", [
    variant,
    node("COMPONENT", "v2", "State=Off"),
  ]);
  const dupe = node("COMPONENT", "dupe", "Theme Picker (copy 2)");
  const other = node("COMPONENT", "other", "Unrelated");
  const nested = node("INSTANCE", "bulk", "Bulk", [inst("nested", variant)]);
  nested.getMainComponentAsync = async () => other;
  nested.visible = false;
  const page = node("PAGE", "one", "Design", [set, dupe, nested, inst("first", variant)]);
  const another = node("PAGE", "two", "Consumers", [other, inst("second", variant)]);
  let loads = 0;
  another.loadAsync = async () => {
    loads++;
  };
  another.findAllWithCriteria = criteria;
  return {
    figma: { currentPage: page, root: node("DOCUMENT", "doc", "Lib", [page, another]) },
    loads: () => loads,
  };
}
const noop = () => {};
const never = () => false;
test("scope groups variants, includes hidden nested uses and compares normalized names", async () => {
  const { figma, loads } = library();
  const run = plugin(figma);
  const local = await run("components", "page", noop, never);
  assert.equal(loads(), 0);
  assert.equal(local.rows.length, 2);
  const set = local.rows.find((r) => r.id === "set");
  assert.equal(set.count, 2);
  assert.equal(set.variants, 2);
  assert.ok(set.duplicate && set.instanceIds.includes("nested"));
  assert.equal(local.rows.find((r) => r.id === "dupe").count, 0);
  const all = await run("components", "file", noop, never);
  assert.equal(loads(), 1);
  assert.equal(all.rows.length, 3);
  assert.equal(all.rows.find((r) => r.id === "set").count, 3);
  assert.equal(all.rows.find((r) => r.id === "other").count, 1);
  assert.ok(all.rows.every((r) => !r.uncertain));
});
test("missing and inaccessible references are not treated as conclusive", async () => {
  const { figma } = library();
  figma.currentPage.children.push(inst("detached", null), {
    ...inst("broken"),
    getMainComponentAsync: async () => {
      throw new Error("offline");
    },
  });
  figma.root.children[1].loadAsync = async () => {
    throw new Error("denied");
  };
  const r = await plugin(figma)("components", "file", noop, never);
  assert.ok(r.rows.some((row) => row.count === 0 && row.uncertain));
  assert.match(r.summary, /unresolved|incomplete|partial|unread/i);
});
test("large sample IDs are capped, jobs cancel and progress is observable", async () => {
  const { figma } = library();
  const main = figma.currentPage.children[1];
  figma.currentPage.children.push(...Array.from({ length: 1400 }, (_, i) => inst(`i${i}`, main)));
  let events = 0;
  const run = plugin(figma);
  const r = await run(
    "components",
    "page",
    () => {
      events++;
    },
    never,
  );
  assert.ok(events >= 2);
  const row = r.rows.find((row) => row.id === "dupe");
  assert.equal(row.count, 1400);
  assert.ok(row.instanceIds.length > 0 && row.instanceIds.length <= 20);
  let stop = false;
  await assert.rejects(
    run(
      "components",
      "file",
      () => {
        stop = true;
      },
      () => stop,
    ),
    /cancel/i,
  );
});
test("variables expose all modes, original aliases, types, swatches and a parseable adapter snapshot", async () => {
  const coll = {
    id: "col",
    modes: [
      { modeId: "d", name: "Dark" },
      { modeId: "l", name: "Light" },
    ],
    name: "Studio",
  };
  const alias = { id: "raw", type: "VARIABLE_ALIAS" };
  const variables = [
    {
      id: "raw",
      name: "base",
      resolvedType: "COLOR",
      valuesByMode: { d: { a: 1, b: 0, g: 0, r: 1 }, l: { a: 0.5, b: 0, g: 0, r: 0 } },
      variableCollectionId: "col",
    },
    {
      id: "fg",
      name: "foreground",
      resolvedType: "COLOR",
      valuesByMode: { d: alias, l: { id: "external", type: "VARIABLE_ALIAS" } },
      variableCollectionId: "col",
    },
    {
      id: "off",
      name: "motion",
      resolvedType: "BOOLEAN",
      valuesByMode: { d: false, l: true },
      variableCollectionId: "col",
    },
  ];
  const api = {
    variables: {
      getLocalVariableCollectionsAsync: async () => [coll],
      getLocalVariablesAsync: async () => variables,
    },
  };
  const r = await plugin(api)("variables", "page", noop, never);
  assert.equal(r.rows.length, 3);
  assert.equal(r.rows.find((x) => x.id === "fg").modes[0].aliasId, "raw");
  assert.match(r.rows.find((x) => x.id === "fg").detail, /base/);
  assert.match(r.rows.find((x) => x.id === "raw").swatch, /^#ff0000/i);
  assert.match(r.rows.find((x) => x.id === "off").detail, /false/);
  assert.equal(r.snapshot.source.kind, "editable");
  assert.equal(r.snapshot.source.fileKey, "");
  assert.equal(r.snapshot.variables.find((x) => x.id === "fg").valuesByMode.d.id, "raw");
  r.snapshot.source.fileKey = "fixture-file";
  const schema = path.resolve(__dirname, "../../tokens/figma-snapshot-data.ts");
  assert.equal(require(schema).readFigmaSnapshot(r.snapshot).variables.length, 3);
});
test("style families include local effects and binding IDs", async () => {
  const base = { id: "s", name: "Regular" };
  const ctx = {
    getLocalEffectStylesAsync: async () => [
      {
        ...base,
        effects: [
          {
            boundVariables: { radius: { id: "VariableID:1:2", type: "VARIABLE_ALIAS" } },
            color: { a: 0.5, b: 0, g: 0, r: 0 },
            offset: { x: 1, y: 3 },
            radius: 10,
            type: "DROP_SHADOW",
          },
        ],
      },
    ],
    getLocalGridStylesAsync: async () => [
      { ...base, layoutGrids: [{ count: 2, gutterSize: 12, pattern: "COLUMNS" }] },
    ],
    getLocalPaintStylesAsync: async () => [
      { ...base, paints: [{ color: { b: 0, g: 0, r: 1 }, type: "SOLID" }] },
    ],
    getLocalTextStylesAsync: async () => [
      { ...base, fontName: { family: "Inter", style: "Bold" }, fontSize: 15 },
    ],
  };
  const run = plugin(ctx);
  const fx = await run("effects", "page", noop, never);
  assert.equal(fx.rows.length, 1);
  assert.match(fx.rows[0].detail, /VariableID:1:2/);
  assert.match(fx.rows[0].detail, /10/);
  const styles = await run("styles", "file", noop, never);
  assert.equal(styles.rows.length, 3);
  assert.match(styles.rows.map((x) => x.detail).join(), /Inter/);
  assert.match(styles.rows.map((x) => x.detail).join(), /COLUMNS/i);
});
test("native criteria keep shared structures reviewable and ignore generic leaf names", async () => {
  const { figma } = library();
  const make = (id, name) => ({
    ...node("COMPONENT", id, name, [
      node("FRAME", `${id}-f`, "Actions"),
      node("TEXT", `${id}-t`, "Prompt"),
    ]),
    height: 52,
    layoutMode: "VERTICAL",
    width: 120,
  });
  const a = make("a", "Prompt");
  const b = make("b", "Input control");
  const section = node("SECTION", "s", "Library", [
    a,
    b,
    node("COMPONENT", "h1", "Cards/Header"),
    node("COMPONENT", "h2", "Panels/Header"),
    inst("linked-to-a", a),
  ]);
  section.findAllWithCriteria = criteria;
  figma.currentPage.children.push(section);
  const { rows } = await plugin(figma)("components", "page", noop, never);
  assert.match(rows.find((x) => x.id === "a").detail, /structure/i);
  assert.ok(rows.find((x) => x.id === "a").duplicate);
  assert.equal(rows.find((x) => x.id === "a").count, 1);
  assert.equal(rows.find((x) => x.id === "h1").duplicate, false);
  assert.equal(rows.find((x) => x.id === "h2").duplicate, false);
});
test("large sections are subdivided before native queries", async () => {
  const { figma } = library();
  const master = figma.currentPage.children[1];
  const wide = node(
    "SECTION",
    "wide",
    "Many frames",
    Array.from({ length: 300 }, (_, i) => node("FRAME", `f${i}`, "Frame", [inst(`i${i}`, master)])),
  );
  let queried = false;
  wide.findAllWithCriteria = () => {
    queried = true;
    throw new Error("too big");
  };
  figma.currentPage.children.push(wide);
  const r = await plugin(figma)("components", "page", noop, never);
  assert.equal(queried, false);
  assert.equal(r.rows.find((x) => x.id === master.id).count, 300);
});
test("variable payloads stream in matched batches and complete with metadata only", async () => {
  const messages = [];
  const collection = { id: "col", modes: [{ modeId: "d", name: "Dark" }], name: "UI" };
  const variables = Array.from({ length: 273 }, (_, i) => ({
    id: `v${i}`,
    name: `raw${i}`,
    resolvedType: "FLOAT",
    valuesByMode: { d: i },
    variableCollectionId: "col",
  }));
  const figma = {
    on() {},
    showUI() {},
    ui: { postMessage: (m) => messages.push(m) },
    variables: {
      getLocalVariableCollectionsAsync: async () => [collection],
      getLocalVariablesAsync: async () => variables,
    },
  };
  vm.runInNewContext(source, { __html__: "", clearTimeout, figma, setTimeout });
  await figma.ui.onmessage({ kind: "variables", scope: "file", type: "scan" });
  const chunks = messages.filter((m) => m.batch);
  assert.ok(chunks.length >= 3);
  assert.ok(
    chunks.every(
      (m) =>
        m.variables &&
        m.variables.length === m.batch.length &&
        m.variables.every((v, i) => v.id === m.batch[i].id),
    ),
  );
  assert.equal(chunks.flatMap((m) => m.variables).length, variables.length);
  assert.equal(messages.at(-1).snapshot.variables.length, 0);
  assert.equal(messages.at(-1).snapshot.source.kind, "editable");
});
