import { createHash } from "node:crypto";
import {
  closeSync,
  existsSync,
  linkSync,
  lstatSync,
  openSync,
  readdirSync,
  readSync,
  realpathSync,
  statSync,
  unlinkSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { stripVTControlCharacters } from "node:util";

export type Collection = "skills" | "agents";
export type SkillScope = "Project" | "User" | "Folder" | "System";
export interface Item {
  description: string;
  enabled: boolean;
  id: string;
  locked: boolean;
  name: string;
  note: string;
  path: string;
  scope: SkillScope;
  sources: string[];
}

export function inside(root: string, file: string) {
  const part = relative(root, file);
  return !isAbsolute(part) && part !== ".." && !part.startsWith(`..${sep}`);
}

export function workspace(folder: string, homeDir = homedir()) {
  const cwd = realpathSync(folder);
  const home = realpathSync(homeDir);
  if (!statSync(cwd).isDirectory()) throw new Error("Expected a directory");
  let levels = [cwd];
  let root = cwd;
  while (!existsSync(join(root, ".git"))) {
    if (dirname(root) === root) {
      root = cwd;
      levels = [cwd];
      break;
    }
    root = dirname(root);
    levels.unshift(root);
  }
  const codex = resolve(process.env.CODEX_HOME || join(home, ".codex"));
  const claude = resolve(process.env.CLAUDE_CONFIG_DIR || join(home, ".claude"));
  return { claude, codex, cwd, home, levels, root, systemSkills: "/etc/codex/skills" };
}
export type Workspace = ReturnType<typeof workspace>;

export function clean(value: string) {
  return stripVTControlCharacters(value)
    .replace(/\p{Cc}/gu, " ")
    .trim();
}

function preview(path: string) {
  const fd = openSync(path, "r");
  try {
    const data = Buffer.alloc(65536);
    return data.toString("utf8", 0, readSync(fd, data)).replaceAll("\r\n", "\n");
  } finally {
    closeSync(fd);
  }
}

// Read only display fields. Leave arbitrary YAML tags and nested metadata uninterpreted.
function metadata(text: string, fallback: string) {
  const front = /^\uFEFF?--- *\n([\s\S]*?)\n--- *(?:\n|$)/.exec(text);
  function field(key: string) {
    const lines = front?.[1]?.split("\n") ?? [];
    const start = lines.findIndex((line) => line.startsWith(`${key}:`));
    if (start < 0) return "";
    const parts = [lines[start]?.slice(key.length + 1).trim() ?? ""];
    if (/^[>|][+-]?$/.test(parts[0] ?? "")) parts.pop();
    for (const line of lines.slice(start + 1)) {
      if (line.trim() && !/^\s/.test(line)) break;
      parts.push(line.trim());
    }
    return clean(
      parts
        .join(" ")
        .trim()
        .replace(/^(['"])(.*)\1$/, "$2"),
    );
  }
  const body = text.slice(front?.[0].length ?? 0).replace(/<!--[\s\S]*?-->/g, "");
  const title = /^#\s+(.+)$/m.exec(body)?.[1];
  const summary = body.split("\n").find((line) => line.trim() && !/^\s*[#|]/.test(line));
  return {
    description: (field("description") || clean(summary || "No description provided.")).slice(
      0,
      800,
    ),
    name: (field("name") || clean(title || fallback)).slice(0, 160),
  };
}

function entries(path: string) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    return [];
  }
}

export const suffix = ".devtools-disabled";
const present = (file: string) => lstatSync(file, { throwIfNoEntry: false });
const clients: Record<string, { id: string; label: string }> = {
  claude: { id: "claude-code", label: "Claude Code" },
  codex: { id: "codex", label: "Codex" },
  cursor: { id: "cursor", label: "Cursor" },
  github: { id: "github-copilot", label: "GitHub Copilot" },
  grok: { id: "grok", label: "Grok Build" },
};

export function localSkillAgents(item: Item) {
  return item.sources.flatMap((source) => (clients[source] ? [clients[source]] : []));
}

export interface SkillLocation {
  folder: string;
  root: string;
  scope: SkillScope;
}

function scanInventory(kind: Collection, ws: Workspace) {
  const items = new Map<string, Item>();
  const locations = new Map<string, SkillLocation[]>();
  function add(
    dir: string,
    file: string,
    scope: SkillScope,
    source: string,
    boundary: string,
    skillRoot?: string,
  ) {
    let path: string;
    try {
      path = join(realpathSync(dir), file);
    } catch {
      return false;
    }
    const original = present(path);
    const backup = present(path + suffix);
    if (!original && !backup) return false;
    if (skillRoot) {
      const knownLocations = locations.get(path) ?? [];
      knownLocations.push({ folder: dir, root: skillRoot, scope });
      locations.set(path, knownLocations);
    }
    const enabled = !!original;
    const current = enabled ? original : backup;
    const known = items.get(path);
    if (known) {
      if (!known.sources.includes(source)) known.sources.push(source);
      if (scope === "System") {
        known.scope = scope;
        known.note = "Managed skill";
        known.locked = true;
      } else if (known.scope !== "System" && inside(boundary, path)) {
        if (scope === "User" || (skillRoot && join(dir, file) === path)) known.scope = scope;
        if (known.note === "Linked outside scope") {
          known.locked = false;
          known.note = "";
        }
      }
      return enabled && known.note !== "Empty file";
    }
    let text = "";
    let note = "";
    if (!current?.isFile()) note = "Non-regular entry file";
    else {
      try {
        text = preview(enabled ? path : path + suffix);
      } catch {
        note = "Unreadable";
      }
    }
    if (!note && !inside(boundary, path)) note = "Linked outside scope";
    if (scope === "System") note = "Managed skill";
    if (original && backup) note = "Both filenames exist";
    const locked = Boolean(note);
    if (!note && !text.trim()) note = "Empty file";
    const info = metadata(text, kind === "skills" ? basename(dir) : file);
    const id = createHash("sha256").update(path).digest("hex").slice(0, 12);
    items.set(path, { id, ...info, enabled, locked, note, path, scope, sources: [source] });
    return enabled && !!text.trim();
  }

  function instructions(dir: string, scope: SkillScope) {
    const override = add(dir, "AGENTS.override.md", scope, "Codex", dir);
    const before = items.size;
    add(dir, "AGENTS.md", scope, "Codex", dir);
    const current = [...items.values()].at(-1);
    if (
      override &&
      items.size > before &&
      current?.enabled &&
      basename(current.path) === "AGENTS.md" &&
      !current.note
    )
      current.note = "Shadowed by AGENTS.override.md";
  }
  function skills(
    dir: string,
    scope: SkillScope,
    source: string,
    boundary: string,
    depth = 0,
    skillRoot = dir,
  ) {
    if (depth > 8) return;
    for (const child of entries(dir)) {
      if (child.name.startsWith(".") && child.name !== ".system") continue;
      if (!child.isDirectory() && !child.isSymbolicLink()) continue;
      const folder = join(dir, child.name);
      const group = child.name === ".system" ? "System" : scope;
      if (present(join(folder, "SKILL.md")) || present(join(folder, `SKILL.md${suffix}`))) {
        add(folder, "SKILL.md", group, source, boundary, skillRoot);
      } else if (child.isDirectory() && child.name !== "node_modules") {
        skills(folder, group, source, boundary, depth + 1, skillRoot);
      }
    }
  }
  if (kind === "agents") {
    instructions(ws.codex, "User");
    for (const level of ws.levels) instructions(level, level === ws.root ? "Project" : "Folder");
  } else {
    for (const level of ws.levels.toReversed()) {
      for (const tool of ["agents", "claude", "codex", "cursor", "github", "grok"]) {
        skills(
          join(level, `.${tool}`, "skills"),
          level === ws.root ? "Project" : "Folder",
          tool,
          ws.root,
        );
      }
    }
    skills(join(ws.home, ".agents/skills"), "User", "agents", ws.home);
    skills(
      join(ws.claude, "skills"),
      "User",
      "claude",
      inside(ws.home, ws.claude) ? ws.home : ws.claude,
    );
    skills(
      join(ws.codex, "skills"),
      "User",
      "codex",
      inside(ws.home, ws.codex) ? ws.home : ws.codex,
    );
    skills(join(ws.home, ".cursor/skills"), "User", "cursor", ws.home);
    skills(join(ws.home, ".github/skills"), "User", "github", ws.home);
    skills(join(ws.home, ".grok/skills"), "User", "grok", ws.home);
    skills(ws.systemSkills, "System", "codex", dirname(ws.systemSkills));
  }
  return { items: [...items.values()], locations };
}

export function inventory(kind: Collection, ws: Workspace) {
  return scanInventory(kind, ws).items;
}

export function skillInventory(ws: Workspace) {
  return scanInventory("skills", ws);
}

export function renameSkillEntry(path: string, enabled: boolean) {
  const backup = path + suffix;
  const from = enabled ? backup : path;
  const to = enabled ? path : backup;
  linkSync(from, to);
  try {
    unlinkSync(from);
  } catch (error) {
    // Roll back our new link only if both paths still point at that entry.
    const source = present(from);
    const destination = present(to);
    if (source && destination && source.ino === destination.ino && source.dev === destination.dev) {
      unlinkSync(to);
    }
    throw error;
  }
}

// Only a freshly discovered id can be changed. Link before unlink so an existing
// destination (including a dangling symlink) can never be overwritten.
export function toggle(kind: Collection, ws: Workspace, id: string, enabled: boolean) {
  const item = inventory(kind, ws).find((row) => row.id === id);
  if (!item || item.locked || item.enabled === enabled)
    throw new Error("Item changed or read only. Refresh and retry.");
  renameSkillEntry(item.path, enabled);
  return item.path;
}
