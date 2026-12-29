import { basename } from "node:path";

import {
  type CompanionIndex,
  companionParts,
  indexCompanions,
  sourceExtension,
} from "./companions.ts";
import { type Rule, rules, type Severity } from "./rules.ts";

export type Violation = {
  file: string;
  rule: Rule;
  message: string;
  severity: Severity;
  suggestion?: string;
  replacement?: string;
  line?: number;
  column?: number;
};

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const hookName = /^use[A-Z][A-Za-z0-9]*$/;
const pascal = /^[A-Z][A-Za-z0-9]*$/;
const support = /(?:^|\/)(?:__mocks__|__fixtures__|__test-utils__|__storybook__)(?:\/|$)/;
const framework =
  /^(?:page|layout|template|loading|error|global-error|not-found|default|route|actions|middleware|proxy|instrumentation|instrumentation-client|sitemap|robots|manifest|icon|apple-icon|opengraph-image|twitter-image)$/;

export function isSupport(file: string): boolean {
  return (
    support.test(file) ||
    /\.(?:test|spec|stories|figma|fixtures|fixture|examples)(?:\.|$)/.test(file)
  );
}

/** Counts the path segments above the source code of a file, or returns -1 for other files. */
export function sourceDepth(file: string, sourceRoots: readonly string[] = []): number {
  const parts = file.split("/");
  const src = parts.indexOf("src");
  if (src >= 0) return src + 1;
  // A listed root without src/ keeps its tool configs at the top, so only its folders are source.
  const root = sourceRoots.find((item) => file.startsWith(`${item}/`));
  const depth = root?.split("/").length ?? 0;
  return root && parts.length > depth + 1 ? depth : -1;
}

export function checkFile(
  file: string,
  files: ReadonlySet<string>,
  component: boolean,
  hook = false,
  sourceRoots: readonly string[] = [],
  companionIndex: CompanionIndex = indexCompanions(files),
): Violation[] {
  const issues: Violation[] = [];
  const add = (rule: Rule, message: string, severity: Severity = rules[rule].severity) =>
    issues.push({ file, message, rule, severity });
  const parts = file.split("/");
  const depth = sourceDepth(file, sourceRoots);
  if (depth < 0 || !sourceExtension.test(file)) return issues;
  // A Next.js app lives in apps/<name>/src/app or, in a single-app repository, in src/app.
  const app = parts[depth] === "app" && (parts[0] === "apps" || depth === 1);
  for (const folder of parts.slice(depth, -1)) {
    // Includes Next.js intercepting folders, such as (.)sign-in and (..)(..)photo.
    const routeSegment =
      app &&
      /^(?:\[.*\]|\(.*\)|(?:\(\.{1,3}\))+[a-z0-9-]+|@.+|_.*|[a-z0-9-]+(?:\.[a-z0-9-]+)+)$/.test(
        folder,
      );
    if (!kebab.test(folder) && !support.test(folder) && !routeSegment) {
      add("directory-naming", `Use kebab-case for folder: ${folder}`);
    }
  }
  const name = basename(file).replace(sourceExtension, "");
  // Outside src/, a .config module is a tool preset. Its name can be a public export path.
  const preset = name.endsWith(".config") && !parts.includes("src");
  if (name.endsWith(".generated") || name === "index" || preset || (app && framework.test(name)))
    return issues;
  if (parts.slice(depth, -1).includes("story-helpers")) {
    add("support-organization", "Consider __storybook__ for shared story-only helpers");
  }
  const companion = companionParts(file);
  const role = companion?.role;
  if (role === "examples" || role === "fixture")
    add("fixture-naming", "Use .fixtures for fixture modules");
  if (companion) {
    const { owner, qualifiers, stem } = companion;
    if (
      !owner ||
      (!kebab.test(owner) && !pascal.test(owner) && !hookName.test(owner)) ||
      qualifiers.some((part) => !kebab.test(part) || /^(?:ts|tsx|js|jsx|mts|cts)$/.test(part))
    ) {
      add("companion-naming", "Use a valid source basename and optional kebab-case qualifiers");
    }
    const owners = companionIndex.owners(file);
    const match =
      owners.length === 1 ? basename(owners[0] ?? "").replace(sourceExtension, "") : undefined;
    // Shared fixtures, domain tests, stories and Code Connect mappings can stand alone.
    if (match && match !== owner && match !== stem) {
      issues.push({
        file,
        message: `Match the source basename: ${match}`,
        rule: "companion-basename",
        severity: rules["companion-basename"].severity,
        suggestion: match + basename(file).slice(owner.length),
      });
    } else if (role === "types" && owners.length === 0) {
      add(
        "companion-colocation",
        `No source matches ${basename(file)}. Use types.ts for domain types`,
      );
    }
  } else if (hook) {
    if (!hookName.test(name))
      add("hook-naming", "Use camelCase with the use prefix for React hooks");
  } else if (
    !component &&
    name.includes(".") &&
    name.split(".").every((part) => kebab.test(part))
  ) {
    const suggestion = basename(file).replace(name, name.replaceAll(".", "-"));
    issues.push({
      file,
      message: `Use a hyphen for module roles: ${suggestion}`,
      rule: "file-naming",
      severity: rules["file-naming"].severity,
      suggestion,
    });
  } else if (component ? !pascal.test(name) : !kebab.test(name)) {
    add(
      "file-naming",
      component ? "Use PascalCase for React components" : "Use kebab-case for modules",
    );
  }
  return issues;
}

/** Keeps the top folders of a source root to the list in repo-cli.json. */
export function checkFolder(
  file: string,
  sourceFolders: Readonly<Record<string, readonly string[]>>,
): Violation[] {
  for (const [root, allowed] of Object.entries(sourceFolders)) {
    if (!file.startsWith(`${root}/`)) continue;
    const [folder, ...rest] = file.slice(root.length + 1).split("/");
    if (!folder || !rest.length || allowed.includes(folder) || support.test(`${folder}/`)) continue;
    return [
      {
        file,
        message: `Folder ${folder} is not allowed. Put this in one of these folders: ${allowed.join(", ")}. See docs/conventions.md`,
        rule: "source-folders",
        severity: rules["source-folders"].severity,
      },
    ];
  }
  return [];
}

export function checkImport(file: string, specifier: string, target?: string): Violation[] {
  if (
    isSupport(file) ||
    !(isSupport(specifier.split(/[?#]/)[0] ?? "") || (target && isSupport(target)))
  )
    return [];
  return [
    {
      file,
      message: `Production module imports test support: ${specifier}`,
      rule: "fixture-imports",
      severity: rules["fixture-imports"].severity,
    },
  ];
}

/** Select the same diagnostics for reporting, exit status and autofix. */
export function selectViolations(
  issues: Violation[],
  severity?: Violation["severity"],
): Violation[] {
  return severity ? issues.filter((issue) => issue.severity === severity) : issues;
}
