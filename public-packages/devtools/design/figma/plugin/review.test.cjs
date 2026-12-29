const assert = require("node:assert/strict");
const { test } = require("node:test");
const { installReviews } = require("./review-controller.ts");
const { captureLive } = require("./live-capture.ts");
const { planLayout } = require("../core/layout.ts");
const { classifyComponents, planArchive } = require("../core/clean.ts");
const { parseSnapshot } = require("../core/snapshot.ts");

const archiveMarker = "mystudio-archive-root";

function node(id, type, name, x = 0, y = 0, width = 100, height = 50) {
  const part = {
    getPluginData: (key) => part.pluginData.get(key) ?? "",
    height,
    id,
    name,
    parent: null,
    pluginData: new Map(),
    resizeWithoutConstraints(w, h) {
      part.width = w;
      part.height = h;
    },
    setPluginData(key, value) {
      if (value) part.pluginData.set(key, value);
      else part.pluginData.delete(key);
    },
    type,
    visible: true,
    width,
    x,
    y,
  };
  if (
    ["DOCUMENT", "PAGE", "FRAME", "SECTION", "COMPONENT_SET", "COMPONENT", "INSTANCE"].includes(
      type,
    )
  ) {
    part.children = [];
    part.insertChild = (index, child) => {
      if (child.parent) child.parent.children.splice(child.parent.children.indexOf(child), 1);
      part.children.splice(index, 0, child);
      child.parent = part;
    };
    part.append = (...children) =>
      children.forEach((child) => part.insertChild(part.children.length, child));
  }
  if (type === "COMPONENT" || type === "COMPONENT_SET") {
    part.remote = false;
    part.getPublishStatusAsync = async () => "UNPUBLISHED";
  }
  if (type === "PAGE" || type === "DOCUMENT") {
    part.x = undefined;
    part.y = undefined;
    part.width = undefined;
    part.height = undefined;
  }
  return part;
}

function fixture({ key = "FixtureFile", includeMappings = false, markedArchive = true } = {}) {
  const root = node("0:0", "DOCUMENT", "Fixture");
  const page = node("0:1", "PAGE", "Components");
  const category = node("1:1", "SECTION", "Sample category", 0, 0, 900, 900);
  const label = node("1:2", "TEXT", "Family · Preview", 200, 200);
  const card = node("1:3", "FRAME", "Preview", 200, 270, 180, 90);
  const other = node("1:4", "FRAME", "Other", 450, 450, 140, 50);
  const neighbor = node("1:5", "SECTION", "Neighbor", 1200, 0, 400, 400);
  const archive = node("1:6", "SECTION", "Verified archive", 1700, 0, 400, 400);
  if (markedArchive) archive.setPluginData(archiveMarker, "true");
  root.append(page);
  page.append(category, neighbor, archive);
  category.append(label, card, other);
  page.selection = [category];
  const saved = new Map();
  let elapsed = 0;
  let commits = 0;
  const listeners = new Map();
  const messages = [];
  function find(id, owner = root) {
    if (owner.id === id) return owner;
    for (const child of owner.children ?? []) {
      const match = find(id, child);
      if (match) return match;
    }
    return null;
  }
  function checkpoint(layer = root) {
    const { parent, children, name, pluginData, x, y, width, height } = layer;
    saved.set(layer, {
      children: children?.slice(),
      height,
      name,
      parent,
      pluginData: new Map(pluginData),
      width,
      x,
      y,
    });
    children?.forEach(checkpoint);
  }
  const host = {
    commitUndo() {
      commits++;
    },
    currentPage: page,
    fileKey: key,
    getNodeByIdAsync: async (id) => find(id),
    on(name, callback) {
      listeners.set(name, callback);
    },
    root,
    ui: { postMessage: (message) => messages.push(message) },
  };
  const mappings = includeMappings
    ? { [key]: [{ kind: "catalog", nodeId: "2:1", symbol: "Known" }] }
    : undefined;
  installReviews(host, mappings, () => elapsed);
  let request = 0;
  return {
    advance: (ms) => {
      elapsed += ms;
    },
    archive,
    card,
    category,
    checkpoint: () => checkpoint(),
    commits: () => commits,
    emit: (name) => listeners.get(name)?.(),
    host,
    label,
    messages,
    neighbor,
    other,
    page,
    restart: () => {
      listeners.clear();
      host.ui.onmessage = undefined;
      installReviews(host, mappings, () => elapsed);
    },
    send: async (message) => {
      await host.ui.onmessage({ reviewRequest: ++request, ...message });
      return messages.at(-1);
    },
    undo: () => {
      assert.equal(commits, 1, "the preview applies with one undo boundary");
      for (const [layer, state] of saved) Object.assign(layer, state);
    },
  };
}

const layout = { count: 2, depth: 1, gx: 32, gy: 32, type: "reviewLayout" };

test("a moved sibling, changed label, cancellation and expiry reject the entire edit", async () => {
  for (const change of ["sibling", "label", "cancel", "expiry"]) {
    const sandbox = fixture();
    const before = sandbox.card.x;
    const { reviewDraft } = await sandbox.send(layout);
    assert.ok(reviewDraft.token, JSON.stringify(reviewDraft));
    if (change === "sibling") sandbox.neighbor.y += 15;
    if (change === "label") sandbox.label.name += " edited";
    if (change === "cancel") await sandbox.send({ type: "reviewCancel" });
    if (change === "expiry") sandbox.advance(5 * 60_000);
    const result = await sandbox.send({
      confirm: "apply",
      token: reviewDraft.token,
      type: "reviewConfirm",
    });
    assert.match(result.reviewError, /change|expire/i, change);
    assert.equal(sandbox.card.x, before, change);
    assert.equal(sandbox.commits(), 0, change);
  }
});

test("shared compact keeps labels attached, confirms once and becomes a no-op", async () => {
  const sandbox = fixture();
  sandbox.checkpoint();
  const { card, label, category } = sandbox;
  const original = [label.x, label.y, card.x, card.y, category.width, category.height];
  const gap = card.y - label.y;
  const settings = { ...layout, standalone: true };
  const { reviewDraft } = await sandbox.send(settings);
  assert.ok(reviewDraft.savedPercent > 0);
  assert.deepEqual([label.x, label.y, card.x, card.y, category.width, category.height], original);
  const result = await sandbox.send({
    confirm: "apply",
    token: reviewDraft.token,
    type: "reviewConfirm",
  });
  assert.equal(result.reviewApplied, reviewDraft.count, JSON.stringify(result));
  assert.equal(card.y - label.y, gap);
  assert.equal(card.x, label.x);
  const second = await sandbox.send(settings);
  assert.equal(second.reviewDraft.count, 0, JSON.stringify(second));
  sandbox.undo();
  assert.deepEqual([label.x, label.y, card.x, card.y, category.width, category.height], original);
});

test("imports capture-only plans and checks same-file editor identity", async () => {
  const sandbox = fixture();
  const { snapshot } = await captureLive(sandbox.host, {
    cancelled: () => false,
    depth: 1,
    fileKey: sandbox.host.fileKey,
    revision: "100",
    roots: [sandbox.category],
    scope: "selection",
  });
  const plan = planLayout(snapshot, { columns: 2 });
  for (const invalid of [
    { ...plan, fileKey: "ForeignFile" },
    { ...plan, historical: true },
    { ...plan, operations: [{ id: sandbox.card.id, kind: "delete" }] },
  ]) {
    const result = await sandbox.send({ json: JSON.stringify(invalid), type: "reviewImport" });
    assert.ok(result.reviewError, JSON.stringify(result));
  }
  const result = await sandbox.send({ json: JSON.stringify(plan), type: "reviewImport" });
  assert.ok(result.reviewDraft.token, JSON.stringify(result));
  assert.equal(sandbox.commits(), 0);
  const unverified = fixture();
  unverified.host.fileKey = undefined;
  const rejected = await unverified.send({ json: JSON.stringify(plan), type: "reviewImport" });
  assert.match(rejected.reviewError, /verify/);
  const local = await unverified.send(layout);
  assert.ok(local.reviewDraft.token, JSON.stringify(local));
});

test("cleanup honors mapped families and rechecks hidden references before archiving", async () => {
  const sandbox = fixture({ includeMappings: true });
  const { archive, page } = sandbox;
  const known = node("2:1", "COMPONENT", "Known");
  const unused = node("2:2", "COMPONENT", "Unused");
  const hidden = node("2:3", "INSTANCE", "Hidden");
  hidden.visible = false;
  hidden.getMainComponentAsync = async () => unused;
  page.append(known, unused);
  const evidence = { complete: true, fileKey: "FixtureFile", mappings: [], schemaVersion: 1 };
  const recorded = await sandbox.send({ json: JSON.stringify(evidence), type: "cleanupEvidence" });
  assert.equal(recorded.cleanupEvidence, true);
  const scan = await sandbox.send({ scope: "file", type: "cleanupScan" });
  assert.equal(scan.cleanupResult.coverage.status, "complete");
  assert.ok(
    scan.cleanupResult.rows.find((row) => row.id === known.id).blockers.includes("code-mapped"),
  );
  assert.equal(
    scan.cleanupResult.rows.find((row) => row.id === unused.id).action,
    "eligible-for-archive",
  );
  const exported = await sandbox.send({ type: "cleanupExport" });
  assert.equal(
    exported.cleanupExport.nodes.find((layer) => layer.id === unused.id).published,
    false,
  );
  await sandbox.send({ id: archive.id, type: "cleanupDestination" });
  const preview = { ids: [unused.id], type: "cleanupArchive" };
  const first = await sandbox.send(preview);
  assert.ok(first.reviewDraft.token, JSON.stringify(first));
  page.append(hidden);
  const blocked = await sandbox.send({
    confirm: "archive",
    token: first.reviewDraft.token,
    type: "reviewConfirm",
  });
  assert.match(blocked.reviewError, /archiv|has-dependencies/i);
  assert.equal(unused.parent, page);
  assert.equal(sandbox.commits(), 0);
  page.children.pop();
  hidden.parent = null;
  const second = await sandbox.send(preview);
  assert.ok(second.reviewDraft.token, JSON.stringify(second));
  sandbox.checkpoint();
  const wrong = await sandbox.send({
    confirm: "apply",
    token: second.reviewDraft.token,
    type: "reviewConfirm",
  });
  assert.match(wrong.reviewError, /explicit confirmation/i);
  const approved = await sandbox.send(preview);
  const result = await sandbox.send({
    confirm: "archive",
    token: approved.reviewDraft.token,
    type: "reviewConfirm",
  });
  assert.equal(result.reviewApplied, 1, JSON.stringify(result));
  assert.equal(unused.parent, archive);
  sandbox.undo();
  assert.equal(unused.parent, page);
  assert.equal(unused.id, "2:2");
});

test("archive metadata is written only on confirmation and survives a restart and offline replay", async () => {
  const sandbox = fixture({ markedArchive: false });
  const { archive, page } = sandbox;
  archive.name = "Cold storage";
  const unused = node("2:2", "COMPONENT", "Unused");
  const named = node("2:3", "COMPONENT", "Archive / Sample");
  page.append(unused, named);
  const evidence = { complete: true, fileKey: "FixtureFile", mappings: [], schemaVersion: 1 };
  await sandbox.send({ json: JSON.stringify(evidence), type: "cleanupEvidence" });
  page.selection = [archive];
  await sandbox.send({ current: true, type: "cleanupDestination" });
  const scan = await sandbox.send({ scope: "file", type: "cleanupScan" });
  assert.equal(scan.cleanupResult.archiveId, archive.id);
  const selectedExport = await sandbox.send({ type: "cleanupExport" });
  assert.equal(
    selectedExport.cleanupExport.nodes.find(({ id }) => id === archive.id).archived,
    undefined,
  );

  const preview = { ids: [unused.id], type: "cleanupArchive" };
  assert.ok((await sandbox.send(preview)).reviewDraft.token);
  await sandbox.send({ type: "reviewCancel" });
  assert.equal(archive.getPluginData(archiveMarker), "");
  assert.equal(unused.parent, page);

  sandbox.checkpoint();
  const { reviewDraft } = await sandbox.send(preview);
  const result = await sandbox.send({
    confirm: "archive",
    token: reviewDraft.token,
    type: "reviewConfirm",
  });
  assert.equal(result.reviewApplied, 1, JSON.stringify(result));
  assert.equal(archive.getPluginData(archiveMarker), `v1:${archive.id}`);
  assert.equal(unused.parent, archive);

  const copied = node("2:4", "SECTION", "Copied storage");
  const copy = node("2:5", "COMPONENT", "Unused copy");
  copied.setPluginData(archiveMarker, archive.getPluginData(archiveMarker));
  copied.append(copy);
  page.append(copied);
  sandbox.restart();
  const restarted = await sandbox.send({ scope: "file", type: "cleanupScan" });
  assert.equal(restarted.cleanupResult.archiveId, archive.id);
  assert.deepEqual(
    restarted.cleanupResult.destinations.map(({ id }) => id),
    [archive.id],
  );
  assert.equal(
    restarted.cleanupResult.rows.find(({ id }) => id === unused.id).action,
    "already-archived",
  );
  assert.equal(
    restarted.cleanupResult.rows.find(({ id }) => id === named.id).lifecycle,
    "uncertain",
  );
  assert.equal(restarted.cleanupResult.rows.find(({ id }) => id === copy.id).lifecycle, "active");
  const repeated = await sandbox.send(preview);
  assert.match(repeated.reviewDraft.skipped[0].reason, /already-archived/);
  assert.equal(repeated.reviewDraft.token, "");

  await sandbox.send({ scope: "file", type: "cleanupScan" });
  const exported = await sandbox.send({ type: "cleanupExport" });
  const replay = parseSnapshot(JSON.parse(JSON.stringify(exported.cleanupExport)));
  assert.equal(replay.nodes.find(({ id }) => id === archive.id).archived, true);
  assert.equal(
    classifyComponents(replay, evidence).rows.find(({ id }) => id === unused.id).action,
    "already-archived",
  );
  assert.match(
    planArchive(replay, [unused.id], archive.id, evidence).skipped[0].reason,
    /already-archived/,
  );

  sandbox.undo();
  assert.equal(archive.getPluginData(archiveMarker), "");
  assert.equal(unused.parent, page);
});

test("archive confirmation rechecks a destination marker added or removed after preview", async () => {
  for (const markedArchive of [true, false]) {
    const sandbox = fixture({ markedArchive });
    const { archive, page } = sandbox;
    const unused = node("2:2", "COMPONENT", "Unused");
    page.append(unused);
    const evidence = { complete: true, fileKey: "FixtureFile", mappings: [], schemaVersion: 1 };
    await sandbox.send({ json: JSON.stringify(evidence), type: "cleanupEvidence" });
    page.selection = [archive];
    await sandbox.send({ current: true, type: "cleanupDestination" });
    const { reviewDraft } = await sandbox.send({ ids: [unused.id], type: "cleanupArchive" });
    assert.ok(reviewDraft.token);
    archive.setPluginData(archiveMarker, markedArchive ? "" : `v1:${archive.id}`);
    const result = await sandbox.send({
      confirm: "archive",
      token: reviewDraft.token,
      type: "reviewConfirm",
    });
    assert.match(result.reviewError, /archive .*metadata/i);
    assert.equal(unused.parent, page);
    assert.equal(sandbox.commits(), 0);
  }
});

test("a review pages through all operations and skipped layers, then invalidates stale pages", async () => {
  const sandbox = fixture();
  const nodes = Array.from({ length: 200 }, (_, index) => {
    const layer = node(`10:${index}`, "FRAME", `Draft ${index}`);
    layer.locked = index >= 130;
    return layer;
  });
  sandbox.category.append(...nodes);
  const preview = {
    find: "Draft",
    ids: nodes.map(({ id }) => id),
    to: "Ready",
    type: "reviewNames",
  };
  const { reviewDraft } = await sandbox.send(preview);
  assert.equal(reviewDraft.count, 130, JSON.stringify(reviewDraft));
  assert.equal(reviewDraft.skippedCount, 70);
  assert.ok(reviewDraft.token);
  const pageMessage = { previewId: reviewDraft.previewId, type: "reviewPage" };
  const allEdits = [...reviewDraft.details];
  const allSkips = [...reviewDraft.skipped];
  let latest = reviewDraft;
  for (let page = 1; page < reviewDraft.pageCount; page++) {
    const result = await sandbox.send({ ...pageMessage, page });
    latest = result.reviewDraft;
    assert.equal(latest.page, page);
    assert.ok(latest.details.length + latest.skipped.length <= 24);
    assert.equal(latest.token, reviewDraft.token);
    allEdits.push(...latest.details);
    allSkips.push(...latest.skipped);
  }
  assert.equal(latest.end, 200);
  assert.deepEqual(
    allEdits.map(({ id }) => id),
    nodes.slice(0, 130).map(({ id }) => id),
  );
  assert.deepEqual(
    allSkips.map(({ id }) => id),
    nodes.slice(130).map(({ id }) => id),
  );
  const previous = await sandbox.send({ ...pageMessage, page: latest.page - 1 });
  assert.equal(previous.reviewDraft.end, latest.start - 1);
  const underflow = await sandbox.send({ ...pageMessage, page: -1 });
  assert.equal(underflow.reviewDraft.start, 1);
  const overflow = await sandbox.send({ ...pageMessage, page: 5_000 });
  assert.equal(overflow.reviewDraft.end, 200);
  sandbox.emit("selectionchange");
  assert.equal(sandbox.messages.at(-1).reviewStale, reviewDraft.previewId);
  const refused = await sandbox.send({ ...pageMessage, page: 1 });
  assert.match(refused.reviewError, /expired or changed/);
  const stale = await sandbox.send({
    confirm: "apply",
    token: reviewDraft.token,
    type: "reviewConfirm",
  });
  assert.match(stale.reviewError, /expired or changed/);
  const fresh = await sandbox.send(preview);
  sandbox.advance(5 * 60_000);
  const expired = await sandbox.send({
    ...pageMessage,
    page: 1,
    previewId: fresh.reviewDraft.previewId,
  });
  assert.match(expired.reviewError, /expired or changed/);
  assert.equal(sandbox.commits(), 0);
});

test("skip-only previews remain reviewable and never enable confirmation", async () => {
  const sandbox = fixture();
  const ids = Array.from({ length: 130 }, (_, index) => {
    const layer = node(`10:${index}`, "FRAME", `Draft ${index}`);
    layer.locked = true;
    sandbox.category.append(layer);
    return layer.id;
  });
  const { reviewDraft } = await sandbox.send({
    find: "Draft",
    ids,
    to: "Ready",
    type: "reviewNames",
  });
  assert.equal(reviewDraft.count, 0);
  assert.equal(reviewDraft.skippedCount, 130);
  assert.equal(reviewDraft.token, "");
  const { reviewDraft: last } = await sandbox.send({
    page: reviewDraft.pageCount - 1,
    previewId: reviewDraft.previewId,
    type: "reviewPage",
  });
  assert.equal(last.skipped.at(-1).id, ids.at(-1));
  assert.equal(last.end, 130);
  assert.equal(last.token, "");
  const rejected = await sandbox.send({ confirm: "apply", token: "", type: "reviewConfirm" });
  assert.match(rejected.reviewError, /expired or changed/);
  assert.equal(sandbox.commits(), 0);
});

test("layout capture does not descend into irrelevant component examples and full scans yield before cancelling", async () => {
  const sandbox = fixture();
  const master = node("3:1", "COMPONENT", "Many children");
  sandbox.category.append(master);
  for (let index = 0; index < 1500; index++) master.append(node(`4:${index}`, "TEXT", "Nested"));
  const result = await captureLive(sandbox.host, {
    cancelled: () => false,
    depth: 2,
    fileKey: sandbox.host.fileKey,
    revision: "100",
    roots: [sandbox.category],
    scope: "selection",
  });
  assert.ok(result.snapshot.nodes.length < 20);
  assert.equal(
    result.snapshot.nodes.find((part) => part.id === master.id).properties.childrenComplete,
    false,
  );
  let cancelled = false;
  await assert.rejects(
    captureLive(sandbox.host, {
      cancelled: () => cancelled,
      dependencies: true,
      fileKey: sandbox.host.fileKey,
      progress: () => {
        cancelled = true;
      },
      revision: "100",
      roots: [sandbox.host.root],
      scope: "file",
    }),
    /cancelled/,
  );
  assert.equal(sandbox.commits(), 0);
});

test("the Components panel uses the shared audit and reports uncertainty for a page scan", async () => {
  const sandbox = fixture();
  sandbox.page.append(node("8:1", "COMPONENT", "Example"));
  const file = await sandbox.send({ kind: "components", scope: "file", type: "scan" });
  assert.equal(file.complete, true, JSON.stringify(file));
  assert.match(file.summary, /1 families/);
  const family = sandbox.messages.findLast((message) => message.batch).batch[0];
  assert.equal(family.meta, "No references in this file");
  assert.equal(family.uncertain, false);
  const page = await sandbox.send({ kind: "components", scope: "page", type: "scan" });
  assert.equal(page.complete, true, JSON.stringify(page));
  assert.match(page.summary, /does not cover every page/);
  const partial = sandbox.messages.findLast((message) => message.batch).batch[0];
  assert.equal(partial.meta, "Unknown");
  assert.equal(partial.uncertain, true);
});
