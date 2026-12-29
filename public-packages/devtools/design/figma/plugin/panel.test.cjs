const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "ui.html"), "utf8");

function openPanel() {
  const events = [];
  const dom = new JSDOM(html, {
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = () => ({ clearRect() {}, fillRect() {} });
      w.HTMLAnchorElement.prototype.click = () => {};
      w.URL.createObjectURL = () => "blob:fixture";
      w.postMessage = (m) => events.push(m.pluginMessage);
    },
    runScripts: "dangerously",
  });
  const win = dom.window;
  const find = (s) => win.document.querySelector(s);
  const click = (s) => find(s).click();
  const reply = (pluginMessage) => win.onmessage({ data: { pluginMessage } });
  const change = (s, value) => {
    find(s).value = value;
    find(s).dispatchEvent(new win.Event("input", { bubbles: true }));
  };
  return { change, click, events, find, reply, win };
}

test("the panel keeps working when the editor retargets a numeric field label", (t) => {
  const { win, find, change, events, click } = openPanel();
  t.after(() => win.close());
  const label = find("#count").closest("fig-field").querySelector("label");
  label.htmlFor = "figma-generated-field";
  change("#layout", "grid");
  change("#axis", "rows");
  click("#refresh");
  assert.equal(label.textContent, "Rows");
  assert.equal(find("#crossField").hidden, false);
  assert.equal(events.at(-1).horizontal, true);
});

test("aligned grids support an optional capacity in either direction", (t) => {
  const { win, events, change, click, find, reply } = openPanel();
  t.after(() => win.close());
  const cross = find("#crossCount");
  assert.ok(cross);
  assert.ok(cross.closest("fig-field").hidden);
  assert.equal(events.at(-1).crossCount, undefined);
  change("#layout", "grid");
  assert.equal(cross.closest("fig-field").hidden, false);
  assert.equal(cross.placeholder, "Auto");
  assert.equal(cross.labels[0].textContent, "Rows");
  click("#refresh");
  assert.equal(events.at(-1).crossCount, undefined);
  change("#crossCount", "3");
  click("#refresh");
  const preview = events.at(-1);
  assert.equal(preview.count, 5);
  assert.equal(preview.crossCount, 3);
  assert.match(find("#capacity").textContent, /15 items/);
  reply({
    boxes: [{ h: 10, lane: 0, w: 40, x: 0, y: 0 }],
    h: 10,
    lanes: 1,
    request: preview.request,
    token: "approved",
    w: 40,
  });
  click("#apply");
  assert.equal(events.at(-1).apply, true);
  assert.equal(events.at(-1).crossCount, 3);
  assert.equal(events.at(-1).token, "approved");
  reply({ done: 1 });
  change("#axis", "rows");
  click("#refresh");
  assert.equal(find("#count").labels[0].textContent, "Rows");
  assert.equal(cross.labels[0].textContent, "Columns");
  assert.equal(events.at(-1).horizontal, true);
  assert.equal(events.at(-1).count, 5);
  assert.equal(events.at(-1).crossCount, 3);
  change("#layout", "masonry");
  click("#refresh");
  assert.ok(cross.closest("fig-field").hidden);
  assert.ok(find("#capacity").hidden);
  assert.equal(events.at(-1).crossCount, undefined);
});

test("the section growth notice is prominent and the opt-in survives a blocked preview", (t) => {
  const { win, events, click, find, reply } = openPanel();
  t.after(() => win.close());
  const growth = "Section Templates will expand to 34,293 × 33,550 px to fit this category.";
  const inside = {
    boxes: [{ h: 10, lane: 0, w: 40, x: 0, y: 0 }],
    h: 10,
    inside: true,
    lanes: 1,
    w: 40,
  };
  reply({ ...inside, growth, request: events.at(-1).request, token: "expand" });
  assert.equal(find("#growth").textContent, growth);
  assert.equal(find("#growth").hidden, false);
  assert.match(find("#relocateRow").textContent, /expand its section/);
  click("#relocate");
  click("#refresh");
  assert.equal(events.at(-1).relocate, false);
  reply({ ...inside, error: "Would overflow the parent", request: events.at(-1).request });
  assert.ok(find("#growth").hidden);
  assert.equal(find("#relocateRow").hidden, false);
  assert.ok(find("#apply").disabled);
  click("#refresh");
  reply({ error: "Cannot fit", request: events.at(-1).request });
  assert.equal(find("#relocateRow").hidden, false);
  click("#relocate");
  click("#refresh");
  assert.equal(events.at(-1).relocate, true);
});

test("invalid capacity blocks preview and apply, blank restores auto sizing", (t) => {
  const { win, events, change, click, find } = openPanel();
  t.after(() => win.close());
  change("#layout", "grid");
  const initial = events.length;
  for (const invalid of ["0", "-1", "1.5", "5001"]) {
    change("#crossCount", invalid);
    click("#refresh");
    assert.equal(events.length, initial);
    assert.ok(find("#apply").disabled);
    assert.match(find("#status").textContent, /1.*5,000/);
  }
  change("#crossCount", "5000");
  click("#refresh");
  assert.equal(events.at(-1).crossCount, 5000);
  change("#crossCount", "");
  click("#refresh");
  assert.equal(events.at(-1).crossCount, undefined);
});

test("superseded replies cannot enable Organize during edits or interrupt a scan", async (t) => {
  const { win, events, change, click, find, reply } = openPanel();
  t.after(() => win.close());
  const initial = events.at(-1);
  change("#count", "4");
  change("#count", "6");
  reply({ boxes: [], h: 1, lanes: 1, request: initial.request, token: "stale", w: 1 });
  assert.ok(find("#apply").disabled);
  await new Promise((resolve) => win.setTimeout(resolve, 200));
  assert.equal(events.length, 2);
  const latest = events.at(-1);
  assert.equal(latest.count, 6);
  assert.equal(latest.token, "");
  click("[data-tab=components]");
  click("#apply");
  reply({ error: "Old layout", request: latest.request });
  assert.ok(find("#apply").disabled);
  assert.equal(find("#refresh").textContent, "Cancel");
});

test("refresh during an apply waits for completion and only previews once", async (t) => {
  const { win, events, click, find, reply } = openPanel();
  t.after(() => win.close());
  reply({ boxes: [], h: 1, lanes: 1, request: events.at(-1).request, token: "ready", w: 1 });
  click("#apply");
  const apply = events.at(-1);
  reply({ refresh: true });
  reply({ refresh: true });
  assert.ok(find("#refresh").disabled);
  reply({ done: 2, request: apply.request });
  assert.equal(find("#refresh").disabled, false);
  assert.equal(find("#organize").inert, false);
  await new Promise((resolve) => win.setTimeout(resolve, 200));
  assert.equal(events.length, 3);
  assert.equal(events.at(-1).apply, false);
  assert.equal(events.at(-1).token, "");
});

test("preview, scoped scans, safe search results, pagination, navigation and export", async () => {
  const { win, events, click, find, reply } = openPanel();
  try {
    const preview = events.find((e) => e.apply === false);
    assert.deepEqual([preview.count, preview.order, preview.grid], [5, "long", false]);
    reply({
      boxes: [{ h: 110, lane: 0, w: 40, x: 0, y: 0 }],
      h: 110,
      lanes: 1,
      layers: 1,
      token: "ok",
      w: 40,
    });
    click("#apply");
    assert.equal(events.at(-1).token, "ok");
    reply({ done: 3 });
    assert.match(find("#status").textContent, /Organized/);
    for (const kind of ["components", "variables", "styles", "effects"]) {
      click(`[data-tab=${kind}]`);
      click("#apply");
      assert.equal(events.at(-1).kind, kind);
      if (kind === "components") {
        assert.equal(events.at(-1).scope, "page");
        click("#refresh");
        assert.equal(events.at(-1).type, "cancel");
        reply({ cancelled: true });
        click("#apply");
      }
      const rows = Array.from({ length: 86 }, (_, i) => ({
        count: i,
        detail: `radius ${i}`,
        duplicate: i === 1,
        group: "Group",
        id: `id${i}`,
        instanceIds: ["ref"],
        meta: "value",
        modes: kind === "variables" ? [{ id: "m", name: "Dark", value: "1" }] : undefined,
        name: `<em>Token ${i}</em>`,
      }));
      reply({ batch: rows, start: true });
      reply({
        complete: true,
        kind,
        scope: "page",
        snapshot: kind === "variables" ? { source: { fileKey: "" }, variables: [] } : undefined,
        summary: "86 results",
      });
      assert.equal(win.document.querySelectorAll("details").length, 24);
      assert.equal(find("details em"), null);
      click("#next");
      assert.match(find("#range").textContent, /25/);
      find("#query").value = "Token 31";
      find("#query").dispatchEvent(new win.Event("input"));
      assert.equal(win.document.querySelectorAll("details").length, 1);
      const detail = find("details");
      detail.open = true;
      detail.dispatchEvent(new win.Event("toggle"));
      assert.ok(find(".detail"));
      if (kind === "components") {
        click(".detail button");
        assert.equal(events.at(-1).id, "id31");
        find("#query").value = "";
        find("#filter").value = "duplicates";
        find("#filter").dispatchEvent(new win.Event("change"));
        assert.equal(win.document.querySelectorAll("details").length, 1);
      }
      if (kind === "variables") {
        click("#snapshot");
        assert.match(find("#status").textContent, /Figma URL/);
        const fixtureId = "fixture12345";
        find("#fileKey").value = `https://www.figma.com/design/${fixtureId}/Example`;
        click("#snapshot");
        assert.equal(JSON.parse(find("#clipboard").value).source.fileKey, fixtureId);
      }
      click("#export");
      assert.equal(JSON.parse(find("#clipboard").value).rows.length, 1);
    }
  } finally {
    win.close();
  }
});
