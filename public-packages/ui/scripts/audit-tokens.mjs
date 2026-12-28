// Source inventory, independent of any loaded theme. A declared name can still be out of scope.
import { createHash } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "@babel/parser";

const root = new URL("../", import.meta.url);
const read = (file) => readFileSync(join(fileURLToPath(root), file));
const files = [];
const detailed = process.argv.includes("--json");
const components = [];
// These are review candidates, including private parts and JSX returned through wrappers.
// Re-exports do not create another implementation.
function collectComponents(path, source) {
  const { program } = parse(source, { plugins: ["typescript", "jsx"], sourceType: "module" });
  function visit(node) {
    if (!node || typeof node !== "object") return false;
    const children = Object.values(node)
      .flat()
      .filter((child) => typeof child?.type === "string");
    // Visit every branch before testing its result. A short circuit would lose private parts.
    const nested = children.map(visit).some(Boolean);
    const jsx = nested || node.type === "JSXElement" || node.type === "JSXFragment";
    const name = node.id?.name;
    if (
      jsx &&
      name &&
      /^[A-Z]/.test(name) &&
      ["FunctionDeclaration", "VariableDeclarator", "ClassDeclaration"].includes(node.type)
    ) {
      components.push({ key: `${path}#${name}`, line: node.loc.start.line });
    }
    return jsx;
  }
  visit(program);
}
const properties = new Map();
const unresolved = [];
const reset = new Set();
// Read the installed Tailwind scale. Radix provides its own measurements on mounted controls.
const theme = readFileSync(new URL(import.meta.resolve("tailwindcss/theme.css")), "utf8");
const external = new Set(Array.from(theme.matchAll(/(--[\w-]+)\s*:/g), (m) => m[1]));

function role(path) {
  if (/(?:^|\/)__mocks__\/|\.(?:stories|fixtures|test|spec|figma)\./.test(path)) return "support";
  if (path.endsWith(".d.ts")) return "types";
  if (path.startsWith("src/styles/tokens/") && path.endsWith(".css")) return "tokens";
  if (path.endsWith(".css")) return "stylesheet";
  if (/\.tsx?$/.test(path)) return path.endsWith("/index.ts") ? "barrel" : "source";
  return "asset";
}

function entry(name) {
  if (!properties.has(name)) properties.set(name, { optional: [], reads: [], writes: [] });
  return properties.get(name);
}

for (const path of globSync("src/**/*", { cwd: fileURLToPath(root), withFileTypes: true })
  .filter((file) => file.isFile())
  .map((file) => join(file.parentPath, file.name))
  .map((file) => relative(fileURLToPath(root), file).split(sep).join("/"))
  .sort()) {
  const bytes = read(path);
  const kind = role(path);
  const file = { kind, path, sha256: createHash("sha256").update(bytes).digest("hex") };
  files.push(file);
  if (kind === "support" || kind === "types" || (kind === "asset" && !path.endsWith(".svg")))
    continue;
  if (detailed && path.endsWith(".tsx")) collectComponents(path, bytes.toString());
  const source = bytes.toString().replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, " "));
  const leads = {};
  // Keep the original line numbers, including multiline var() calls.
  const calls = source.replace(/^\s*\/\/[^\n]*/gm, (s) => s.replace(/[^\n]/g, " "));
  let cursor = 0;
  let number = 1;
  for (const match of calls.matchAll(/var\(\s*(--[\w-]+)\s*([,)])/g)) {
    while (cursor < match.index) {
      if (calls[cursor] === "\n") number++;
      cursor++;
    }
    entry(match[1])[match[2] === "," ? "optional" : "reads"].push(`${path}:${number}`);
  }
  for (const [index, line] of source.split("\n").entries()) {
    if (line.trimStart().startsWith("//")) continue;
    if (kind === "tokens") {
      for (const [, name] of line.matchAll(/(--[\w-]+):\s*initial\s*;/g)) reset.add(name);
    }
    const where = `${path}:${index + 1}`;
    for (const [, name] of line.matchAll(/(?:^|[\s{["'])(--[\w-]+)["']?\s*:/g)) {
      entry(name).writes.push(where);
    }
    for (const [, name] of line.matchAll(
      /(?:setProperty\(["']|@property\s+|style\[["'])(--[\w-]+)/g,
    ))
      entry(name).writes.push(where);
    for (const [, name] of line.matchAll(/-\((?:[\w-]+:)?(--[\w-]+)\)/g))
      entry(name).reads.push(where);
    if (kind === "tokens") continue;
    for (const [category, pattern] of [
      ["color", /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(\s*[\d.]/i],
      [
        "palette",
        /\b(?:bg|text|border|from|via|to|fill|stroke|ring)-(?:[a-z]+-\d{2,3}|white|black)\b/,
      ],
      ["time", /\b(?:duration|delay)-\d+\b|\b\d+(?:\.\d+)?(?:ms|s)\b/],
      ["dimension", /\b\d+(?:\.\d+)?(?:px|rem)\b/],
      ["paint", /\b(?:box-shadow|text-shadow|drop-shadow|blur|(?:linear|radial|conic)-gradient)\b/],
    ]) {
      if (!pattern.test(line)) continue;
      leads[category] ??= [];
      leads[category].push(index + 1);
    }
  }
  file.leads = leads;
}

for (const [name, refs] of properties) {
  refs.owner = refs.writes.length
    ? "package"
    : external.has(name)
      ? "tailwind"
      : name.startsWith("--radix-")
        ? "radix"
        : refs.reads.length
          ? "unresolved"
          : "fallback";
  // Extended palettes deliberately clear some roles in a nested legacy theme.
  if (reset.has(name)) refs.requiresFallback = true;
  if (refs.owner !== "unresolved" && !(refs.requiresFallback && refs.reads.length)) continue;
  unresolved.push({ name, reads: refs.reads });
}
const summary = {
  byKind: Object.fromEntries(
    Object.entries(Object.groupBy(files, (f) => f.kind)).map(([key, group]) => [key, group.length]),
  ),
  files: files.length,
  ...(detailed ? { componentCandidates: components.length } : {}),
  names: properties.size,
  unresolved,
  written: [...properties.values()].filter((p) => p.writes.length).length,
};
const report = {
  components,
  files,
  properties: Object.fromEntries([...properties].sort(([a], [b]) => a.localeCompare(b))),
  summary,
};
process.stdout.write(`${JSON.stringify(detailed ? report : summary, null, 2)}\n`);
if (unresolved.length) process.exitCode = 1;
