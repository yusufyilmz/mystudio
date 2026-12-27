import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { it } from "vitest";

import { inventory, toggle, workspace } from "./inventory.ts";
import { report } from "./report.ts";
import { listView } from "./view.ts";

function fixture() {
  const home = mkdtempSync(join(tmpdir(), "devtools-dashboard-"));
  function write(path: string, text: string) {
    const file = join(home, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    return file;
  }
  write("repo/.git/HEAD", "");
  write("repo/app/AGENTS.md", "# App\nApplication rules");
  const ws = {
    ...workspace(join(home, "repo/app"), home),
    claude: join(home, ".claude"),
    codex: join(home, ".codex"),
  };
  return { cleanup: () => rmSync(home, { force: true, recursive: true }), write, ws };
}

it("resolves overrides in order, rejects stale toggles and restores the original file", () => {
  const { ws, write, cleanup } = fixture();
  try {
    write(".codex/AGENTS.md", "# User");
    write("repo/AGENTS.md", "# Project");
    write("repo/sibling/AGENTS.md", "# Other");
    const file = write("repo/app/AGENTS.override.md", "# Local");
    const rows = inventory("agents", ws);
    assert.deepEqual(
      rows.map((row) => row.name),
      ["User", "Project", "Local", "App"],
    );
    assert.match(rows[3]?.note ?? "", /Shadowed/);
    const id = rows[2]?.id ?? "";
    toggle("agents", ws, id, false);
    assert.throws(() => toggle("agents", ws, id, false));
    assert.equal(inventory("agents", ws).at(-1)?.note, "");
    toggle("agents", ws, id, true);
    assert.equal(readFileSync(file, "utf8"), "# Local");
    write("repo/app/AGENTS.override.md.devtools-disabled", "# Preserve");
    assert.throws(() => toggle("agents", ws, id, false));
    assert.equal(readFileSync(`${file}.devtools-disabled`, "utf8"), "# Preserve");
  } finally {
    cleanup();
  }
});

it("combines symlinked skill directories and escapes HTML in descriptions", () => {
  const { ws, write, cleanup } = fixture();
  try {
    write(
      "repo/.agents/skills/tool/SKILL.md",
      "---\nname: Tool\ndescription: >\n  Build\n  <script>\n---",
    );
    mkdirSync(join(ws.root, ".claude"));
    symlinkSync(join(ws.root, ".agents/skills"), join(ws.root, ".claude/skills"), "junction");
    const rows = inventory("skills", ws).filter((row) => row.name === "Tool");
    assert.equal(rows.length, 1);
    assert.deepEqual(rows[0]?.sources, ["agents", "claude"]);
    assert.match(listView("skills", rows), /Build &lt;script&gt;/);
    assert.throws(() => toggle("skills", ws, "../unsafe", false));
  } finally {
    cleanup();
  }
});

it("limits reports to this folder, deduplicates messages and accounts for cached tokens once", async () => {
  const { ws, write, cleanup } = fixture();
  try {
    const timestamp = new Date().toISOString();
    const message = {
      content: "private",
      id: "one",
      model: "claude-sonnet-4-6",
      usage: { input_tokens: 1000, output_tokens: 100 },
    };
    const event = { cwd: ws.cwd, message, timestamp, type: "assistant" };
    const other = { ...event, cwd: `${ws.cwd}-other`, message: { ...message, id: "other" } };
    write(
      ".claude/projects/a/test.jsonl",
      [event, event, other].map((row) => JSON.stringify(row)).join("\n"),
    );
    const info = {
      last_token_usage: { cached_input_tokens: 600, input_tokens: 1000, output_tokens: 50 },
      model_context_window: 5000,
      total_token_usage: { total_tokens: 1050 },
    };
    const usage = { payload: { info, type: "token_count" }, timestamp, type: "event_msg" };
    write(
      ".codex/sessions/test.jsonl",
      [
        { payload: { cwd: ws.cwd }, type: "session_meta" },
        { payload: { model: "unknown" }, type: "turn_context" },
        usage,
        usage,
      ]
        .map((row) => JSON.stringify(row))
        .join("\n"),
    );
    const data = await report(ws, 7);
    assert.equal(data.total.input, 1400);
    assert.equal(data.total.cached, 600);
    assert.equal(data.total.unknown, 1);
    assert.equal(data.total.cost, 0.0045);
    assert.equal(data.latest.find((row) => row.provider === "Codex")?.context, 1050);
    assert.ok(!JSON.stringify(data).includes("private"));
  } finally {
    cleanup();
  }
});
