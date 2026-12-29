import { realpathSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

import { parse } from "yaml";

import { object } from "../../lookup/markdown.ts";
import { type Block, parseBlocks } from "../../shared/blocks.ts";
import { read } from "../../shared/filesystem/read-file.ts";
import { replaceFile } from "../../shared/filesystem/replace-file.ts";
import { type DesignSettings, readSettings } from "../../shared/settings.ts";
import { renderReference } from "./reference.ts";
import { roleEntries } from "./roles.ts";
import { validateGuide, validateTokens } from "./validate.ts";
import { loadTokens, type ReadToken, type ThemeData } from "./values.ts";

const file = "design.md";
const sections = ["colors", "spacing", "rounded", "typography", "motion"] as const;
type Section = (typeof sections)[number];

function settingsFor(root: string) {
  const settings = readSettings(root);
  const { design } = settings;
  if (!design?.css || !object(design.themes))
    throw new Error("Add design.css and design.themes to repo-cli.json.");
  return { design, settings };
}

/** A theme adds its name as a suffix; the unnamed theme uses the CSS name alone. */
function entries(design: DesignSettings, section: Section, token: ReadToken) {
  if (section === "typography" || section === "motion") return roleEntries(design, section, token);
  const names = design[section] ?? [];
  const value = (theme: ThemeData, label: string, property: string) => {
    const found = token(theme, property);
    if (!found || found.includes("var("))
      throw new Error(`${property} has no value for ${label || "the default theme"}.`);
    return found;
  };
  if (section === "colors")
    return Object.entries(design.themes).flatMap(([theme, data]) =>
      names.map((name) => {
        const key = theme ? `${name}-${theme}` : name;
        return `${key}: "${value(data, theme, `--${name}`)}"`;
      }),
    );
  const base = design.themes[""] ?? Object.values(design.themes)[0] ?? {};
  const prefix = section === "spacing" ? "spacing" : "radius";
  return names.map((name) => {
    // "unit" is the base step, which has no suffix in CSS.
    const property = name === "unit" ? `--${prefix}` : `--${prefix}-${name}`;
    return `${name}: ${value(base, "", property)}`;
  });
}

function block(id: Section, lines: string[]): Block {
  const marker = (edge: string) => `  # mystudio:${file}:${edge} id=${id}`;
  const body = lines.map((line) => `  ${line}`);
  return { id, text: [marker("begin"), ...body, marker("end")].join("\n") };
}

/** Replaces existing blocks and puts a new one directly under its key. */
function fill(header: string, blocks: Block[]) {
  const segments = parseBlocks(header, file, sections, "yaml");
  let output = segments
    .map(({ id, text }) => blocks.find((next) => next.id === id)?.text ?? text)
    .join("");
  for (const { id, text } of blocks) {
    if (segments.some((segment) => segment.id === id)) continue;
    const key = new RegExp(`^${id}:[ \\t]*\\n`, "m");
    output = key.test(output)
      ? output.replace(key, (line) => `${line}${text}\n`)
      : `${output}${id}:\n${text}\n`;
  }
  return output;
}

/** Rejects a header that YAML cannot read, or that refers to a name it does not define. */
function validate(header: string) {
  let data: unknown;
  try {
    data = parse(header);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `The DESIGN.md header is not valid YAML. Remove hand-written entries that a block now provides.\n${reason}`,
    );
  }
  if (!object(data)) throw new Error("The DESIGN.md header must be a YAML map.");
  return validateTokens(data);
}

export async function generateDesign(options: { check?: boolean; dryRun?: boolean; root: string }) {
  const root = realpathSync(options.root);
  const { settings, design } = settingsFor(root);
  const previous = read(root, "DESIGN.md") ?? "";
  const parts = /^(---\n)([\s\S]*?\n)(---\n[\s\S]*)$/.exec(previous);
  if (!parts) throw new Error("DESIGN.md needs a YAML header between two --- lines.");
  const [, start = "", header = "", rest = ""] = parts;
  const token = await loadTokens([design.css].flat().map((file) => resolve(root, file)));
  const blocks = sections.flatMap((section) => {
    const lines = entries(design, section, token);
    if (
      !lines.length &&
      (design.reference || header.includes(`# mystudio:design.md:begin id=${section}`))
    )
      throw new Error(`Missing design.${section} values for the managed guide.`);
    return lines.length ? [block(section, lines)] : [];
  });
  const next = fill(header, blocks);
  const warnings = validate(next);
  const { body, document } = renderReference(root, settings, rest.slice(4));
  const output = `${start}${next}---\n${body}`;
  warnings.push(...validateGuide(body, output, design));
  const documents = [{ file: "DESIGN.md", output, previous }, ...(document ? [document] : [])];
  const changes = documents.filter((item) => item.previous !== item.output);
  if (!options.check && !options.dryRun) {
    for (const item of changes) {
      // replaceFile stages its temporary file alongside the destination.
      replaceFile(join(root, dirname(item.file)), basename(item.file), item.previous, item.output);
    }
  }
  const changed = changes.length > 0;
  const names = (changed ? changes : documents).map((item) => item.file).join(", ");
  return { changed, names, output: documents.map((item) => item.output).join("\n"), warnings };
}
