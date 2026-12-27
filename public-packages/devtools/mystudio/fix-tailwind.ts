import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { parse } from "@babel/parser";
import { __unstable__loadDesignSystem as loadDesignSystem } from "@tailwindcss/node";
import { Command } from "commander";

import { repoRoot } from "../shared/repository/repository.ts";

export async function classConverter() {
  const entry = join(repoRoot, "public-packages/ui/src/styles/foundation.css");
  const theme = await loadDesignSystem(readFileSync(entry, "utf8"), { base: dirname(entry) });
  const cache = new Map<string, string>();
  return (token: string) => {
    const cached = cache.get(token);
    if (cached !== undefined) return cached;
    const [canonical] = theme.canonicalizeCandidates([token], { rem: 16 });
    const result = canonical || token;
    cache.set(token, result);
    return result;
  };
}

type Convert = (token: string) => string;

// Follow only class-bearing expressions. In particular, never rewrite a condition,
// a variant name, a default variant, or the arguments of an unrelated function.
interface Node {
  alternate?: Node;
  arguments?: Node[];
  callee?: Node;
  consequent?: Node;
  elements?: Node[];
  end: number;
  expression?: Node;
  expressions?: Node[];
  key?: Node;
  left?: Node;
  name?: string | Node;
  operator?: string;
  properties?: Node[];
  right?: Node;
  start: number;
  type: string;
  value?: Node;
}

function properties(node?: Node) {
  return node?.properties?.filter((item) => item.type === "ObjectProperty") ?? [];
}

function field(node: Node | undefined, name: string) {
  return properties(node).find((item) => item.key?.name === name)?.value;
}

export function rewriteClasses(source: string, file: string, convert: Convert) {
  const ast = parse(source, {
    plugins: file.endsWith(".ts") ? ["typescript"] : ["typescript", "jsx"],
    sourceType: "unambiguous",
  });
  const edits: { start: number; end: number; text: string }[] = [];
  function classes(node?: Node) {
    if (!node) return;
    switch (node.type) {
      case "JSXExpressionContainer":
      case "TSAsExpression":
      case "TSSatisfiesExpression":
        classes(node.expression);
        break;
      case "ConditionalExpression":
        classes(node.consequent);
        classes(node.alternate);
        break;
      case "LogicalExpression":
        if (node.operator !== "&&") classes(node.left);
        classes(node.right);
        break;
      case "ArrayExpression":
        node.elements?.forEach(classes);
        break;
      case "ObjectExpression":
        for (const prop of properties(node)) classes(prop.key);
        break;
      case "TemplateLiteral":
      case "StringLiteral": {
        if (node.expressions?.length) break;
        const start = node.start + 1;
        const end = node.end - 1;
        const raw = source.slice(start, end);
        if (raw.includes("\\") || raw.includes("&amp;")) break;
        const text = raw.replace(/\S+/g, convert);
        if (text !== raw && !text.includes(source[node.start]!)) edits.push({ end, start, text });
        break;
      }
    }
  }

  function visit(value: unknown) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(visit);
    const node = value as Node;
    if (
      node.type === "JSXAttribute" &&
      typeof node.name === "object" &&
      /^(class|className|\w+ClassName)$/.test(String(node.name.name))
    ) {
      classes(node.value);
    }
    if (node.type === "CallExpression" && node.callee?.type === "Identifier") {
      const args = node.arguments ?? [];
      if (["cn", "clsx", "twMerge"].includes(String(node.callee.name))) args.forEach(classes);
      if (node.callee.name === "cva") {
        classes(args[0]);
        for (const group of properties(field(args[1], "variants"))) {
          for (const option of properties(group.value)) classes(option.value);
        }
        for (const option of field(args[1], "compoundVariants")?.elements ?? []) {
          classes(field(option, "class"));
          classes(field(option, "className"));
        }
      }
    }
    for (const [key, child] of Object.entries(node)) {
      if (key !== "loc" && key !== "extra") visit(child);
    }
  }
  visit(ast.program);
  let output = source;
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start)) {
    output = output.slice(0, start) + text + output.slice(end);
  }
  return output;
}

export async function fixTailwind(
  root: string,
  paths: string[],
  dryRun = false,
  converter?: Convert,
) {
  const files = execFileSync(
    "git",
    [
      "--literal-pathspecs",
      "ls-files",
      "-z",
      "--cached",
      "--deduplicate",
      "--others",
      "--exclude-standard",
      "--",
      ...paths,
    ],
    { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  )
    .split("\0")
    .filter(
      (file) =>
        /^(apps|packages|public-packages)\/[^/]+\/src\/.*\.[jt]sx?$/.test(file) &&
        !/\.(test|spec|figma|d)\.[jt]sx?$/.test(file),
    );
  if (!files.length)
    throw new Error("No matching JS/TS source files under workspace src directories.");
  const convert = converter ?? (await classConverter());
  const changes: { file: string; path: string; source: string; output: string }[] = [];
  for (const file of files) {
    const path = join(root, file);
    if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) continue;
    const source = readFileSync(path, "utf8");
    if (!/class(Name)?\s*=|ClassName\s*=|\b(cn|clsx|twMerge|cva)\s*\(/.test(source)) continue;
    try {
      const output = rewriteClasses(source, file, convert);
      if (source !== output) changes.push({ file, output, path, source });
    } catch (error) {
      throw new Error(`${file}: ${error}`);
    }
  }
  for (const { file, path, source, output } of changes) {
    if (!dryRun) {
      if (readFileSync(path, "utf8") !== source) throw new Error(`${file} changed during scan`);
      writeFileSync(path, output);
    }
    console.log(file);
  }
  console.log(
    `${dryRun ? "Would update" : "Updated"} ${changes.length} file${changes.length === 1 ? "" : "s"}.`,
  );
}

if (import.meta.main) {
  await new Command("fix:tailwind")
    .description("Canonicalize static Tailwind classes in workspace source files")
    .argument("[paths...]", "Files or directories relative to the repository root")
    .option("--dry-run", "List affected files without writing")
    .action((paths: string[], options: { dryRun?: boolean }) =>
      fixTailwind(repoRoot, paths, options.dryRun),
    )
    .parseAsync();
}
