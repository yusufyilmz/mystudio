/**
 * Rewrites CSF `meta.title` from monorepo-relative paths.
 *
 * Workspace source paths under `packages/`, `apps/`, `public-packages/`, and `tools/` become
 * `<Package>/<folders…>/<Leaf>`. `src`, `components`, `stories`, and `__stories__`
 * are omitted. A story basename that repeats its folder (`ChatBubble` beside
 * `chat-bubble`, or `flex.stories` beside `flex`) is omitted, and so are `index` and `examples`.
 * Add or update the top-level title on the exported metadata object.
 * Nested `title` props, including `args.title`, stay as they are.
 */

import fs from "node:fs";
import path from "node:path";

import { parse } from "@babel/parser";
import { glob } from "glob";

import { childOutput } from "../shared/logger/child-output.ts";
import { logInfo } from "../shared/logger/log.ts";
import { settings } from "../shared/settings.ts";

/** Title inside `<Meta title="…" />`. */
const FIRST_META_SELF_CLOSE = /<Meta\b[\s\S]*?\/>/;

const GLOB_IGNORE = [
  "**/node_modules/**",
  "**/dist/**",
  "**/coverage/**",
  "**/.next/**",
  "**/storybook-static/**",
  "**/.turbo/**",
];

const ACRONYMS = new Set([
  "ai",
  "api",
  "cli",
  "css",
  "cta",
  "cv",
  "faq",
  "html",
  "id",
  "otp",
  "pdf",
  "ui",
  "url",
]);

const WORD_LABELS: Record<string, string> = {
  github: "GitHub",
  ios: "iOS",
  linkedin: "LinkedIn",
  youtube: "YouTube",
};

/** Folder names that organize files and are not Storybook groups. */
const SKIPPED_TITLE_PATH_SEGMENTS = new Set(["__stories__", "components", "src", "stories"]);

const WORKSPACE_DIRS = settings.storybook?.workspaceDirs ?? [
  "packages",
  "apps",
  "shared",
  "public-packages",
  "tools",
];
const PACKAGE_ROOTS = settings.storybook?.roots ?? {};
const EXCLUDED_SEGMENTS = settings.storybook?.exclude ?? [];

function walkUpFindStorybookPackage(startDir: string): string | null {
  let dir = path.resolve(startDir);
  for (;;) {
    const hasStorybook = fs.existsSync(path.join(dir, ".storybook"));
    const hasPackageJson = fs.existsSync(path.join(dir, "package.json"));
    if (hasStorybook && hasPackageJson) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function resolveProjectRoot(explicit: string | null): string {
  const start = path.resolve(explicit ?? process.cwd());
  const nested = path.join(start, settings.storybook?.directory ?? ".");
  if (fs.existsSync(path.join(nested, ".storybook"))) return nested;
  return walkUpFindStorybookPackage(start) ?? start;
}

function resolveMonorepoRoot(fromDir: string): string | null {
  let dir = path.resolve(fromDir);
  for (;;) {
    if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function splitWords(segment: string): string[] {
  return segment
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[._-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function labelWord(word: string): string {
  const lower = word.toLowerCase();
  return (
    WORD_LABELS[lower] ??
    (ACRONYMS.has(lower) ? lower.toUpperCase() : lower.charAt(0).toUpperCase() + lower.slice(1))
  );
}

function humanizeSegment(segment: string): string {
  return splitWords(segment).map(labelWord).join(" ");
}

function titleKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function packageRoot(packageDir: string): string {
  return PACKAGE_ROOTS[packageDir] ?? humanizeSegment(packageDir);
}

function packageLocation(dirParts: string[]): { name: string; srcIndex: number } | null {
  const name = dirParts[1];
  if (!WORKSPACE_DIRS.includes(dirParts[0] ?? "") || !name) return null;
  const srcIndex = dirParts.indexOf("src", 2);
  if (srcIndex === -1) return null;
  return { name, srcIndex };
}

function humanizeLeaf(baseName: string): string | null {
  const stem = baseName
    .replace(/\.stories\.(tsx|ts|jsx|js|mjs|mdx)$/i, "")
    .replace(/\.mdx$/i, "")
    .replace(/\.(tsx|ts|jsx|js|mjs)$/i, "");
  if (!stem || stem === baseName) return null;
  const label = humanizeSegment(stem);
  return label || null;
}

const prefixes = Object.entries(settings.storybook?.prefixes ?? {}).sort(
  ([a], [b]) => b.length - a.length,
);
function storyPath(file: string) {
  for (const [prefix, value] of prefixes) {
    if (file.startsWith(prefix)) return value + file.slice(prefix.length);
  }
  return file;
}

/** Derive Storybook `meta.title` from a monorepo-relative story or MDX path. */
export function pathToMetaTitle(relativePath: string): string {
  const normalized = storyPath(relativePath.replaceAll("\\", "/"));
  const dirParts = path.posix.dirname(normalized).split("/").filter(Boolean);
  const located = packageLocation(dirParts);
  const folderParts = located ? dirParts.slice(located.srcIndex + 1) : dirParts;
  const segments = [
    ...(located ? [packageRoot(located.name)] : []),
    ...folderParts
      .filter((part) => !SKIPPED_TITLE_PATH_SEGMENTS.has(part))
      .map((part) => humanizeSegment(part)),
  ];
  const leaf = humanizeLeaf(path.posix.basename(normalized));
  const parent = segments.at(-1);
  const omittedLeaf = leaf === null || titleKey(leaf) === "index" || titleKey(leaf) === "examples";
  if (!omittedLeaf && (!parent || titleKey(leaf) !== titleKey(parent))) {
    segments.push(leaf);
  }
  const title = segments.join("/") || "Overview";
  return settings.storybook?.titles?.[title] ?? title;
}

function relativeTitlePath(absFilePath: string, root: string, monorepoRoot: string | null): string {
  const abs = path.resolve(absFilePath);
  if (monorepoRoot) {
    const repo = path.resolve(monorepoRoot);
    if (abs === repo || abs.startsWith(`${repo}${path.sep}`)) {
      return path.relative(repo, abs).replaceAll("\\", "/");
    }
  }
  return path.relative(root, abs).replaceAll("\\", "/");
}

type Program = ReturnType<typeof parse>["program"];
type MetaValue = Extract<
  Program["body"][number],
  { type: "ExportDefaultDeclaration" }
>["declaration"];

function unwrap(input: MetaValue | undefined): MetaValue | undefined {
  let value = input;
  while (
    value?.type === "TSSatisfiesExpression" ||
    value?.type === "TSAsExpression" ||
    value?.type === "TSTypeAssertion"
  ) {
    value = value.expression;
  }
  return value ?? undefined;
}

function readMeta(content: string, file: string) {
  const { program } = parse(content, {
    plugins: file.endsWith(".ts") ? ["typescript"] : ["typescript", "jsx"],
    sourceFilename: file,
    sourceType: "module",
  });
  const constants = new Map<string, MetaValue>();
  for (const statement of program.body) {
    const declaration =
      statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (declaration?.type !== "VariableDeclaration" || declaration.kind !== "const") continue;
    for (const { id, init } of declaration.declarations) {
      if (id.type === "Identifier" && init) constants.set(id.name, init);
    }
  }
  const exported = program.body.find((statement) => statement.type === "ExportDefaultDeclaration");
  const meta = unwrap(exported ? exported.declaration : constants.get("meta"));
  return {
    constants,
    object: meta?.type === "Identifier" ? unwrap(constants.get(meta.name)) : meta,
  };
}

function insertTitle(
  content: string,
  object: Extract<MetaValue, { type: "ObjectExpression" }>,
  title: string,
) {
  const start = object.start! + 1;
  const after = content.slice(start);
  const newline = after.match(/^[ \t]*(\r?\n)([ \t]*)/);
  const property = `title: ${JSON.stringify(title)}`;
  if (newline) {
    const indent = object.properties.length ? newline[2] : `${newline[2]}  `;
    return `${content.slice(0, start)}${newline[1]}${indent}${property},${after}`;
  }
  return `${content.slice(0, start)} ${property}${object.properties.length ? "," : " "}${after}`;
}

/** Only edit the exported metadata, never args, JSX or unrelated title constants. */
export function rewriteStoryTitle(
  content: string,
  expectedTitle: string,
  file = "story.tsx",
): { next: string; previousTitle: string | null } {
  const unchanged = { next: content, previousTitle: null };
  const { object, constants } = readMeta(content, file);
  if (object?.type !== "ObjectExpression") return unchanged;
  const property = object.properties.find(
    (item) =>
      item.type !== "SpreadElement" &&
      !item.computed &&
      ((item.key.type === "Identifier" && item.key.name === "title") ||
        (item.key.type === "StringLiteral" && item.key.value === "title")),
  );
  if (!property) {
    // A spread or computed key could override an inserted title.
    if (object.properties.some((item) => item.type === "SpreadElement" || item.computed))
      return unchanged;
    return { next: insertTitle(content, object, expectedTitle), previousTitle: null };
  }
  if (property.type !== "ObjectProperty") return unchanged;
  const value = property.value;
  const literal =
    value.type === "Identifier" && value.name === "STORY_TITLE"
      ? unwrap(constants.get(value.name))
      : value;
  if (literal?.type !== "StringLiteral") return unchanged;
  const previousTitle = literal.value;
  if (previousTitle === expectedTitle) return { next: content, previousTitle };
  const quote = content[literal.start!]!;
  const escaped = expectedTitle.replaceAll("\\", "\\\\").replaceAll(quote, `\\${quote}`);
  const next = content.slice(0, literal.start! + 1) + escaped + content.slice(literal.end! - 1);
  return { next, previousTitle };
}

function replaceFirstMetaTitle(
  content: string,
  expectedTitle: string,
): { next: string; previousTitle: string | null } {
  const match = content.match(FIRST_META_SELF_CLOSE);
  if (!match || match.index === undefined) {
    return {
      next: `<Meta title="${expectedTitle}" />\n\n${content.trimStart()}`,
      previousTitle: null,
    };
  }
  const block = match[0];
  const titleMatch = block.match(/\btitle\s*=\s*"([^"]*)"/);
  const previousTitle = titleMatch?.[1] ?? null;
  const newBlock = titleMatch
    ? block.replace(/\btitle\s*=\s*"[^"]*"/, `title="${expectedTitle}"`)
    : block.replace(/<Meta\b/, `<Meta title="${expectedTitle}" `);
  return {
    next: content.slice(0, match.index) + newBlock + content.slice(match.index + block.length),
    previousTitle,
  };
}

interface UpdateResult {
  modified: boolean;
  new: string;
  old: string | null;
  relativePath: string;
}

function isExcludedSegment(fileName: string): boolean {
  return EXCLUDED_SEGMENTS.includes(fileName);
}

function updateMdxFile(
  filePath: string,
  root: string,
  monorepoRoot: string | null,
  dryRun: boolean,
): UpdateResult {
  const relativePath = relativeTitlePath(filePath, root, monorepoRoot);
  const expectedTitle = pathToMetaTitle(relativePath);
  const content = fs.readFileSync(filePath, "utf8");
  const { next, previousTitle } = replaceFirstMetaTitle(content, expectedTitle);
  if (next !== content && !dryRun) fs.writeFileSync(filePath, next, "utf8");
  return { modified: next !== content, new: expectedTitle, old: previousTitle, relativePath };
}

function updateStoryFile(
  filePath: string,
  root: string,
  monorepoRoot: string | null,
  dryRun: boolean,
): UpdateResult {
  const relativePath = relativeTitlePath(filePath, root, monorepoRoot);
  const expectedTitle = pathToMetaTitle(relativePath);
  const content = fs.readFileSync(filePath, "utf8");
  const { next, previousTitle } = rewriteStoryTitle(content, expectedTitle, relativePath);
  if (next !== content && !dryRun) fs.writeFileSync(filePath, next, "utf8");
  return { modified: next !== content, new: expectedTitle, old: previousTitle, relativePath };
}

export type RewriteMdxTitlesOptions = {
  cwd?: string;
  dryRun?: boolean;
  verbose?: boolean;
};

const concise = childOutput.format === "ai";

function logMarked(marker: string, message: string): void {
  logInfo(concise ? message : `${marker} ${message}`);
}

function logUpdate(result: UpdateResult): void {
  logMarked("✅", result.relativePath);
  if (result.old) logInfo(`   Old: ${result.old}`);
  logInfo(`   New: ${result.new}${concise ? "" : "\n"}`);
}

const STORY_GLOB = "**/*.stories.{js,jsx,mjs,ts,tsx}";
const REPO_MDX_GLOBS = [
  ...WORKSPACE_DIRS.map((dir) => (dir === "tools" ? "tools/**/*.stories.mdx" : `${dir}/**/*.mdx`)),
  "docs/**/*.mdx",
  "documentation/**/*.mdx",
];
const REPO_STORY_GLOBS = WORKSPACE_DIRS.map((dir) => `${dir}/${STORY_GLOB}`);

async function globUnique(patterns: string[], cwd: string): Promise<string[]> {
  const matches = await glob(patterns, { absolute: true, cwd, ignore: GLOB_IGNORE, nodir: true });
  return [...new Set(matches)];
}

interface RewriteCounts {
  excluded: number;
  modified: number;
  upToDate: number;
}

function rewriteFiles(
  files: string[],
  verbose: boolean,
  update: (file: string) => UpdateResult,
): RewriteCounts {
  const counts = { excluded: 0, modified: 0, upToDate: 0 };
  for (const file of files) {
    if (isExcludedSegment(path.basename(file))) {
      counts.excluded += 1;
      if (verbose) logInfo(`Excluded segment: ${path.basename(file)}`);
      continue;
    }
    const result = update(file);
    if (!result.modified && result.old === null) {
      counts.excluded += 1;
      logInfo(`Skipped unsupported title: ${result.relativePath}`);
      continue;
    }
    if (!result.modified) {
      counts.upToDate += 1;
      continue;
    }
    counts.modified += 1;
    logUpdate(result);
  }
  return counts;
}

function logRewriteSummary(
  label: string,
  total: number,
  counts: RewriteCounts,
  dryRun: boolean,
): void {
  logMarked(
    "📊",
    `${label}: ${total - counts.excluded} file(s) checked (${counts.excluded} skipped); ${counts.modified} ${dryRun ? "would change" : "updated"}; ${counts.upToDate} already matched.`,
  );
}

export async function runRewriteMdTitles(options: RewriteMdxTitlesOptions = {}): Promise<number> {
  const dryRun = options.dryRun ?? false;
  const verbose = options.verbose ?? false;
  const root = resolveProjectRoot(options.cwd ? path.resolve(options.cwd) : null);
  const monorepoRoot = resolveMonorepoRoot(root);
  const mdxFiles = await globUnique(
    monorepoRoot ? REPO_MDX_GLOBS : ["**/*.mdx"],
    monorepoRoot ?? root,
  );
  const storyFiles = await globUnique(
    monorepoRoot ? REPO_STORY_GLOBS : [STORY_GLOB],
    monorepoRoot ?? root,
  );
  const scope = monorepoRoot ? ` + repo stories (${path.basename(monorepoRoot)})` : "";
  if (!concise)
    logInfo(`🏷️  Rewriting titles from path (Storybook package: ${path.basename(root)})${scope}\n`);

  const mdx = rewriteFiles(mdxFiles, verbose, (file) =>
    updateMdxFile(file, root, monorepoRoot, dryRun),
  );
  const stories = rewriteFiles(storyFiles, verbose, (file) =>
    updateStoryFile(file, root, monorepoRoot, dryRun),
  );
  logRewriteSummary("MDX", mdxFiles.length, mdx, dryRun);
  logRewriteSummary("Stories (CSF)", storyFiles.length, stories, dryRun);
  const modified = mdx.modified + stories.modified;
  if (modified === 0) logMarked("✅", "No files needed changes.");
  else logMarked("✅", `${dryRun ? "Would update" : "Updated"} ${modified} file(s) total.`);
  if (modified > 0 && dryRun) logMarked("💡", "Run without --dry-run to apply.");
  if (!concise) logInfo(`${"=".repeat(60)}\n`);
  return 0;
}
