import { globSync } from "node:fs";
import { isAbsolute, posix } from "node:path";

import postcss from "postcss";

import { extractLinks, headingAnchors } from "../../checks/links/markdown-links.ts";
import { parseBlocks } from "../../shared/blocks.ts";
import { read } from "../../shared/filesystem/read-file.ts";
import type { readSettings } from "../../shared/settings.ts";
import { renderAnimations } from "./animations.ts";
import { renderAppearance } from "./appearance.ts";
import { renderPresets } from "./presets.ts";
import { renderOptions } from "./theme-options.ts";

type Settings = ReturnType<typeof readSettings>;

function local(path: string) {
  if (
    !path ||
    isAbsolute(path) ||
    path.includes("..") ||
    path.includes("\\") ||
    path !== posix.normalize(path)
  )
    throw new Error(`Expected a project-relative design path: ${path}`);
  return path;
}

function sourceCss(root: string, patterns: string[]) {
  if (!Array.isArray(patterns) || !patterns.length)
    throw new Error("Missing design.reference.css.");
  const files = new Set<string>();
  for (const pattern of patterns) {
    const matches = globSync(local(pattern), { cwd: root }).sort();
    if (!matches.length) throw new Error(`No reference styles match ${pattern}.`);
    for (const file of matches) files.add(local(file));
  }
  const css = postcss.root();
  for (const file of files) {
    const source = read(root, file);
    if (!source || !file.endsWith(".css"))
      throw new Error(`Invalid reference stylesheet: ${file}.`);
    css.append(postcss.parse(source, { from: file }).nodes.slice());
  }
  return css;
}

// Require paired markers in the template. Guessing where to insert a missing table
// could leave a stale copy next to the newly generated one.
function fill(body: string, name: string, blocks: Record<string, string>) {
  const ids = Object.keys(blocks);
  const parts = parseBlocks(body, name, ids);
  for (const id of ids) {
    if (!parts.some((part) => part.id === id)) throw new Error(`Missing ${name} block: ${id}.`);
  }
  return parts
    .map(({ id, text }) =>
      id
        ? `<!-- mystudio:${name}:begin id=${id} -->\n\n${blocks[id]}\n\n<!-- mystudio:${name}:end id=${id} -->`
        : text,
    )
    .join("");
}

function checkLinks(files: Record<string, string>) {
  const anchors = new Map(
    Object.entries(files).map(([file, text]) => [file, headingAnchors(text)]),
  );
  for (const [file, text] of Object.entries(files)) {
    for (const { url } of extractLinks(text)) {
      const [path, fragment] = decodeURIComponent(url).split("#");
      const target = path ? posix.join(posix.dirname(file), path) : file;
      const headings = anchors.get(target);
      if (fragment && headings && !headings.has(fragment))
        throw new Error(`${file} has a broken anchor: ${url}.`);
    }
  }
}

export function renderReference(root: string, settings: Settings, body: string) {
  const reference = settings.design?.reference;
  if (reference === undefined) {
    if (body.includes("<!-- mystudio:design.md:begin id=theme -->"))
      throw new Error("Configure design.reference for the existing theme block.");
    return { body };
  }
  const file = local(reference.file);
  if (!file.endsWith(".md") || file.toLowerCase() === "design.md")
    throw new Error("Use a separate Markdown file for design.reference.file.");
  const previous = read(root, file);
  if (!previous) throw new Error(`Missing theme reference template: ${file}.`);
  const css = sourceCss(root, reference.css);
  const options = renderOptions(root, settings);
  const sections = {
    animations: renderAnimations(css),
    appearance: renderAppearance(css, options.options),
    options,
    presets: renderPresets(css),
  };
  const blocks = Object.fromEntries(
    Object.entries(sections).map(([id, section]) => [id, section.reference]),
  );
  const output = fill(previous, "theme-reference.md", blocks);
  const summary = [options, sections.appearance, sections.presets, sections.animations]
    .map(({ summary }) => `- ${summary}`)
    .join("\n");
  const guide = fill(body, "design.md", { theme: summary });
  checkLinks({ "DESIGN.md": guide, [file]: output });
  return { body: guide, document: { file, output, previous } };
}
