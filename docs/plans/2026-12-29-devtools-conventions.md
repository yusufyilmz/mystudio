# Devtools conventions checker implementation plan

**Goal** — Make `devtools check conventions` fast enough for daily use and safe enough to trust with renames. Allow projects and individual packages to set rule levels and ignore specific files or folders per rule in `repo-cli.json`. A preview should describe exactly what the next fix would change on the same files.

**Status** — Implemented. Source and built CLI probes, package typecheck, build and all 885 CLI tests passed. Repository verification stopped on the three naming findings below.

**Recommendation** — Fix reference handling, staging and preview accuracy first. Then give each of the 14 existing rules a stable definition, an explanation and a tested fix policy. Keep Babel, oxc-resolver, Commander and Vitest. The project already owns the parsing and resolution tools it needs.

**Scope** — The Devtools conventions command, its internal checker, project and package settings, Git selection, fix planner, reporting, tests, docs and release metadata. No mass rename in MyStudio, hook installation, automatic staging, new npm dependency, external plugin loader, background daemon or persistent cache. Leave folder moves to the separate kebab-folders command. Keep dependency-cruiser, Biome and Turbo responsible for their own checks.

**Related work** — The separate `2026-12-29-devtools-cli-output.md` plan owns global output options. The current tree already routes this command through `writeCommandReport`. Keep it integrated as the shared implementation evolves. This plan owns the conventions data, wording and fix behavior. Neither plan supersedes the other.

**Starting point** — Original review on `main` at `dfa83dcf4d4d`, configuration update at `6dcc0b759e6b`, ignore-pattern revision at `64dc74aa492f` on 2026-12-29. The updated snapshot includes local documentation and CLI edits. Fingerprints below describe working files, including uncommitted changes. The test target is `@mystudio/devtools` on Node 26+.

## Run in Codex

Open `/Users/yusufyilmaz/code/freelance/projects/mystudio` as the writable project. Attach this file or give Codex its absolute path and paste this instruction.

> Implement the Devtools conventions plan end to end in the current checkout. If this file is external, first copy it to docs/plans/2026-12-29-devtools-conventions.md. Use the revision containing P1.4 and twelve probes. If an older copy is present, reconcile it without losing evidence or changing staged files. Follow AGENTS.md and the checklist. Run the twelve probes, add permanent Vitest coverage, implement each phase, verify it and record evidence. Reconcile any concurrent CLI output changes. Preserve unrelated edits. Run all apply tests in disposable projects only. Do not create a worktree, stage, commit, push or publish. Finish with results, examples and any blockers.

From the repository root, run the following before editing.

```sh
PLAN=docs/plans/2026-12-29-devtools-conventions.md
pwd
git rev-parse --show-toplevel
git status --short --branch
grep -E '^[0-9a-f]{40}  ' "$PLAN" | shasum -c --quiet
node --version
pnpm --version
```

Re-read files reported as changed, especially the CLI output layer. Update the findings and fingerprints when the implementation changes them. For each completed task use `node .agents/skills/create-plan/scripts/mark-task.mjs "$PLAN" --id P1.1 --evidence "observed result"`, replacing the ID and evidence. Keep unverified tasks open.

## Codebase findings

### Measured problems

| Priority | Reproduction in a temporary project | Current result | Required result |
| --- | --- | --- | --- |
| 1 | Import `"./ReadMe"` and assign the same string to a label | Both strings changed and the command exited 0 | Edit only the proven module reference |
| 1 | Rename `ReadMe.ts` and `read_me.ts` | Preview promised two moves to `read-me.ts`. Apply moved one file and skipped the other | Report a collision for both. Write neither |
| 1 | Supply an invalid staged snapshot with a clean working tree, then swap them | Public CLI returned 0 then 1 | Validate the staged files, returning 1 then 0 |
| 2 | Rename a hook with a matching test | Import updated, test basename stayed stale, exit 1 | Move the owner and companion together. Second run does nothing |
| 2 | Delete a target referenced by an unchanged re-export | `--changed` returned 0. Full scan reported the broken import | Include that affected reference |
| 2 | Use `import("./data.fixtures")` and `require("./data.fixtures")` in production | Zero findings | Two `fixture-imports` findings at distinct positions |

### Files read

Paths in this table and the steps are relative to `public-packages/devtools/` unless marked as repository root.

| File and lines | What the executor needs | Tasks |
| --- | --- | --- |
| `checks/check-conventions.ts` 27–104, 105–213, 214–271 | One entry parses ASTs, lists Git paths, selects findings, writes edits, rescans and prints. Apply scans three times. Preview computes edits before renames. | P1.1–P4.1 |
| `checks/conventions/check.ts` 3–59, 66–207 | Rule IDs, extension and framework exceptions, source roots, sibling matching and selection. Similar companion lookup walks the entire set. | P1.2, P2.1, P4.1 |
| `checks/conventions/fix.ts` 11–57, 59–113, 115–200 | A message substring selects PascalCase. The AST walk considers arbitrary string literals. A map overwrites competing suggestions for the same file. Each rename scans the repository and has its own recovery block. | P1.1, P2.1, P2.2 |
| `checks/conventions/import-paths.ts` 7–70 | Uses oxc-resolver with tsconfig discovery and extension aliases. Deep path suggestions require three parent segments, a shorter equivalent target, and explicit package alias opt-in. | P1.1, P2.1 |
| `checks/conventions/module-kind.ts` 11–78 | Hook-only runtime exports differ from stores. Component detection recursively accepts uppercase local functions anywhere in a TSX file. | P4.1 |
| `checks/conventions/real-case.ts` 8–27, `shared/filesystem/source-files.ts` 17–45 | Case lookup lists every ancestor on each call. Git and unpacked projects have separate discovery paths. | P1.2, P3.1 |
| `shared/repository/project.ts` 7–25, `shared/settings.ts` 66–96 | Project path guard and root-specific settings. Keep the guard around reads and writes, including direct import edits. | P1.2, P2.2 |
| `shared/settings.ts` 33–96, `shared/repository/repository.ts` 35–80 | `readSettings(root)` parses JSON without validating rule values. `workspacePackageDirs(root)` supports pnpm patterns and package.json workspaces, exclusions and manifest path checks. | P1.3, P3.1 |
| `checks/check-staged.ts` 60–69, 84–121, `repository/pr/staged.ts` 16–42, `cli/register.ts` 33–85 and `standaloneChecks` | Dispatcher uses the first matching registered route. The staged fallback can honor a snapshot, but the standalone conventions route wins. | P3.1 |
| Root `package.json` 29–31, 61, `turbo.json` 92–100, 203–205, `repo-cli.json` 201–298 | Full, branch, errors-only and staged scripts. Seven configured roots, including Devtools without a src directory. | P1.2, P3.1 |
| `cli/index.ts`, `shared/cli/commands.ts`, `shared/cli/output*.ts`, `shared/logger/child-output.ts`, `shared/logger/presentation.ts` | `shared/cli/output.ts:25` registers conventions as native. `shared/logger/command-report.ts:13` consumes child settings and returns whether it handled output. | P4.2 |

### Contracts and excerpts

- `check.ts:3` defines 14 IDs. Keep `companion-basename`, `companion-colocation`, `companion-naming`, `deep-relative-import`, `directory-naming`, `file-naming`, `fixture-imports`, `fixture-naming`, `hook-naming`, `parse-error`, `relative-import`, `source-folders`, `support-organization` and `wildcard-export`. The `import-paths` alias selects the two relative import rules.
- `check.ts:22` defines `Violation` with `file`, `rule`, `message`, `severity` and optional `suggestion`. Existing import suggestions can also carry `replacement`. Preserve the legacy array contract. Keep internal edit ranges separate.
- `check-staged.ts:13` imports `sourceDepth` from `check.ts`. Retain that import or update both ends together. `fixConventions(root, issues, files, dryRun): number` is internal. Its current production caller is the CLI.
- `checks/check-conventions.ts:94` reads `pr.base` from the chosen root. The helpers in `repository/pr/affected.ts` use the process repository root. Do not silently substitute the latter when passed `--root`.

### Patterns to follow

Use temporary Git projects and cleared `GIT_*` environment variables as in `checks/check-conventions.test.ts:51–118`. Use the real public binary as well as direct leaf tests. Copy the resolver fixture style from `checks/conventions/import-paths.test.ts:13–39`. Test casing by enumerating the directory as in `fix.test.ts`. Add cleanup for every fixture, including failing tests.

### Callers and side effects

A search for `conventions/`, `fixConventions`, `check:conventions` and `STAGED_CHECK_ROOT` found the CLI, staged handler, root tasks and a UI package wrapper. The standalone command runs from both `cli/index.ts` and `dist/cli/index.js`. `tsdown.config.ts` emits separate files and excludes tests. Avoid new flat `checks/check-*.ts` support files because the router would expose them as commands.

### Rules that apply

Root `AGENTS.md`, `docs/architecture.md` and `docs/conventions.md` govern placement, package boundaries and checks. Preserve current Next.js route exceptions, generated modules, qualifying companion suffixes, support directories and tool presets. Explicit public exports are preferred where useful. The import guide explicitly permits direct imports and a missing index. Keep wildcard exports informational. Never generate barrels, rewrite public package boundaries or rename directories during this work.

### Commands already run

| Baseline | Observed on this checkout |
| --- | --- |
| In a scratch copy of Devtools, `node node_modules/vitest/vitest.mjs run checks/check-conventions.test.ts checks/conventions` | 54 passed in 6 files. Repeated after the shared logger integration with the same result. |
| From root, `node public-packages/devtools/checks/check-conventions.ts --json` | 6.31 s, exit 0. All 48 findings were `wildcard-export` info. |
| Same command with `--changed` | 5.06 s, exit 0, empty array. A separate instrumented run counted 58,211 repository directory reads across 933 paths. The conventions folder alone still triggered 27,347 reads. |
| Embedded smoke suite against the source CLI | The six original probes, three severity probes and three ignore probes failed as expected before implementation. Fixes ran only in temporary fixtures. |
| `workspacePackageDirs(process.cwd())` and manifest lookup from root | Confirmed 13 workspaces, including `@mystudio/ui`, `@mystudio/devtools` and `devstudio`. The root settings currently have no `conventions` key. |

These timings are single local observations. Compare medians on the same checkout and machine before drawing performance conclusions.

### Ruled out and unknown

A global string replacement cannot distinguish imports from routes or labels. A full rewrite into lint plugins would split the Git and multi-file rename logic across tools. Keep this checker focused on repository-wide conventions. **Unknown** — the final shared logger API and performance on CI. Inspect current source and measure both paths. No remote provider is needed.

A Node 26.13.1 check confirmed that `path.posix.matchesGlob` treats `[id]` as a character class and skips hidden folders in `src/generated/**`. P1.4 specifies literal route segments and consistent hidden-folder behavior.

The checksums used for the freshness check appear after the regression probes.

## Design

### One scan and one fix plan

1. **Select** the root, validate conventions settings, and determine the Git comparison and report scope. Index paths once, preserving disk case. Load file text and parse only when a selected rule needs it.
2. **Analyze** into file facts, typed references and findings. Keep a single set of facts per file version. Resolve each rule’s effective level and per-file exclusions before selecting findings. Rules never write files or print.
3. **Plan** the final filenames and dependent changes together. Derive proposed edits from facts and rule IDs. Validate the complete candidate set before touching disk.
4. **Preview or apply** the same validated plan. Preview has no writes. Apply verifies inputs again, writes only approved operations, and rescans the affected paths.
5. **Report** the selected findings and fix outcomes. Share one severity filter between output, fix eligibility and exit status.

Keep these internal interfaces under `checks/conventions/`. Use the existing `Rule`, `Violation` and `ModuleKind` types. Extend in place where a module already owns the behavior.

```ts
type RuleSpec = {
  severity: Violation["severity"];
  group: "naming" | "layout" | "imports" | "analysis";
  fix: "rename" | "specifier" | "manual";
  description: string;
  example: string;
};
type Reference = {
  file: string;
  kind: "import" | "export" | "dynamic-import" | "require" | "type-import";
  specifier: string;
  start: number;
  end: number;
  line: number;
  column: number;
  target?: string;
};
type Finding = Violation & {
  line?: number;
  column?: number;
  replacement?: string;
  fix?: { kind: "rename"; name: string } | { kind: "specifier"; ref: Reference; value: string };
};
type FixPlan = {
  moves: { from: string; to: string }[];
  edits: { file: string; start: number; end: number; before: string; after: string }[];
  blocked: { file: string; rule: Rule; reason: string }[];
};
```

Use one-based diagnostic positions and zero-based, end-exclusive source offsets. Edits refer to original paths. Resolve destinations through the move map. Keep original bytes and mode in private apply state. Do not serialize file contents, absolute paths or ASTs. The optional configuration below preserves the current defaults.

### Configure rules in repo-cli.json

Add an optional top-level `conventions` object to the existing repository settings. One rule map sets project defaults. A second map uses exact workspace names from each package’s `package.json`, including apps. The same file governs local commands, the staged snapshot and CI.

```json
{
  "conventions": {
    "rules": {
      "file-naming": "error",
      "deep-relative-import": "warning",
      "wildcard-export": "off"
    },
    "ignore": {
      "file-naming": ["**/generated/**", "tools/Legacy_Helper.ts"],
      "wildcard-export": ["**/generated/index.ts"]
    },
    "packages": {
      "@mystudio/ui": {
        "ignore": {
          "file-naming": ["src/legacy/", "src/icons/Legacy_Icon.tsx"],
          "deep-relative-import": ["src/**/*.stories.tsx"]
        },
        "rules": {
          "wildcard-export": "warning",
          "deep-relative-import": "error"
        }
      },
      "@mystudio/devtools": {
        "rules": {
          "deep-relative-import": "off"
        }
      },
      "devstudio": {
        "rules": {
          "wildcard-export": "info"
        }
      }
    }
  }
}
```

This is a documentation example. Leave MyStudio’s active settings unchanged. A repository with no `conventions` object must behave like the existing checker.

**Resolution** — Start with the rule’s built-in severity, apply the project value, then the owning package value. Merge by rule ID. Omission inherits. Set `off` to disable a rule or any severity to enable it, including a rule disabled at the project level. Remove an override to inherit again. Avoid a separate enabled flag that could contradict the severity.

| Setting | Visible in findings | Exit behavior when selected | May initiate an automatic fix |
| --- | --- | --- | --- |
| `off` | No | Never fails | No |
| `info` | Yes | Never fails | No |
| `warning` | Yes | Fails with `--strict` | Only if the registry permits a safe fix |
| `error` | Yes | Fails by default | Only if the registry permits a safe fix |

For non-ignored files in the example above, a wildcard export in UI is a warning, in DevStudio it is informational, and elsewhere it is disabled. Promoting `deep-relative-import` does not enable package aliases. The existing resolver and opt-in requirements still apply.

**Ownership** — When package overrides exist, discover workspace directories once with `workspacePackageDirs(root)`. Resolve each source file to the deepest containing workspace using directory boundaries. Compare the manifest name exactly, so `@mystudio/ui` never matches `@mystudio/ui-kit`. A nested workspace without an override inherits the project default. Root files and standalone projects use the project map. For import diagnostics use the importing file’s package. For naming and folder checks use the affected file’s package. Package selectors must be exact names. File and folder patterns belong exclusively in `ignore`. Keep settings in the selected root’s `repo-cli.json`.

**Validation** — Validate the entire conventions object before scanning or writing. Accept only the four string levels, the existing 14 rule IDs, and declared object keys. Accept pattern arrays only as `ignore` values for individual rules. Reject misspellings, null values, CLI-only aliases such as `import-paths`, and unknown or ambiguous package names. Report the exact failing key and allowed values to stderr, exit 1 and make no writes. Ignore unrelated existing top-level settings. Use own-key lookups or maps. Invalid configuration, unsafe paths and failed writes are operational failures independent of rule severity. A disabled `parse-error` hides the diagnostic but never authorizes editing an unparsed file or an unsafe dependent group.

**Filters and fixes** — Resolve the effective level before applying `--rule`, severity filters, counts, exit status, rendering or automatic fixes. A CLI filter only narrows results. It cannot turn a rule back on. Check reference facts needed for safe edits even if the corresponding lint rule is off. A required import repair remains part of its initiating rename and must pass the ignore checks below. Disabled or informational rules must never initiate unrelated edits. Present every dependent change in preview. An explicit configuration change invalidates any pending fix plan.

**Inspection** — With `--list-rules` or `--explain <id>`, show the built-in level, effective level and source (`builtin`, `project` or the exact package name). Without `--path`, display the project policy and list any package overrides separately. With a package path, resolve that package without scanning its source. For example, `pnpm exec devtools check conventions --explain wildcard-export --path public-packages/ui` should show the project’s `off` and UI’s effective `warning`. In detailed reports include the owner and winning setting. Preserve the existing plain JSON array shape.

### Ignore specific files or folders per rule

Use the optional `ignore` map alongside `rules` at either scope. Each key is a real rule ID and each value is an array of path patterns. A package can declare only ignores and inherit every severity.

| Setting | Match base | Example |
| --- | --- | --- |
| `conventions.ignore` | Selected repository root | `**/generated/**` applies anywhere in the project |
| `conventions.packages["@mystudio/ui"].ignore` | The UI workspace directory | `src/legacy/` applies only inside UI |
| An exact file in either map | The relevant root | `src/icons/Legacy_Icon.tsx` skips that single file |

**Combining settings** — For a given file and rule, use the union of the project patterns and the owning package’s patterns. Omission or an empty array contributes no new exclusions. A package severity override cannot cancel a matching project exclusion. A match suppresses that one rule on the file, including its counts, exit status, previews and primary fixes. Other rules still run. Keep the resolved severity and matching pattern origins separate for inspection. No negated patterns or reset syntax in this version.

**Path syntax** — Compare normalized, case-sensitive, forward-slash paths relative to their own base. Anchor the whole path. An exact filename is literal. A trailing slash means the folder and all descendants, equivalent to appending `**`. A single `*` matches within a path segment. A standalone `**` segment spans zero or more segments. Use `**/*.generated.ts` at any depth. Treat brackets and parentheses literally so Next.js paths such as `src/app/(studio)/[id]/page.tsx` match exactly. Match hidden segments consistently. Never expand globs by enumerating the disk.

**Invalid input** — Reject unknown IDs, CLI aliases, non-array values, empty or non-string entries, absolute or drive-prefixed paths, backslashes, traversal, empty interior segments, leading negation and malformed globstars. Error messages must name the exact entry, for example `conventions.packages["@mystudio/ui"].ignore.file-naming[1]`. Validate all settings before any write, even if a rule is disabled. A valid pattern with zero matches is allowed.

**Fix safety** — Keep ignored paths in the source and reference indexes. Check import rules against the importer, regardless of the target’s exclusions. A match never authorizes skipping a dependency check. If a necessary companion move or reference repair would modify a file ignored for the initiating rule, block that rename group and identify the conflicting pattern. Suppression of an unrelated rule does not block the repair. Re-evaluate the final paths after changes. Never partially apply a rename or leave a stale importer.

**Inspection** — For a single file, `--explain <id> --path <file>` shows the level, whether it is ignored and every matching pattern with its scope and base. For a directory, list applicable patterns without implying that all descendants are ignored. Try this command in a fixture with the settings above.

```sh
pnpm exec devtools check conventions --explain file-naming --path public-packages/ui/src/legacy/Old_Name.ts
```

The example identifies `@mystudio/ui`, the inherited `error` level and the matching package pattern `src/legacy/`. Include this information in inspection JSON. Ordinary JSON and AI reports contain only selected findings.

### Command contract

| Command or flag | Expected behavior |
| --- | --- |
| `devtools check conventions` | Read-only by default. Stable order by path, position and rule. Use one finding per distinct occurrence. |
| `--rule <id>`, `--errors`, `--warnings`, `--info` | Keep existing aliases, validation, selection and `--strict`. Exit 1 for selected errors, strict warnings, invalid arguments or incomplete execution. Otherwise exit 0. Info never triggers a fix. |
| `--path`, `--changed`, `--changed --all` | Limit primary findings. Include only directly impacted reference or companion checks when a deletion or rename would otherwise be missed. Respect an explicit path as a reporting boundary. |
| `--fix --dry-run` or existing bare `--dry-run` | Preview exact moves, edited paths, counts and blocked reasons. Report pre-fix findings and status. Never write files. |
| `--fix` | Apply validated groups. Report remaining selected findings and status. Dependency repairs may touch proven importers and companions outside the primary selection. List them separately. No unrelated cleanup. |
| `--json` | Preserve the legacy array on stdout, including in preview and fix mode. Keep progress on stderr. Global `--format json` should return the same data. |
| New `--list-rules` and `--explain <id>` | Print IDs, group, effective level, setting source, ignore patterns, auto-fix support, rationale and examples without scanning source files. Reject unknown IDs, conflicting discovery options or write flags. |
| New `--report` | Opt into a full report. With JSON, return `{schemaVersion:1, scope, totals, findings, fixes}`. Include planned or applied paths, per-file edit counts and blocked reasons. Never include full source text. Default JSON stays an array. |

## Steps

For each phase, add the named tests first, run the focused command, confirm the new assertion fails for the expected reason, implement the smallest change and rerun. Keep the existing suite green. The IDs below match the checklist.

```sh
pnpm --filter @mystudio/devtools exec vitest run checks/check-conventions.test.ts checks/conventions
```

### P1.1 — Restrict references before changing the fixer

**Files** — `checks/check-conventions.ts`, `checks/conventions/{fix,import-paths}.ts`, new `references.ts` and `references.test.ts` in the same folder.

1. Port probes 1 and 5. Add static imports, side effects, type imports, re-exports, both Babel representations of dynamic imports, unshadowed CommonJS require, named exports, and unrelated identical strings. Verify comments, URLs, CSS assets and query suffixes stay unchanged.
2. Replace both independent AST walkers with `collectReferences(program, file): Reference[]`. Record only actual module specifier positions. Distinguish a shadowed `require` and dynamic expressions. Record unresolved ambiguity for the rename planner. Do not infer a target from a basename alone.
3. Reuse oxc-resolver for checking and rewriting. Without a usable tsconfig, allow a unique demonstrable local relative match for rename repair. Remain silent on ordinary unresolved paths in unconfigured projects. Preserve quote style, extensions, line endings and comments. Keep specifier shortening limited to the currently supported static imports and re-exports.
4. Feed the same references to `fixture-imports`. Check the specifier and resolved project target for support modules. Respect existing support-file exceptions. A literal dynamic import is a dependency even if a production file has no static imports.

**Accept when** — Probes 1 and 5 pass. A filename fix never edits an ordinary string. Only verified references are eligible.

### P1.2 — Separate selection, analysis and rule definitions

**Files** — `checks/check-conventions.ts`, `checks/conventions/{check,real-case,module-kind}.ts`, new `rules.ts`, `scan.ts`, `scope.ts` and their tests.

1. Add parity tests for all 14 rule IDs, recorded severities, `import-paths`, legacy JSON fields, selection, root-level apps and roots without `src`. Verify a rule-only run skips unnecessary parser and resolver work.
2. Define `rules satisfies Record<Rule, RuleSpec>` with one authoritative ID list. Derive Commander choices, descriptions and eligibility from it. Keep domain checks together by responsibility. Preserve the staged handler's `sourceDepth` contract.
3. Build a scan-local directory cache and a sibling index by directory and normalized stem. Favor an exact owner. Multiple plausible owners mean manual review. Dedupe case aliases, skip deleted paths for reads, and keep both Git spellings for impact checks. Never follow project symlinks. Reject escaping scopes.
4. Implement `scanConventions(options): ScanResult` returning findings, selected files and reusable facts. Use Git path lists or the unpacked fallback once per distinct scope. Avoid walking every tracked path for a narrow read-only check. Expand to repository-wide reference discovery only if needed. Keep the CLI responsible for options, invocation, display and exit code.

**Accept when** — No unexplained parity changes. A test spy sees one enumeration per directory per scan and one parse per selected file version. A narrow scan does not enumerate unrelated package directories merely to normalize case.

### P1.3 — Resolve project and package rules before selection

**Files** — `shared/settings.ts`, `shared/repository/repository.ts` (reuse its discovery helper), `checks/conventions/{rules,scan,scope}.ts`, new `checks/conventions/config.ts` and `config.test.ts`, plus `checks/check-conventions.test.ts`. Root `repo-cli.json` is the input, with no migration required.

1. Port probes 7–9 to Vitest. Add a table covering all four levels, overrides in both directions, omitted settings, existing `sourceFolders`, scoped and unscoped names, nested workspaces, similar names, files outside packages, explicit roots and a project without Git. Verify a misspelled rule, unknown package, duplicate name, invalid level and malformed object all stop `--fix` before writes.
2. Add `conventions?: ConventionsConfig` to `RepositorySettings` via a type-only dependency. Keep the 14 IDs tied to the registry. Define the following data contract and a pure, per-file resolver. Avoid loading the checker or Babel when other commands import settings.

```ts
type RuleLevel = "off" | Violation["severity"];
type RuleMap = Partial<Record<Rule, RuleLevel>>;
type IgnoreMap = Partial<Record<Rule, string[]>>;
type ConventionScope = { rules?: RuleMap; ignore?: IgnoreMap };
type ConventionsConfig = ConventionScope & {
  packages?: Record<string, ConventionScope>;
};
type IgnoreMatch = {
  scope: "project" | "package";
  base: string;
  pattern: string;
  packageName?: string;
};
type EffectiveRule = {
  level: RuleLevel;
  ignoredBy: IgnoreMatch[];
  source: "builtin" | "project" | "package";
  packageName?: string;
};
type ResolveRule = (file: string, rule: Rule) => EffectiveRule;
```

1. Implement `resolveConventionRules(root, settings): ResolveRule`. Read settings from the selected root, validate once and cache each workspace’s effective map for this invocation. Skip manifest discovery when no package overrides exist unless inspection requires ownership. Resolve inherited levels from the registry. Use the resulting severity everywhere, including staged errors-only checks and post-fix verification.
2. Test that explicit `--rule` cannot resurrect a disabled rule and promoted manual findings stay manual. Verify a warning counts under `--warnings --strict` while an informational finding never fails or fixes. Use a staged config that differs from the working copy. A change to `repo-cli.json`, workspace definitions or relevant manifest names must invalidate affected scopes even when no source changed.
3. Run the focused suite and `pnpm --filter @mystudio/devtools typecheck`. Compare a fixture without configuration against one with empty maps. Confirm identical findings, proposed fixes and status. Recheck the no-config repository baseline.

**Accept when** — Probes 7–9 pass. Two packages can apply different levels to the same rule in one scan. Discovery, output, filtering, preview, fixing and CI agree. Invalid settings cause no writes.

### P1.4 — Apply ignore patterns independently for each rule

**Files** — `checks/conventions/{config,scan,scope}.ts`, new `checks/conventions/ignore.ts` and `ignore.test.ts`, plus `checks/check-conventions.test.ts`. Use the shared configuration types from P1.3.

1. Port probes 10–12 to Vitest. Test exact files, folder boundaries, nested globstars, root-level matches, hidden segments, literal Next.js route syntax, package-only settings, a nested workspace and a similarly named sibling. Cover both scopes matching together, an empty array, invalid patterns, disabled rules and a package override that re-enables a globally disabled rule while a global exclusion still applies.
2. Validate and compile per-rule patterns once per invocation. Implement `matchIgnores(file, rule, owner): IgnoreMatch[]` using the selected root and deepest owning workspace. Use segment matching with memoized globstar positions, escaping literal characters. The existing `node:path` glob helper interprets brackets as character classes and can skip hidden segments. Pin these differences in tests. Avoid new dependencies and extra filesystem walks.
3. Populate `EffectiveRule.ignoredBy` independently of `level`. Resolve per file before severity selection and plan generation. Keep two files in the same workspace independently eligible. Test that an ignored naming issue cannot hide another issue on the same file. Assert text, JSON, AI, `--strict`, `--changed`, explicit `--rule` and staged output agree.
4. Verify a staged ignore change takes effect even when the working tree has different settings. Test the blocked dependent rename from the safety contract, checking that preview and apply agree and leave the group untouched. Confirm `--explain` identifies both project and package matches.
5. Run the focused suite, the twelve probes and the package typecheck. Confirm absent or empty ignore maps preserve the previous results.

**Accept when** — Probes 10–12 pass. A package exclusion never suppresses a sibling’s finding. No ignored finding initiates a fix. Invalid patterns produce actionable diagnostics before any mutation.

### P2.1 — Prepare an accurate multi-file preview

**Files** — `checks/conventions/{fix,check,import-paths}.ts`, new `plan-fixes.ts` and `plan-fixes.test.ts`, `checks/check-conventions.test.ts`.

1. Port the collision and hook tests. Cover `chat.store.ts` with `chat.store.test.ts`, a qualified story, a case-only rename, `.examples` to `.fixtures`, repeated source imports and simultaneous basename and suffix corrections.
2. Implement `planFixes(scan, selected): FixPlan`. Allow only selected, non-ignored warning or error findings with a supported fix to initiate actions. Determine targets from rule data and module kind. Remove wording checks such as `message.includes("PascalCase")`. Combine compatible transforms for the same path. Block incompatible proposals, case-folded duplicate destinations, occupied targets, move cycles, ambiguous owners and overlapping edits. Mark every affected group, including the first candidate in a collision.
3. For each primary rename, include proven matching companions and required reference repairs as one group. Preserve qualifiers and suffixes. A necessary companion move is a dependency of the selected rename. Check every required edit and move against P1.4 before allowing the group. Never apply an independent excluded rule. Keep standalone stories and shared helpers untouched.
4. Compute references against the original snapshot, then map them to final filenames. Preserve relative or existing alias style only if the new reference can be shown to resolve correctly. Keep automatic shortening opt-in for packages. If alias support, configuration references, CSS references or a public export map cannot be resolved safely, block the group with a reason. Surface documentation references for review.
5. Merge edits per original file, sort by descending start and validate non-overlap. If a rename and alias suggestion touch one span, produce one proven final replacement or keep the alias suggestion manual. Preview lists external dependent paths and blocked reasons. Expose no file contents.

**Accept when** — A collision previews zero writes to either candidate. An owner with a test previews both moves and its exact import repair. Planning itself makes no filesystem changes.

### P2.2 — Apply the plan with recovery and verification

**Files** — `checks/conventions/fix.ts`, `fix.test.ts`, `checks/check-conventions.ts` and its integration test.

1. Add injected-failure tests after an importer write, between case-only moves and during a later operation. Cover a stale source, newly occupied destination, symlink substitution, user edits in a touched file, and a second identical run.
2. Implement `applyFixPlan(root, plan, snapshot)` as the only writer. Revalidate configuration, package ownership, path containment, original bytes and destination occupancy immediately before applying. Abort stale input without clobbering changes. Stage replacements in same-directory temporary files, preserve modes, support case-only moves and keep recovery data until verification succeeds.
3. Unrelated safe groups may proceed when other groups were blocked at planning. On an unexpected write or verification failure, undo this invocation's writes in reverse order. Protect concurrent changes during rollback. Report any incomplete recovery and exit nonzero. No Git resets or index changes.
4. Replace the three-scan flow with one shared plan and targeted verification using fresh resolver state. Recheck moved destinations even for a single-file `--path`. Verify every repaired import reaches the intended target and no new related errors appeared. Leave pre-existing unrelated errors alone.

**Accept when** — Probes 2 and 3 pass. Preview and actual touched files agree on identical inputs. A second fix makes no changes. Injected failures restore the original names and bytes without leftover temporary files.

### P3.1 — Correct changed and staged scope

**Files** — `checks/conventions/scope.ts`, `checks/check-conventions.ts`, `checks/check-conventions.test.ts`, `checks/check-staged.test.ts`, `cli/client.test.ts`. Preserve the existing staged task name.

1. Port probes 4 and 6. Include a staged deletion, unstaged rename, untracked replacement, missing merge base, partial staging and a project selected via `--root`. Run the focused suite plus `pnpm --filter @mystudio/devtools exec vitest run checks/check-staged.test.ts checks/cli.test.ts cli/client.test.ts`.
2. Collect NUL-delimited changes with `--no-renames` before dropping nonexistent paths. Keep `HEAD` versus merge-base behavior. For deleted or renamed targets, include unchanged importers whose broken references correspond to the old target, including implicit index paths and JS-to-TS extension mapping. Avoid unrelated old violations. Re-evaluate the relevant scope when source-root or resolver settings change.
3. In standalone conventions dispatch honor explicit `--root`, then `STAGED_CHECK_ROOT`, then the caller repository. Apply the staged errors-only policy for the staged script when no explicit severity was requested. Reject fixing the snapshot. A staged directory may lack Git metadata. Read settings, workspace manifests and files from that same directory. Check both a severity override and an ignore pattern present only in the staged config. Invalidate the staged gate on workspace membership and manifest name changes, including files outside source roots. Verify no real checkout or index changes.
4. Keep direct tests of `check-staged.ts` and add a real public CLI test with a disposable Git index. The earlier helper tests alone bypass the routing collision.

**Accept when** — Both probes pass, the public entry sees staged contents in both directions, and a deleted module cannot produce a false green on an unchanged re-export.

### P4.1 — Tighten classification without introducing broad new policy

**Files** — `checks/conventions/{module-kind,check}.ts` and matching tests.

1. Test a private uppercase helper beside an exported utility in TSX, a real provider, memo, forwardRef, createLucideIcon, hook-only files with type exports, a store exposing a hook, and a non-hook file named `useX.ts`. Preserve standalone companions and all current Next.js route cases.
2. Use exported runtime values for classification. Respect existing wrappers and distinguish named exports, default exports and private declarations. A filename matching the hook regex alone cannot establish that the module exports hooks. Keep ambiguous cases manual. Compare newly surfaced cases against the repository before promoting uncertain inferences to errors.
3. Retain the current support folder and fixture naming policy. Avoid speculative automatic extension changes, mandatory barrels and new generic folder restrictions.

**Accept when** — An internal helper no longer drives a public module rename. No unsupported classifier result causes a write. Explain each repository-wide finding delta.

### P4.2 — Make findings actionable

**Files** — `checks/check-conventions.ts`, `checks/conventions/rules.ts`, new `report.ts` and `report.test.ts`, `cli/client.test.ts`. Use the existing shared logger and output adapter.

1. Test discovery with no filesystem scan, one-based reference locations, empty results, strict warnings, filtered previews, blocked fixes and nonzero JSON results. Ensure discovery flags never execute a fix.
2. Render text grouped by file, print rule ID, location when known, reason and proposed correction. Summarize selected counts and fix outcomes. Use the same normalized result for the legacy array and opt-in report. Show the configured level and its origin in discovery commands and detailed reports. Use `ignoredBy` to explain per-file suppression without adding excluded findings to normal output. Keep machine output free of progress, debug logs and escape sequences in pipes.
3. Retain `writeCommandReport(payload, { findings, legacyJson: options.json, problems, notes })` in the adapter. Use `notes` for concise fix status. Fall back to the text renderer only when the helper returns false. Use the same helper without findings for discovery data. Never wrap native arrays in an output-line envelope. Test `--format ai`, `--format json --pretty`, `--no-color` and legacy `--json` through the public entry.

**Accept when** — The JSON array remains parseable with existing consumers. Report mode distinguishes proposed, applied and blocked work. AI output uses the shared concise formatter and default color follows the shared terminal policy.

### P5.1 — Ship with evidence

**Files** — Package `README.md`, `docs/npm.md`, root `docs/conventions.md`, `docs/testing/manual-testing.md` and a minor `@mystudio/devtools` changeset. Update generated catalog inputs only if their public descriptions change.

1. Include the `repo-cli.json` example, severity precedence, additive ignores, path bases, inspection commands and invalid-pattern diagnostics. Document how to add one rule, the scope and exit matrix, dependent file changes, blocked fixes and CLI examples. Add the terminal manual checklist next to the existing Devtools CLI output section and update the contents entry with expected and observed behavior.
2. Run the verification table. Compare three runs of full, changed and narrow checks on the same checkout. Record medians, file counts and rule deltas. Prefer operation-count assertions over timing thresholds in CI.
3. Review only the intended diff, preserve other changes, refresh the plan and list unresolved checks. No live repository cleanup is part of this rollout.

**Accept when** — The twelve probes pass against both entries, the package builds, the focused and full CLI suites pass, and the final record distinguishes observed passes from unrun or blocked checks.

## Verification

| Check | Command or procedure from root | Implementation result |
| --- | --- | --- |
| Focused suite | Run the two Vitest commands above. Keep the existing 54 cases and add regression coverage. | Passed. The focused run passed 188 tests across 12 files. A follow-up after the final reference and rollback changes passed 28 tests in two files. |
| Types and build | `pnpm --filter @mystudio/devtools typecheck` then `pnpm --filter @mystudio/devtools build` | Passed. Both package typecheck and tsdown exited 0. |
| End-to-end | Run the following twelve probes on source, then on the built binary. | Passed. All twelve probes failed on the baseline and passed on both source and built CLI entries. |
| Configuration | In the example fixture, compare `--explain wildcard-export --path public-packages/ui` with `--explain wildcard-export --path apps/devstudio`. Expect warning and info respectively. Verify project-wide `off` in a third package. | Passed in a disposable workspace. UI reported warning, DevStudio info, and the third package off on both entries. |
| Per-rule ignores | Inspect the example UI legacy file with `--explain file-naming --path public-packages/ui/src/legacy/Old_Name.ts`. Verify an unrelated rule still runs and an identically named file in a sibling package remains eligible. | Passed. Inspection identified both project and package matches. CLI fixtures verified isolated rules, sibling package behavior and blocked dependent edits. |
| Manual UX | Run `pnpm exec devtools check conventions --list-rules`, then `--explain hook-naming`, then `--path public-packages/devtools/checks/conventions --fix --dry-run --report --json`. Confirm no writes. | Passed. The source and built rule lists, hook explanations and read-only detailed previews matched. Preview on the checker folder reported zero fixes. |
| Integration | `pnpm check:conventions`, `pnpm check:conventions:errors`, `pnpm check:conventions:affected` with base history available. Compare defaults, filtered and branch results. | All three commands ran and exited 1 on the same three naming errors. The affected command resolved its Git base and rechecked the scope after configuration changes. |
| Repository | `pnpm lint`, `pnpm check:docs`, `pnpm check:links`, `pnpm changeset:status`, `pnpm verify`, then `pnpm test:cli` once at the end. Run long checks sequentially. | Lint, Markdown, local links and changeset status passed. Verify stopped at check:conventions:affected on the three naming errors. The full CLI suite passed 885 tests across 104 files. |
| Browser | No browser workflow or UI component changes. | N/A |

### Twelve executable regression probes

Run the following block from the repository root with Node 26. It creates and removes disposable fixtures. Git operations occur only in a temporary project. For a second run after building, set `export CONVENTIONS_TEST_CLI=public-packages/devtools/dist/cli/index.js` in a fresh shell before the block. The suite expects the improved behavior, so failures before implementation are intentional.

```sh
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";

const cli = resolve(process.env.CONVENTIONS_TEST_CLI || "public-packages/devtools/cli/index.ts");
const env = Object.fromEntries(Object.entries(process.env).filter(
  ([k]) => !k.startsWith("GIT_") && k !== "STAGED_CHECK_ROOT"
));
function project(t, files) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "conventions-probe-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [file, text] of Object.entries({ "package.json": '{"private":true}', ...files })) {
    const path = join(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  const run = (args = [], vars = {}) => {
    const r = spawnSync(process.execPath, [cli, "check", "conventions", "--json", ...args],
      { cwd: root, env: { ...env, ...vars }, encoding: "utf8" });
    assert.ifError(r.error);
    assert.ok(r.stdout.trim(), r.stderr);
    const issues = JSON.parse(r.stdout);
    assert.ok(Array.isArray(issues));
    return { issues, status: r.status, log: r.stderr };
  };
  return {
    root, run,
    names: () => readdirSync(join(root, "src")).sort(),
    read: file => readFileSync(join(root, "src", file), "utf8"),
    git: (...args) => execFileSync("git", ["-c", "user.name=Test", "-c",
      "user.email=test@example.com", "-c", "core.hooksPath=/dev/null", ...args], { cwd: root, env })
  };
}
const value = "export const x = 1;\n";
test("rename only module references", t => {
  const p = project(t, {
    "src/ReadMe.ts": value,
    "src/consumer.ts": 'import {x} from "./ReadMe"; export const label="./ReadMe"; export const y=x;'
  });
  assert.equal(p.run(["--fix"]).status, 0);
  assert.equal(p.read("consumer.ts"), 'import {x} from "./read-me"; export const label="./ReadMe"; export const y=x;');
});
test("reject both colliding destinations", t => {
  const p = project(t, { "src/ReadMe.ts": value, "src/read_me.ts": value });
  const before = p.names();
  const preview = p.run(["--fix", "--dry-run"]);
  assert.deepEqual(p.names(), before);
  const applied = p.run(["--fix"]);
  assert.deepEqual(p.names(), before);
  assert.equal(applied.status, 1);
  assert.match(preview.log, /collision|conflict/i);
});
test("rename an owner and its companion once", t => {
  const p = project(t, {
    "src/use-value.ts": "export function useValue(){return 1;}",
    "src/use-value.test.ts": 'import {useValue} from "./use-value";'
  });
  assert.equal(p.run(["--fix"]).status, 0);
  assert.deepEqual(p.names(), ["useValue.test.ts", "useValue.ts"]);
  assert.equal(p.read("useValue.test.ts"), 'import {useValue} from "./useValue";');
  assert.deepEqual(p.run(["--fix"]).issues, []);
});
test("include unchanged importers of deleted targets", t => {
  const p = project(t, { "tsconfig.json": "{}", "src/used.ts": value,
    "src/index.ts": 'export {x} from "./used";' });
  p.git("init", "--quiet");
  p.git("add", ".");
  p.git("commit", "-qm", "base");
  unlinkSync(join(p.root, "src/used.ts"));
  const r = p.run(["--changed"]);
  assert.equal(r.status, 1);
  assert.ok(r.issues.some(i => i.file === "src/index.ts" && i.rule === "relative-import"));
});
test("recognize literal import() and require() of test support", t => {
  const p = project(t, { "src/data.fixtures.ts": value,
    "src/main.ts": 'const a = import("./data.fixtures");\nconst b = require("./data.fixtures");' });
  assert.equal(p.run().issues.filter(i => i.rule === "fixture-imports").length, 2);
});
test("honor the selected staged snapshot in both directions", t => {
  const clean = project(t, { "src/correct.ts": value });
  const bad = project(t, { "src/Wrong_Name.ts": value });
  const check = (a, b) => a.run([], { STAGED_CHECK_ROOT: b.root }).status;
  assert.deepEqual([check(clean, bad), check(bad, clean)], [1, 0]);
});
test("project defaults, package overrides and strict filtering", t => {
  const p = project(t, {
    "package.json": JSON.stringify({ private: true, workspaces: ["packages/*"] }),
    "repo-cli.json": JSON.stringify({ conventions: {
      rules: { "file-naming": "warning", "wildcard-export": "off" },
      packages: {
        "@example/ui": { rules: { "file-naming": "off", "wildcard-export": "error" } }
      }
    }}),
    "packages/ui/package.json": '{"name":"@example/ui"}',
    "packages/ui/src/Bad_Name.ts": value,
    "packages/ui/src/index.ts": 'export * from "./Bad_Name";',
    "packages/ui-kit/package.json": '{"name":"@example/ui-kit"}',
    "packages/ui-kit/src/Bad_Name.ts": value,
    "packages/ui-kit/src/index.ts": 'export * from "./Bad_Name";'
  });
  const result = p.run();
  assert.equal(result.status, 1);
  assert.deepEqual(result.issues.map(i => [i.file, i.rule, i.severity]).sort(), [
    ["packages/ui-kit/src/Bad_Name.ts", "file-naming", "warning"],
    ["packages/ui/src/index.ts", "wildcard-export", "error"]
  ].sort());
  assert.equal(p.run(["--warnings"]).status, 0);
  assert.equal(p.run(["--warnings", "--strict"]).status, 1);
  assert.deepEqual(p.run(["--path", "packages/ui", "--rule", "file-naming"]).issues, []);
});
test("disabled and informational rules cannot trigger fixes", t => {
  for (const level of ["off", "info"]) {
    const p = project(t, { "src/Bad_Name.ts": value,
      "repo-cli.json": JSON.stringify({ conventions: { rules: { "file-naming": level } } }) });
    const result = p.run(["--fix", "--strict"]);
    assert.deepEqual(p.names(), ["Bad_Name.ts"]);
    assert.equal(result.status, 0);
    assert.deepEqual(result.issues.map(i => i.severity), level === "off" ? [] : ["info"]);
  }
});
test("invalid settings stop fixes before any write", t => {
  const p = project(t, { "src/Bad_Name.ts": value,
    "repo-cli.json": '{"conventions":{"rules":{"file-namng":"warning"}}}' });
  const r = spawnSync(process.execPath, [cli, "check", "conventions", "--fix"],
    { cwd: p.root, env, encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /conventions\.rules\.file-namng/);
  assert.deepEqual(p.names(), ["Bad_Name.ts"]);
});
test("project and workspace ignores combine for one rule only", t => {
  const p = project(t, {
    "package.json": JSON.stringify({ private: true, workspaces: ["packages/*"] }),
    "repo-cli.json": JSON.stringify({ conventions: {
      ignore: { "file-naming": ["**/generated/**", "src/Bad_Name.ts"] },
      packages: { "@example/ui": { ignore: { "file-naming": ["src/legacy/", "src/One_Off.ts"] } } }
    }}),
    "packages/ui/package.json": '{"name":"@example/ui"}',
    "packages/ui-kit/package.json": '{"name":"@example/ui-kit"}',
    "src/Bad_Name.ts": value,
    "packages/ui/src/generated/nested/Bad_Name.ts": value,
    "packages/ui/src/legacy/Bad_Name.ts": 'import "./data.fixtures";',
    "packages/ui/src/legacy/data.fixtures.ts": value,
    "packages/ui/src/legacy-next/Bad_Name.ts": value,
    "packages/ui/src/One_Off.ts": value,
    "packages/ui-kit/src/One_Off.ts": value,
    "packages/ui-kit/src/generated/Bad_Name.ts": value
  });
  const result = p.run(["--rule", "file-naming"]);
  assert.deepEqual(result.issues.map(i => i.file).sort(), [
    "packages/ui-kit/src/One_Off.ts", "packages/ui/src/legacy-next/Bad_Name.ts"
  ].sort());
  assert.equal(p.run(["--rule", "fixture-imports"]).issues.length, 1);
});
test("an ignored filename cannot trigger a rename", t => {
  const p = project(t, { "src/Bad_Name.ts": value,
    "repo-cli.json": JSON.stringify({ conventions: {
      ignore: { "file-naming": ["src/Bad_Name.ts"] }
    }}) });
  for (const flags of [["--fix", "--dry-run"], ["--fix"]]) {
    const r = p.run(["--rule", "file-naming", "--strict", ...flags]);
    assert.deepEqual(p.names(), ["Bad_Name.ts"]);
    assert.equal(r.status, 0);
    assert.deepEqual(r.issues, []);
  }
});
test("reject an escaping ignore pattern before writing", t => {
  const p = project(t, { "src/Bad_Name.ts": value,
    "repo-cli.json": '{"conventions":{"ignore":{"file-naming":["../outside/**"]}}}' });
  const r = spawnSync(process.execPath, [cli, "check", "conventions", "--fix"],
    { cwd: p.root, env, encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /conventions\.ignore\.file-naming\[0\]/);
  assert.deepEqual(p.names(), ["Bad_Name.ts"]);
});
JS
```

### Checksums

```text
07902a0a9c79320b41548ee070f35f5ffd40f72f  AGENTS.md
154e4e637bc6defb0b8d48e6704a144a50aa9d2e  .agents/rules.yaml
774a0c0bf5d840ba9478e1c9641a9373303b212d  .agents/skills/create-plan/scripts/mark-task.mjs
5823b244f9426042d0acff699d4cfe7fcc2c534b  docs/architecture.md
5345ee1b2610b319e15cabaffe2dd74da93d0201  docs/conventions.md
fe09d13f0e17d57ae69f97d4c9da1e0ced2bab74  docs/testing/manual-testing.md
1111286c432fb6411631f2686b9aa941d7cf1403  package.json
38a97f9523ba8970791bb83824342c93441c3cd1  repo-cli.json
509a32297c45b335052bdb07fc74517677536a4b  turbo.json
a9531a566f2cdb7746f7c771b281c53b0856d1ac  public-packages/devtools/package.json
4e5524ec9a9050e51992dd21c85a7e1a15730e4a  public-packages/devtools/tsdown.config.ts
d794cf97886cde7f4c587008b0831ca0e0f4fe5b  public-packages/devtools/README.md
264634c1f464437204c834c702bdc7519499ee6e  public-packages/devtools/cli/index.ts
e4e534402307bf667c1cb3d4729b077656fd7506  public-packages/devtools/cli/register.ts
350ff176ea1ba21551f9d8eecce5c94d7def5e9c  public-packages/devtools/shared/cli/commands.ts
b78de21570357f8e3ecf052f35e3ed46d9ee0333  public-packages/devtools/shared/cli/output-options.ts
3bd2dff15ee9a92fe57f93bb466d3a9a7e421c36  public-packages/devtools/shared/cli/output.ts
f178b0c9d4ab3b2d3f56467b1a20d7f8ce55dd8b  public-packages/devtools/shared/logger/child-output.ts
12c24bc449e76b9fa6be88dfde1cd9b81b52b337  public-packages/devtools/shared/logger/command-report.ts
1eecc7830a9a5d013cc0762a3d34ce78bdf90cfe  public-packages/devtools/shared/logger/log.ts
5fffcbdf32e5acdbb04f3f143c95a127acf76075  public-packages/devtools/shared/logger/presentation.ts
340ae11d37a3bc23668c48c4094dcbf2766769a5  public-packages/devtools/shared/settings.ts
1dc703a35b32648e3233c972f67351be86160815  public-packages/devtools/shared/filesystem/source-files.ts
d62b4b7fc0d5c6b20f4e316f46dd35027d445c75  public-packages/devtools/shared/repository/project.ts
7cdb60afe12bbc6e7c9c817a63fc399c2b84a6ce  public-packages/devtools/repository/pr/base.ts
35375ade72172b42313fbe889c1825bde4eef89f  public-packages/devtools/repository/pr/affected.ts
0598ad8b383b7429e6e7b35f3be2985d336d3368  public-packages/devtools/repository/pr/staged.ts
606f37d9ac072edc8707e0ae4ce8c8b277850bbd  public-packages/devtools/checks/check-conventions.ts
a1b1839ff22d3bd86bebb96a20a6a04f76b2d3c6  public-packages/devtools/checks/check-conventions.test.ts
9b03a74f72f76629552d865cec015aefe293c529  public-packages/devtools/checks/check-staged.ts
8a558426d2a9c57744411a217d2616b729f40b02  public-packages/devtools/checks/check-staged.test.ts
445dc39859b5d7571245ce5589495bed307e9d06  public-packages/devtools/checks/cli.test.ts
2534b347df4dd9ac1be5ec08cd6c20aefa5d95b3  public-packages/devtools/checks/check-imports.ts
2dc2572795d7fbc597e8a36da197ad83538bc4ec  public-packages/devtools/checks/check-boundaries.ts
bf4daca30aec2630583cc293a03004a4bdd635a9  public-packages/devtools/checks/conventions/check.test.ts
df259e4bd4cdc007063c035d67c6499d7639a881  public-packages/devtools/checks/conventions/check.ts
4852bd6499e8631da455361690805e52940cd66d  public-packages/devtools/checks/conventions/fix.test.ts
d1b6a6efb102cd7c6bf50ca0b37a69a6e3cbb923  public-packages/devtools/checks/conventions/fix.ts
a284cb31275170c611704284812b157a7dd11525  public-packages/devtools/checks/conventions/import-paths.test.ts
9b59c0692bb68e218ed6719b55ababb074e8ae41  public-packages/devtools/checks/conventions/import-paths.ts
4d1f3889f4d1324456b344b022736f6a70da7d33  public-packages/devtools/checks/conventions/module-kind.test.ts
1c1f5d4d19e1a84f9ab48ed62fb0795b5a8b6a63  public-packages/devtools/checks/conventions/module-kind.ts
9c85f4108ea11fd4e2791fe2723af8bb11717e13  public-packages/devtools/checks/conventions/real-case.test.ts
1fe89359571ee1fc7351402041f6d20225ccd04c  public-packages/devtools/checks/conventions/real-case.ts
7cce263895d5f1411ab9c48281c04c685aeb893b  public-packages/devtools/shared/repository/repository.ts
74796c472fee6e3e5f8778cdcb6d74330032b6d5  public-packages/devtools/checks/conventions/command.test.ts
2aa25952fd19945176457136352ec2c385918e2c  public-packages/devtools/checks/conventions/companions.ts
e5784e904737a50cf865f0f47db44b5c07144ad2  public-packages/devtools/checks/conventions/config.ts
d3bc43e8f39e9d5f040de4331d5538f98731588d  public-packages/devtools/checks/conventions/ignore.test.ts
f5ec7e8293622fd9b364a586a3f8643641fac1d9  public-packages/devtools/checks/conventions/ignore.ts
d5dc11e12ac32577bfeaa93457ab0448a9cc6c67  public-packages/devtools/checks/conventions/plan-fixes.ts
2d6199cd2e87aa79f9b2f43102e351638c8ad2fe  public-packages/devtools/checks/conventions/references.test.ts
d167962c56296dff5886a42e112a9e220ea3a56e  public-packages/devtools/checks/conventions/references.ts
b5eafe8d5cca20856b8d32f54824cf8f05c301d3  public-packages/devtools/checks/conventions/report.ts
fcf89339ebf1ce5ef65f9653a2290c34df2de936  public-packages/devtools/checks/conventions/rules.ts
b3ff3d98018af082831a12b63177dd5db0b3d588  public-packages/devtools/checks/conventions/scan.ts
f2c9ae62d13e6aba7964a9907cfc95433d6e707c  public-packages/devtools/checks/conventions/scope.ts
```

### Local performance and repository findings

The disposable Git fixture contains 960 source files, with one uncommitted source edit. Medians use three runs per mode on the same local checkout and fixture. The case-path test also verifies that each directory is listed once per index.

| Mode    | Selected source files | Previous median | New median |
| ------- | --------------------- | --------------- | ---------- |
| full    | 960                   | 2.493 s         | 2.121 s    |
| changed | 1                     | 1.936 s         | 0.764 s    |
| narrow  | 24                    | 0.388 s         | 0.221 s    |

The real repository scan kept the 48 wildcard-export findings and reported three additional naming errors. `packages/assistant/src/companion/useFeatureTips.ts` exports a hook and a selector. `public-packages/ui/src/collections/scroll-process/orbit/useOrbitScroll.ts` exports a hook and a numeric constant. `public-packages/ui/src/portfolio/sections/ExperienceItem.tsx` exports a factory and keeps its component private. The rollout excludes renaming these files. Changed and branch runs also recheck the full scope when workspace or resolver configuration has changed.

## Risk and rollback

Removing the optional `conventions` object restores built-in rule levels. Removing one package override restores inheritance. Removing a local ignore pattern leaves any matching project pattern in effect. The largest risk is silently damaging user code with an incorrect rename. If resolution or ownership is uncertain, keep the diagnostic and explain why the group was skipped. Never relax checks to obtain a clean baseline. If the redesign needs to be withdrawn, reverse only its changed hunks and new files, rebuild Devtools and rerun the previous suite. Undoing the tool cannot undo earlier user-initiated fixes. Review those diffs separately. No data migration, deployment or publication is required.

## Execution checklist

- [x] **P1.1** Restrict edits to proven references and cover dynamic fixture imports.
- [x] **P1.2** Centralize the 14 rules, separate discovery and measure scan costs.
- [x] **P1.3** Validate and resolve project and per-package rule levels from `repo-cli.json`, including disabled rules, CLI selection, staged settings and safe fixes.
- [x] **P1.4** Support project and package ignore patterns per rule, with path matching, inspection, safety and tests.
- [x] **P2.1** Plan owner moves, companion changes, reference repairs and collision handling.
- [x] **P2.2** Verify preview parity, recovery, case-only renames and idempotence.
- [x] **P3.1** Verify deletion impact and staged snapshot routing through the public CLI.
- [x] **P4.1** Verify module classification, framework exceptions and repository deltas.
- [x] **P4.2** Verify rule discovery, detailed reports and shared output integration.
- [ ] **P5.1** Update documentation and release metadata, run all checks and record results.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
| P1.1 | Reference and CLI fixtures passed for real imports, re-exports, type imports, both dynamic AST forms and unshadowed require. A duplicate ordinary string remained intact. All 12 baseline probes failed and passed after implementation. |
| P1.2 | The registry lists all 14 rules. The path index reads each directory once in its operation-count test. Baseline comparisons and three-run local medians are recorded above. |
| P1.3 | CLI and inspection fixtures passed for project defaults, package overrides, errors, strict warnings, info and off. Invalid settings stopped fixes before writing. Legacy findings arrays remained parseable. |
| P1.4 | Both binaries passed the three ignore probes. Glob tests covered literal routes, hidden segments and boundaries. Public tests covered additive matches, staged ignores and blocking a dependent repair. |
| P2.1 | Disposable fixtures confirmed collisions block both moves, and a dotted module and its qualified companions share one plan. Proposed and applied paths and reference edit counts matched. |
| P2.2 | Tests verified stale files, occupied destinations, symlinks, original bytes and modes, failure during a case-only install and protection of a concurrent edit. The repeat fix was empty. |
| P3.1 | Staged snapshot dispatch passed in both directions. A partial Git stage used the staged ignore policy. Unchanged importers of removed modules, including an implicit index without tsconfig, were checked. |
| P4.1 | Classifier fixtures passed for private helpers, named and default exports, providers, wrappers, stores and type exports. The real checkout finding delta is recorded above. |
| P4.2 | Both entries returned matching rule inspection and detailed preview data. CLI fixtures covered one-based JSON and AI positions, legacy array output, no ANSI and nonzero status. |
| P5.1 (partial) | Documentation, changelog metadata, final package build, 12 probes on both entries and the 885-test CLI suite passed. Repository verify stopped on the three naming findings, so the repository gate remains open. |
