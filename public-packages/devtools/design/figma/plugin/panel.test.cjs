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

test("the built organizer reviews compact measurements and requires a separate confirmation", (t) => {
  const { win, events, click, find, reply } = openPanel();
  t.after(() => win.close());
  assert.equal(find("#sharedLayoutTools").hidden, true);
  reply({ reviewReady: true });
  assert.equal(find("#sharedLayoutTools").hidden, false);
  click("#compactPreview");
  const preview = events.at(-1);
  assert.equal(preview.type, "reviewLayout");
  assert.equal(preview.standalone, true);
  reply({
    reviewDraft: {
      after: { height: 200, width: 300 },
      before: { height: 500, width: 600 },
      conflicts: [],
      count: 1,
      details: [],
      kind: "compact",
      moved: 0,
      resized: 1,
      savedPercent: 80,
      skipped: [],
      skippedCount: 0,
      token: "fresh-plan",
      view: "review",
    },
    reviewRequest: preview.reviewRequest,
  });
  assert.match(find("#reviewSummary").textContent, /600 × 500 → 300 × 200 px · 80% area saved/);
  assert.equal(events.at(-1).type, "reviewLayout");
  click("#confirmReview");
  assert.equal(events.at(-1).type, "reviewConfirm");
  assert.equal(events.at(-1).token, "fresh-plan");
  assert.equal(events.at(-1).confirm, "apply");
});

test("cancelled compact requests cannot reopen an older review", (t) => {
  const { win, events, click, find, reply } = openPanel();
  t.after(() => win.close());
  reply({ reviewReady: true });
  click("#compactPreview");
  const stale = events.at(-1).reviewRequest;
  click("#refresh");
  assert.equal(events.at(-1).type, "reviewCancel");
  reply({
    reviewDraft: {
      conflicts: [],
      count: 1,
      details: [],
      kind: "compact",
      skipped: [],
      skippedCount: 0,
      token: "stale",
      view: "review",
    },
    reviewRequest: stale,
  });
  assert.equal(find("#reviewPanel").hidden, true);
  assert.equal(find("#confirmReview").disabled, true);
});

test("review page buttons expose the current range and cannot reopen stale previews", (t) => {
  const { win, events, click, find, reply } = openPanel();
  t.after(() => win.close());
  reply({ reviewReady: true });
  click("#compactPreview");
  const first = {
    conflicts: [],
    count: 25,
    details: Array.from({ length: 24 }, (_, index) => ({
      after: { x: 9, y: 9 },
      before: { x: 0, y: 0 },
      id: `1:${index}`,
      kind: "move",
      layer: `Layer ${index}`,
    })),
    end: 24,
    kind: "compact",
    page: 0,
    pageCount: 2,
    previewId: "active-preview",
    skipped: [],
    skippedCount: 1,
    start: 1,
    timeRemaining: 300000,
    token: "ready",
    view: "review",
  };
  reply({ reviewDraft: first, reviewRequest: events.at(-1).reviewRequest });
  assert.match(find("#reviewRange").textContent, /1–24 of 26/);
  assert.equal(find("#reviewChanges").childElementCount, 24);
  assert.equal(find("#reviewPrevious").disabled, true);
  assert.equal(find("#reviewNext").disabled, false);

  find("#reviewNext").focus();
  click("#reviewNext");
  const next = events.at(-1);
  assert.equal(next.type, "reviewPage");
  assert.equal(next.page, 1);
  assert.equal(next.previewId, "active-preview");
  assert.equal(find("#confirmReview").disabled, true);
  reply({
    reviewDraft: {
      ...first,
      details: [{ after: "Ready", before: "Draft", id: "2:1", kind: "rename", layer: "Final" }],
      end: 26,
      page: 1,
      skipped: [{ id: "2:2", reason: "Locked layer" }],
      start: 25,
    },
    reviewRequest: next.reviewRequest,
  });
  assert.match(find("#reviewRange").textContent, /25–26 of 26/);
  assert.match(find("#reviewChanges").textContent, /Draft → Ready.*Locked layer/);
  assert.equal(find("#reviewNext").disabled, true);
  assert.equal(find("#reviewPrevious").disabled, false);
  assert.equal(win.document.activeElement, find("#reviewPrevious"));

  click("#reviewPrevious");
  const pending = events.at(-1);
  assert.equal(pending.page, 0);
  reply({ reviewStale: first.previewId });
  reply({ reviewDraft: first, reviewRequest: pending.reviewRequest });
  assert.equal(find("#reviewPanel").hidden, true);
  assert.equal(find("#confirmReview").disabled, true);
  assert.equal(find("#reviewNext").disabled, true);
  assert.equal(find("#reviewChanges").childElementCount, 0);
});

test("legacy name previews show skipped reasons with no confirmation for empty edits", (t) => {
  const { win, find, reply } = openPanel();
  t.after(() => win.close());
  reply({
    rename: [],
    renameSkipped: [{ from: "Example", id: "2:5", reason: "Published component" }],
    ticket: "",
  });
  assert.match(find("#changes").textContent, /Example.*Published component/);
  assert.match(find("#status").textContent, /0 proposed changes.*1 skipped/);
  assert.ok(find("#confirmNames").disabled);
});

test("cleanup review renders reference blockers and requires Archive selected", (t) => {
  const { win, events, click, find, reply } = openPanel();
  t.after(() => win.close());
  reply({ reviewReady: true });
  click("[data-tab=components]");
  click("#cleanupToggle");
  click("#apply");
  const scan = events.at(-1);
  assert.equal(scan.type, "cleanupScan");
  const base = {
    activePlacements: 0,
    codeMappings: [],
    lifecycle: "active",
    localReferences: [],
    page: "Fixtures",
    parentPath: ["Category"],
    variantIds: [],
  };
  reply({
    cleanupResult: {
      archived: 0,
      archiveId: "8:1",
      canExport: true,
      coverage: { status: "complete" },
      destinations: [{ id: "8:1", name: "Archive" }],
      eligible: 1,
      families: 2,
      offset: 0,
      rows: [
        {
          ...base,
          action: "blocked",
          blockers: ["has-dependencies"],
          id: "1:1",
          name: "Referenced",
          references: 1,
          usage: "in-use",
        },
        {
          ...base,
          action: "eligible-for-archive",
          blockers: [],
          id: "1:2",
          name: "Eligible",
          references: 0,
          usage: "no-references-in-file",
        },
      ],
      total: 2,
      warnings: [],
    },
    reviewRequest: scan.reviewRequest,
  });
  assert.match(find("#cleanupRows").textContent, /has-dependencies/);
  assert.equal(find("#cleanupRows input").disabled, true);
  click("#cleanupRows section:nth-child(2) input");
  click("#previewArchive");
  assert.equal(events.at(-1).type, "cleanupArchive");
  assert.equal(events.at(-1).ids[0], "1:2");
  reply({
    reviewDraft: {
      archiveName: "Archive",
      conflicts: [],
      count: 1,
      details: [],
      kind: "archive",
      skipped: [],
      skippedCount: 0,
      token: "archive-preview",
      view: "review",
    },
    reviewRequest: events.at(-1).reviewRequest,
  });
  assert.equal(find("#confirmReview").textContent, "Archive selected");
  click("#confirmReview");
  assert.equal(events.at(-1).confirm, "archive");
});
