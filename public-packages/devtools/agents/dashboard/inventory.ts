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
export interface Item {
  description: string;
  enabled: boolean;
  id: string;
  locked: boolean;
  name: string;
  note: string;
  path: string;
  scope: string;
  sources: string[];
}

export function inside(root: string, file: string) {
  const part = relative(root, file);
  return !isAbsolute(part) && part !== ".." && !part.startsWith(`..${sep}`);
}

export function workspace(folder: string, home = homedir()) {
  const cwd = realpathSync(folder);
  if (!statSync(cwd).isDirectory()) throw new Error("Expected a directory");
  const levels = [cwd];
  let root = cwd;
  while (!existsSync(join(root, ".git"))) {
    if (dirname(root) === root) {
      root = cwd;
      levels.length = 1;
      break;
    }
    root = dirname(root);
    levels.unshift(root);
  }
  const codex = resolve(process.env.CODEX_HOME || join(home, ".codex"));
  const claude = resolve(process.env.CLAUDE_CONFIG_DIR || join(home, ".claude"));
  return { claude, codex, cwd, home, levels, root };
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

const suffix = ".devtools-disabled";
const present = (file: string) => lstatSync(file, { throwIfNoEntry: false });
export function inventory(kind: Collection, ws: Workspace) {
  const items = new Map<string, Item>();
  function add(dir: string, file: string, scope: string, source: string, boundary: string) {
    let path: string;
    try {
      path = join(realpathSync(dir), file);
    } catch {
      return false;
    }
    const original = present(path);
    const backup = present(path + suffix);
    if (!original && !backup) return false;
    const enabled = !!original;
    const current = enabled ? path : path + suffix;
    const known = items.get(path);
    if (known) {
      if (!known.sources.includes(source)) known.sources.push(source);
      if (scope === "User" && known.scope !== "System") {
        known.scope = "User";
        if (
          known.note === "Linked outside scope" &&
          inside(boundary, path) &&
          !(original && backup)
        ) {
          known.locked = false;
          known.note = "";
        }
      }
      return enabled && known.note !== "Empty file";
    }
    let text = "";
    let note = "";
    try {
      if (!statSync(current).isFile()) return false;
      text = preview(current);
    } catch {
      note = "Unreadable";
    }
    const external = !inside(boundary, path);
    if (external) note = "Linked outside scope";
    if (scope === "System") note = "Managed skill";
    if (original && backup) note = "Both filenames exist";
    const locked = Boolean(note);
    if (!note && !text.trim()) note = "Empty file";
    const info = metadata(text, kind === "skills" ? basename(dir) : file);
    const id = createHash("sha256").update(path).digest("hex").slice(0, 12);
    items.set(path, { id, ...info, enabled, locked, note, path, scope, sources: [source] });
    return enabled && !!text.trim();
  }

  function instructions(dir: string, scope: string) {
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
  function skills(dir: string, scope: string, source: string, boundary: string, depth = 0) {
    if (depth > 8) return;
    for (const child of entries(dir)) {
      if (child.name.startsWith(".") && child.name !== ".system") continue;
      if (!child.isDirectory() && !child.isSymbolicLink()) continue;
      const folder = join(dir, child.name);
      const group = child.name === ".system" ? "System" : scope;
      if (existsSync(join(folder, "SKILL.md")) || existsSync(join(folder, `SKILL.md${suffix}`))) {
        add(folder, "SKILL.md", group, source, boundary);
      } else if (child.isDirectory() && child.name !== "node_modules") {
        skills(folder, group, source, boundary, depth + 1);
      }
    }
  }
  if (kind === "agents") {
    instructions(ws.codex, "User");
    for (const level of ws.levels) instructions(level, level === ws.root ? "Project" : "Folder");
  } else {
    for (const level of ws.levels.toReversed()) {
      for (const tool of ["agents", "claude", "codex", "cursor"]) {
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
    skills("/etc/codex/skills", "System", "codex", "/etc/codex");
  }
  return [...items.values()];
}

// Only a freshly discovered id can be changed. Link before unlink so an existing
// destination (including a dangling symlink) can never be overwritten.
export function toggle(kind: Collection, ws: Workspace, id: string, enabled: boolean) {
  const item = inventory(kind, ws).find((row) => row.id === id);
  if (!item || item.locked || item.enabled === enabled)
    throw new Error("Item changed or read only. Refresh and retry.");
  const backup = item.path + suffix;
  const from = enabled ? backup : item.path;
  const to = enabled ? item.path : backup;
  linkSync(from, to);
  unlinkSync(from);
  return item.path;
}
