export type Severity = "error" | "warning" | "info";

type RuleSpec = {
  severity: Severity;
  group: "naming" | "layout" | "imports" | "analysis";
  fix: "rename" | "specifier" | "manual";
  description: string;
  example: string;
};

export const rules = {
  "companion-basename": {
    description: "Match a companion's basename to its source.",
    example: "Use Button.test.tsx beside Button.tsx.",
    fix: "rename",
    group: "naming",
    severity: "error",
  },
  "companion-colocation": {
    description: "Keep module-specific types beside their source.",
    example: "Use types.ts for types shared by the folder.",
    fix: "manual",
    group: "layout",
    severity: "warning",
  },
  "companion-naming": {
    description: "Use a source basename followed by qualifiers and a companion role.",
    example: "Use Button.keyboard.stories.tsx.",
    fix: "rename",
    group: "naming",
    severity: "error",
  },
  "deep-relative-import": {
    description: "Prefer a shorter, equivalent configured alias within the same source root.",
    example:
      "Use @/lib/search in place of ../../../lib/search when both resolve to the same module.",
    fix: "specifier",
    group: "imports",
    severity: "warning",
  },
  "directory-naming": {
    description: "Use kebab-case for source directories, preserving framework and support names.",
    example: "Use search-results/.",
    fix: "manual",
    group: "naming",
    severity: "error",
  },
  "file-naming": {
    description: "Use PascalCase for components and kebab-case for other modules.",
    example: "Use SearchResults.tsx for a component and search-store.ts for a store.",
    fix: "rename",
    group: "naming",
    severity: "error",
  },
  "fixture-imports": {
    description: "Keep test, story and fixture dependencies out of production modules.",
    example: "Import search.fixtures.ts from search.test.ts.",
    fix: "manual",
    group: "imports",
    severity: "error",
  },
  "fixture-naming": {
    description: "Use the fixtures suffix for fixture modules.",
    example: "Use search.fixtures.ts in place of search.examples.ts.",
    fix: "rename",
    group: "naming",
    severity: "error",
  },
  "hook-naming": {
    description: "Use camelCase with the use prefix for modules that export only hooks.",
    example: "Use useSearch.ts.",
    fix: "rename",
    group: "naming",
    severity: "error",
  },
  "parse-error": {
    description: "Resolve syntax errors before analyzing or editing the module.",
    example: "Close an unbalanced brace before running the checker again.",
    fix: "manual",
    group: "analysis",
    severity: "error",
  },
  "relative-import": {
    description: "Point relative imports at a module that resolves under the project tsconfig.",
    example: "Update ./old-name when the module moves to ./new-name.",
    fix: "manual",
    group: "imports",
    severity: "error",
  },
  "source-folders": {
    description: "Follow the source root's top-level folder list in repo-cli.json.",
    example: "Use a listed folder or update sourceFolders when adding a new owner.",
    fix: "manual",
    group: "layout",
    severity: "error",
  },
  "support-organization": {
    description: "Give shared Storybook support a recognizable home.",
    example: "Use __storybook__/ for shared story helpers.",
    fix: "manual",
    group: "layout",
    severity: "info",
  },
  "wildcard-export": {
    description: "Prefer explicit public exports where practical.",
    example: 'Use export { Search } from "./Search".',
    fix: "manual",
    group: "imports",
    severity: "info",
  },
} as const satisfies Record<string, RuleSpec>;

export type Rule = keyof typeof rules;
export const ruleNames = Object.keys(rules) as Rule[];

export function matchesRule(rule: Rule, filter?: string): boolean {
  if (!filter) return true;
  if (filter === "import-paths")
    return rule === "relative-import" || rule === "deep-relative-import";
  return rule === filter;
}
