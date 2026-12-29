import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join } from "node:path";

import { parse } from "@babel/parser";

import type { CatalogData } from "./capture.ts";
import { buildCatalog } from "./catalog-build.ts";
import { digits, unpackCatalog } from "./unpack.ts";

// Use a bounded set of recent offsets for each prefix. The decoder only
// needs string slicing, which works in Figma without a network or Node API.
export function packCatalog(json: string) {
  const recent = new Map<string, number[]>();
  let result = "";
  for (let i = 0; i < json.length; ) {
    let start = 0;
    let size = 0;
    for (const pos of recent.get(json.slice(i, i + 5)) || []) {
      let count = 0;
      const limit = Math.min(68, i - pos, json.length - i);
      while (count < limit && json[pos + count] === json[i + count]) count++;
      if (count > size) {
        size = count;
        start = pos;
      }
    }
    if (size > 5) {
      result +=
        "~" +
        digits[start >> 12] +
        digits[(start >> 6) & 63] +
        digits[start & 63] +
        digits[size - 5];
    } else {
      result += json[i] === "~" ? "~~" : json[i];
      size = 1;
    }
    for (let j = i; j < i + size && j < 64 ** 3; j++) {
      const prefix = json.slice(j, j + 5);
      const offsets = recent.get(prefix) || [];
      offsets.push(j);
      if (offsets.length > 32) offsets.shift();
      recent.set(prefix, offsets);
    }
    i += size;
  }
  return result;
}

function source(filename: string) {
  return readFileSync(join(import.meta.dirname, filename), "utf8");
}

// Team plugin requests have a size limit. Compact token gaps in the generated
// script, keeping line breaks for ASI and preserving every literal as written.
function compactScript(script: string) {
  const { tokens } = parse(script, { plugins: ["typescript"], tokens: true });
  let result = "";
  let previous = 0;
  for (const token of tokens ?? []) {
    if (typeof token.type === "string") continue; // Comments belong to the gap.
    const gap = script.slice(previous, token.start);
    if (gap) result += gap.includes("\n") ? "\n" : " ";
    result += script.slice(token.start, token.end);
    previous = token.end;
  }
  return result;
}

export function pluginSource(catalog: CatalogData) {
  // Figma's team editor accepts one TypeScript file, the local manifest one script.
  // The same modules run in both. No module loader or access to the repository at runtime.
  const modules = [
    "../core/component-mapping.ts",
    "../core/tsx-generate.ts",
    "../core/tsx-capture.ts",
    "runtime.ts",
    "unpack.ts",
  ].map((filename) =>
    source(filename)
      .replace(/^import \{[^}]+\} from "[^"]+\.ts";\s*/gm, "")
      .replace(/^export /gm, ""),
  );
  const manifest = JSON.parse(source("manifest.json"));
  const json = JSON.stringify(catalog);
  const packed = packCatalog(json);
  if (unpackCatalog(packed) !== json) throw new Error("Figma catalog round-trip failed.");
  const catalogLiteral = JSON.stringify(packed);
  const ts = compactScript(
    [
      ...modules,
      "figma.showUI(__html__, { width: 480, height: 536, themeColors: true });",
      "mount(figma, JSON.parse(unpackCatalog(" +
        catalogLiteral +
        ")), " +
        JSON.stringify(manifest.relaunchButtons[0].command) +
        ");",
    ].join("\n"),
  );
  return { js: stripTypeScriptTypes(ts), ts };
}

export function buildPlugin(root: string, dir: string, catalogPath?: string) {
  const catalog = buildCatalog(root);
  const bundle = pluginSource(catalog);
  mkdirSync(dir, { recursive: true });
  for (const name of ["manifest.json", "ui.html"])
    copyFileSync(join(import.meta.dirname, name), join(dir, name));
  writeFileSync(join(dir, "code.js"), bundle.js);
  if (catalogPath) {
    mkdirSync(dirname(catalogPath), { recursive: true });
    writeFileSync(catalogPath, JSON.stringify(catalog));
  }
  return bundle.ts;
}
