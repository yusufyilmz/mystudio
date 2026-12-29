# Devtools checks refactor plan

**Goal** — Make it possible to test and change check logic without starting the CLI, while keeping existing commands, output, exit codes and file effects stable.

**Recommendation** — Keep the flat Commander entry points. Start with routing tests, then move the three health collectors into `health/`. That first slice removes a dependency from health tests back into CLI files and proves the pattern on a small change. Review each subsequent slice independently.

**Status** — Implemented on 2026-12-29. Package checks passed. Repository verification remains open at three existing filename errors outside Devtools.

**Scope** — `public-packages/devtools/checks/` and directly affected tests, imports and package documentation. Exclude `checks/conventions/**`, `checks/check-conventions.ts`, `checks/check-conventions.test.ts`, their rules, settings, scripts, output and staged behavior. Preserve the existing conventions branch in `check-staged.ts` byte for byte. No app, database, dependency, public export, CLI syntax or Turbo graph changes.

**Related work** — The local `docs/plans/2026-12-29-devtools-cli-output.md` owns presentation flags. The separate `2026-12-29-devtools-conventions.md` owns conventions. This plan replaces neither. The [implementation plan index](https://app.notion.com/p/44431f7bdb5681228ae4e627328fa242) had no matching checks refactor listed at review time.

**Starting point** — `main` at `64dc74aa492f53ece7a3dbd5edd4ca01a74d4e4b`. The owner is `@mystudio/devtools` 2.8.0. The snapshot includes staged and unstaged work in the CLI, shared output, staged check, package manifest, documentation and unrelated features. Compare against the working files before every slice. Preserve the user's index and edits.

## Delivery order

| Slice | Main outcome | Stop condition |
| --- | --- | --- |
| 1. CLI contracts | Detect missing commands and stale script aliases. | Public routes and forwarding match the baseline. |
| 2. Health and lint | Move three collectors and remove duplicated batching. | Status codes, file selection and write behavior remain stable. |
| 3. Markdown | Test parsing and headings without disk access. | Occurrences, edit spans and validation agree. |
| 4. Security and skills | Isolate execution from CLI concerns. | Redaction, machine output and both skills routes agree. |
| 5. Folder renames | Share one plan between preview and apply. | Disposable fixtures prove exactly what gets written. |
| 6. Package | Check the published layout locally. | Source, build and temporary installation agree. |

**First review** — Finish slices 1 and 2, then review their diff before extending the pattern. Track the [staged skills routing issue](#ruled-out-and-unknown) separately.

## Run in Codex

> Implement this plan in the current MyStudio checkout. If supplied externally, place it in docs/plans/2026-12-29-devtools-checks-refactor.md when writable. Resume an existing copy without overwriting progress. Follow AGENTS.md. Check freshness first. Work through the execution checklist in order, run focused tests on each slice and record evidence. Keep conventions excluded. Keep the staged-routing bug separate. Use disposable fixtures for all write tests. Do not create a worktree, stage, commit, push or publish. Report changed files, test counts, skipped checks and blockers.

```sh
pwd
git rev-parse --show-toplevel
git status --short --branch
node --version
pnpm --version
PLAN=docs/plans/2026-12-29-devtools-checks-refactor.md
grep -E '^[0-9a-f]{40}  ' "$PLAN" | shasum -c --quiet
```

Use Node `v26.13.1` and pnpm `12.30.1`. Run from the repository root. Set `PLAN` to the actual path if using an external copy. Re-read changed files on a checksum mismatch. Recheck new callers before moving symbols. For a plan inside `docs/plans`, record each passing task with `node .agents/skills/create-plan/scripts/mark-task.mjs "$PLAN" --id P1.1 --evidence "observed result"` using the appropriate ID. For an external plan, update its checklist and evidence table by hand. Refresh affected hashes. Leave blocked tasks open.

## Codebase findings

The findings and line references in this section describe the pre-refactor checkout. The modules in the design now own the extracted logic.

Excluding conventions, the folder has **89 tracked files**, **49 at the top level**, **33 flat command entries** and **27 Vitest files**. Eighteen entries have 30 lines or fewer. A directory per command would add navigation for these small wrappers. The larger files mix responsibilities that can be tested independently.

### Files read

Paths below are relative to `public-packages/devtools/`. A leading `root/` denotes the repository root. The checksums use real repository-relative paths.

| File and lines | What matters | Tasks |
| --- | --- | --- |
| `cli/index.ts` 10–28, `cli/register.ts` 24–100, 228–243, `shared/cli/commands.ts` 8–48 | The first word selects a child module. The router scans flat files using the runtime extension, with separate routes for health, verify, scripts and kebab-folders. The staged command is the fallback. | P1, P6 |
| `checks/cli.ts` 6–27, `checks/cli.test.ts` 10–65, 98–121, 218–225 | The scripts command combines simple host aliases with configured overrides. Tests enforce flat names and execute help. The root script regex looks for the older `devtools check-…` spelling and misses current `devtools check …` calls. | P1 |
| `shared/cli/help.ts` 12–45, `shared/cli/output.ts` 20–36, `shared/cli/run.ts` 7–49 | Summary strings, native output selection by module path, npm and pnpm argument handling. Preserve module IDs and the existing process helpers. | P1, P4 |
| `checks/check-{accessibility,env,licenses}.ts` 1–41, 1–50, 1–43, `checks/health/result.ts` 6–85 | The entries implement collectors themselves. Health records have four statuses. A collector writes a detail file when requested. Only the parent writes the report. | P2 |
| `checks/check-health.ts` 22–68, `checks/health/turbo.ts` 9–71, `checks/check-verify.ts` 6–28, `checks/preview.ts` 8–26 | Health collects all results. Full verification stops on the first failure. Preview traverses prerequisites first and prints each runnable task once. Keep these policies separate. | P1, P2 |
| `checks/check-{docs,lint,staged}.ts` 54–76, 44–66, 17–101, `repository/pr/staged.ts` 18–64 | Three loops batch 100 files. Each uses different path syntax, working directory, error handling and selection. `withIndex` cleans up synchronously in a finally block. | P2 |
| `checks/links/markdown-links.ts` 4–12, 13–396, 397–441, 442–543 | Issues, Markdown occurrences and edit spans, headings, then filesystem validation. Occurrence positions and replacement spans serve different callers. | P3 |
| `checks/links/check.ts` 56–136, `checks/links/link-fixes.ts` 192–311 | Offline validation, optional HTTP, preview fingerprint, revalidation, backups and rollback. Preserve the safety checks and the exact offsets. | P3 |
| `checks/check-security-scan.ts` 11–139, `checks/check-skills.ts` 16–155 | Both combine parsing, execution and reporting. Security removes raw inputs from its returned result. Skills has a second entry through `agents/skills/cli.ts`. | P4 |
| `checks/kebab-folders/cli.ts` 27–135, 137–234, 236–293 | Traversal, collision checks, string rewrites, case-only temporary rename and writes all live together. The CLI excludes its own filename during discovery. | P5 |
| `package.json` 12–53 and publish configuration, `tsdown.config.ts` 3–29, `mystudio/pack/client-commands.mjs` 35–60, 94–103 | The executable switches from source TS to unbundled JS. Consumer tests exercise help, aliases, forwarded arguments and health checks outside this repository. | P6 |

### Contracts and excerpts

- `cli/register.ts:235` uses `/^check-[a-z0-9-]+$/` after stripping the runtime extension. Never name supporting code `check-*.ts`. A nested matching filename also breaks the recursive layout test.
- `shared/cli/commands.ts` resolves an entry by path and starts a child. `runScript(name: string, args: string[] = [], env = process.env)` handles the npm separator. `runTool(name: string, args: string[], root = repoRoot): number` uses installed host tools.
- `checks/health/result.ts:61` exposes `runHealthCheck(name: string, inspect: () => Check, directory?: string)`. Preserve `pass`, `review`, `skipped` and `incomplete`. Standalone review or skipped sets at least 1. Collection leaves advisory outcomes in the file. Incomplete sets 2 in the collector and causes the parent to fail.
- `checks/links/markdown-links.ts:281,390,518` exposes `extractLinks(content: string): LinkOccurrence[]`, `extractLinkDestinations(content: string): LinkDestination[]` and `validateLocalLinks(files: string[], rootDir: string, overrides: ReadonlyMap<string, string> = new Map()): DocIssue[]`. The override map supports validation against pending edits.
- `checks/check-skills.ts:148` exports `async function runSkills(args = process.argv.slice(2))`. Keep a single implementation callable by both entry points. `checks/check-security-scan.ts:52` gives incomplete work priority over findings, using exit codes 2, 1 and 0.

### Patterns to follow

- Use `checks/check-size.ts` and `checks/health/bundle.ts` for a thin command calling an existing collector. Use `import.meta.main` where an executable is imported by tests or another command.
- Follow `checks/check-lint.test.ts:10–60` and `checks/check-verify.test.ts:8–46` for disposable projects, executable stubs, argument capture and nonzero exits. `checks/kebab-folders/cli.test.ts:9–50` starts the real router from a nested directory.
- Keep CLI integration tests beside entry points. Put direct behavior tests beside the owning module. Use `agents/skills/fixture.ts` where suitable and register cleanup. Keep synthetic secrets, generated reports and all filesystem changes inside fixtures.

### Callers and side effects

Repeat these searches after repository lookup and before moving exports.

```sh
pnpm --silent lookup "check" --package @mystudio/devtools --limit 1 --max-tokens 1000
rg -n 'markdown-links\.ts|check-(env|licenses|accessibility|skills)\.ts|STAGED_CHECK_ROOT|checkDescriptions' public-packages/devtools -g '!**/conventions/**' -g '!**/check-conventions*'
rg -n 'devtools check |check:staged:|test:agent-authoring' package.json turbo.json
```

| Contract | Consumers and side effects |
| --- | --- |
| Flat entry paths | Root scripts, `cli/register.ts`, `shared/cli/output.ts`, generated `CATALOG.md`, help and direct test subprocesses. `checks/cli.ts` owns `check scripts` alone. |
| Health functions | `health/project.test.ts` imports `environment` and `health/dependencies.test.ts` imports `licenses` from the flat commands. No direct import of `accessibility` was found. `check-health.test.ts` launches an entry by path. |
| Markdown exports | Within `checks/links/`, consumers are `check.ts`, `registry.ts`, `unused-docs.ts`, `link-fixes.ts` and tests. External consumers include `agents/skills/{changes,docs,validate}.ts`, `generators/design/validate.ts` and `repository/pr/affected.ts`. |
| Skill execution | `agents/skills/cli.ts:5` imports `runSkills`. `checks/check-skills.node-test.mjs` invokes both executables. `agents/skills/changes.ts:10–12` contains path-based invalidation. Keep reusable skill execution in its existing `agents/skills/` domain. |
| Writes | `--write`, `--fix`, health reports and directory renames retain their exact triggers. Kebab-folders applies by default. Never run it against the real checkout during verification. |

### Rules that apply

Follow `AGENTS.md`, `docs/conventions.md` under placement, tooling, tests and changesets, and `docs/architecture.md` under enforced workspace boundaries. Keep kebab-case names, same-basename tests, strict types, explicit TypeScript imports and package independence. Do not import applications or `@internal/*`. Keep host settings and graph definitions in their existing owners. Preserve generated catalog blocks and CLI output policy. No changes to the conventions checker are required.

### Commands already run

| Check | Observed on the working tree |
| --- | --- |
| `git status --short --branch` and `git rev-parse HEAD` | Main with local changes. See starting point. |
| Repository lookup, then the returned catalog ID | Resolved the `devtools check` reference. Verified source and help directly. |
| `pnpm exec devtools check --help` | 35 named routes including conventions, plus the default staged fallback. The catalog lists 35 named routes. |
| `pnpm --filter @mystudio/devtools exec vitest run checks/ --exclude 'checks/conventions/**' --exclude 'checks/check-conventions.test.ts' --exclude 'mystudio/**'` | 27 files, 174 tests passed. Shared routing tests still exercise the registered command list. |
| `node --test public-packages/devtools/checks/check-skills.node-test.mjs` | Both Node tests passed. These are separate from Vitest. |
| `pnpm check:docs` and `pnpm check:links` | All three documentation tasks passed, including lint on 470 files. No broken local Markdown links were reported. These checks cover the repository baseline. |

### Ruled out and unknown

Keep the current dispatcher. Neither recursive discovery nor a second registry is necessary. A universal check result would erase meaningful differences between process exits, advisory health findings and incomplete security scans. Keep short wrappers inline. In particular, `unit`, `types` and `coverage` each occupy 12 lines.

**Separate defect found during planning** — The root `check:staged:skills` script runs `devtools check skills`. The named route wins before the staged fallback. The existing Turbo stub in `checks/check-staged.test.ts:61–75` invokes the staged file directly, bypassing that decision.

| Probe in disposable directories | Current script with `STAGED_CHECK_ROOT` | Control with explicit `--root` pointing to snapshot |
| --- | --- | --- |
| Working copy has the only broken skill link | Exit 1 | Exit 0 |
| Snapshot has the only broken skill link | Exit 0 | Exit 1 |

**Unknown** — The impact on full Turbo runs and the corresponding agents and catalogs checks needs an end-to-end fixture. Their help resolved to named commands. Biome and Markdown reached staged help. In an empty temporary Git repository, `devtools check -- skills`, `-- agents` and `-- catalogs` reached the staged fallback and printed `Nothing staged`. This proves dispatch only.

**Separate follow-up** — Exercise the actual root script arguments through `cli/index.ts` in a disposable Git fixture with opposite index and working-copy contents. Test the separator for those three scripts, the exact generator guards, snapshot cleanup and script assertions in `checks/cli.test.ts`. Correct only confirmed routes in a separate change after proving the intended behavior. Leave conventions untouched. Do not encode the defect as a passing contract or silently change routing during extraction.

### Checksums

SHA-1 fingerprints refreshed after implementation. A mismatch identifies a file that has changed since this run.

<details>
<summary>Show source fingerprints</summary>

```text
340ae11d37a3bc23668c48c4094dcbf2766769a5  public-packages/devtools/shared/settings.ts
774a0c0bf5d840ba9478e1c9641a9373303b212d  .agents/skills/create-plan/scripts/mark-task.mjs
ba6e4569a749b0a67daf1f7ef2f7c6364477c71a  docs/plans/2026-12-29-devtools-cli-output.md
07902a0a9c79320b41548ee070f35f5ffd40f72f  AGENTS.md
5823b244f9426042d0acff699d4cfe7fcc2c534b  docs/architecture.md
5345ee1b2610b319e15cabaffe2dd74da93d0201  docs/conventions.md
e9aea9e3c16a98812e4cb24f03f8d8d9d18f88ae  package.json
133ef83edbcd5ad5b7872ad31eaf47646c91e157  public-packages/devtools/CATALOG.md
c3637d3557cfc7dfce1b3002e76e18a3043aa5b3  public-packages/devtools/README.md
7951f5f2d86d2550353b6a7ce2d19d08a20dbcaa  public-packages/devtools/agents/skills/changes.test.ts
4bc1c8bc56db8722aefb6c59c448bc6330bbc6d5  public-packages/devtools/agents/skills/changes.ts
9c5325c64529aae1e2b14d43729a1c45b53d3514  public-packages/devtools/agents/skills/cli.ts
6d83bb65a210bf5fc5e68ba9d09372f6efc3d660  public-packages/devtools/agents/skills/docs.ts
b53f89d1b18bfe5ba0a7eb5c0860bedcfd8e37db  public-packages/devtools/agents/skills/fixture.ts
8671d5ef02da4b28d1ed57295c19744350cd6a98  public-packages/devtools/agents/skills/markdown-tools.ts
5c4b7f4db88fb68a5b405e753404d6aee97583b2  public-packages/devtools/agents/skills/validate.ts
ab64ee8a0fa5d7688bbe3e633631e0a59a3eca4c  public-packages/devtools/checks/check-accessibility.ts
3c636c6ac0d17a7b478c5ddf82ffdd8cc131491e  public-packages/devtools/checks/check-agents.ts
2dc2572795d7fbc597e8a36da197ad83538bc4ec  public-packages/devtools/checks/check-boundaries.ts
d5c055f36bd87e67aeb9ad25005a183808e1cedc  public-packages/devtools/checks/check-build.ts
06dcd6e84f8b968fed8ca89d8f5fcd9b6ed00660  public-packages/devtools/checks/check-catalogs.test.ts
9a848ca5fd85410850b9db9bf0b3855cff2d714e  public-packages/devtools/checks/check-catalogs.ts
29a70c889faaadfefc16eb9f3d1e5646ce162c37  public-packages/devtools/checks/check-circular.ts
e35ca11f312e81ba8a537ddccff304b3acb0b9a4  public-packages/devtools/checks/check-complexity.ts
8752b76f288a2130157e6015f058c812873595a5  public-packages/devtools/checks/check-coverage.ts
cb4c83163667bbefe9acf27fce1e685124c6c85e  public-packages/devtools/checks/check-depcheck.ts
2c74cc15499164ae1f9454270c976ab628e0483e  public-packages/devtools/checks/check-design.ts
f63cfb315a7e9a348b05c951ba3fc3203d295def  public-packages/devtools/checks/check-docs.test.ts
ccd4e8e1fde2e84aa20baac5eed5c8878d74e0e2  public-packages/devtools/checks/check-docs.ts
20ee669ffcfe4147cb45c467ca654edf993c5728  public-packages/devtools/checks/check-duplicates.test.ts
074bfd874e90a5d6e3f1d433277490ab52becba3  public-packages/devtools/checks/check-duplicates.ts
654dc361dcde0ca9e05a7b607df8759fc7779d51  public-packages/devtools/checks/check-env.ts
fbf80056862cbedd9da1a8e207d0568a13f9e4c4  public-packages/devtools/checks/check-exports.test.ts
983d4364729f5ec45f62404eb9e48a9fa5fb471e  public-packages/devtools/checks/check-exports.ts
dee9d4d73d0d2e3b3fe0be4d2cc19f4191916a4f  public-packages/devtools/checks/check-health.test.ts
4843151644b8fd0037b393b6ef98ab3f3283e672  public-packages/devtools/checks/check-health.ts
a499cd31db6692f2562d2133d168a1c61845c98c  public-packages/devtools/checks/check-i18n.ts
2534b347df4dd9ac1be5ec08cd6c20aefa5d95b3  public-packages/devtools/checks/check-imports.ts
b0073ff5990520b25b9efd34845620001f0c462b  public-packages/devtools/checks/check-licenses.ts
9ca454b97d15db8c211e7a71289300c42bba70d3  public-packages/devtools/checks/check-links.ts
6a619eb300fe8c00e743c9b7df3a162abeab0bf6  public-packages/devtools/checks/check-lint.test.ts
f56b683e26d5df5f2147a4808f1d34f7d8b74506  public-packages/devtools/checks/check-lint.ts
1c0ed561dd323ed4947c14108a8d386c2601b32d  public-packages/devtools/checks/check-outdated.ts
e39b8bf0c1c4c656f5bd5236606ea72c3418b2c2  public-packages/devtools/checks/check-secrets.test.ts
b94900b9540e9be9f116764660f27746252d9bcd  public-packages/devtools/checks/check-secrets.ts
09b96b5faafdeaaf308fbbbbd274eae21d1662e2  public-packages/devtools/checks/check-security-scan.test.ts
18aad150f1e08eef6f0c9f6e8dec705bfc43d2d6  public-packages/devtools/checks/check-security-scan.ts
6c74d20b8477eae0c6d9e45742f36b18e985a930  public-packages/devtools/checks/check-security.ts
a162814f16e7ec8a52bc6087b6b12ece010dd10c  public-packages/devtools/checks/check-size.ts
79a77a51ea5611c354a710fb2d8b48e4386c2bb8  public-packages/devtools/checks/check-skills.node-test.mjs
52138ef7df62b966c004636a6f32477e72e20d6d  public-packages/devtools/checks/check-skills.test.ts
3db7d2218c1ac376de39d6be5557dc2be345490b  public-packages/devtools/checks/check-skills.ts
48dcc7c1c04a722099967b62ef6e05f26cce3850  public-packages/devtools/checks/check-staged.test.ts
365b0d2010ab7081f543b565c8c22d25a6f994cc  public-packages/devtools/checks/check-staged.ts
e43c0a3052cc428d89b0fd4db6f1b95140192fc0  public-packages/devtools/checks/check-todos.ts
faf8c6ae4b51707bdc1f2957bfe0db4adbea4dd9  public-packages/devtools/checks/check-types.ts
462875838d2c990d03d7f0d828823abae39e0128  public-packages/devtools/checks/check-ui-effects.ts
c83ab5e84306ab0d41137dcf2f3c005be60ae1ce  public-packages/devtools/checks/check-unit.ts
08bf16397a9114041834ea65e9b3387be582bb59  public-packages/devtools/checks/check-unused.test.ts
3ddcd40625720875f3da71da6483d7d079a12f9a  public-packages/devtools/checks/check-unused.ts
7068edd29143b8de5d79fbbef4bf02147994abe2  public-packages/devtools/checks/check-verify.test.ts
5a4e210c0d5b960856c2dc70eb10f43afeee4e15  public-packages/devtools/checks/check-verify.ts
d24b4cb522d748dfd46459bb590527cbac597a66  public-packages/devtools/checks/cli.test.ts
7d22f59c78918533303e42bd4a5027bf3ebfe6bf  public-packages/devtools/checks/cli.ts
0cf8c51e72896dcdab011cc0a433b6e45e5d6407  public-packages/devtools/checks/health/bundle.ts
9f4cc92485fe0806ce962960b39c120781b9ce6c  public-packages/devtools/checks/health/collect.test.ts
293f7da71e4facc26c2aed2bd05cace731235e45  public-packages/devtools/checks/health/collect.ts
96e2c7de6e3d37e2765783b014584fedd6608467  public-packages/devtools/checks/health/dependencies.test.ts
7f9ddc8f078dc790609a02e69d2be61b52ad3517  public-packages/devtools/checks/health/dependencies.ts
89aab023658914b06b98fbc023049ace3091de85  public-packages/devtools/checks/health/files.ts
4943c1baf52c9e6d866ee75b99ff77123ca68a37  public-packages/devtools/checks/health/options.ts
b2c9c0a11978f0d56f525ae80184ebd31046c2b2  public-packages/devtools/checks/health/project.test.ts
708af3578eaee45790bc1fed3d1c211794d30267  public-packages/devtools/checks/health/report.ts
460ddc277de8bda62afa2cb52dd021d4bf2af33b  public-packages/devtools/checks/health/repository.test.ts
713e7c73bed87f7360fb1b37e12794c378ec996c  public-packages/devtools/checks/health/result.ts
ba2c9af71a464cc47f92e35f7edd0829da4eb81e  public-packages/devtools/checks/health/source.test.ts
f79a91b4ee222a8c034a947fe7d2f19b9a3e5cba  public-packages/devtools/checks/health/source.ts
94c73bf7b67f6a6c99c7a161f1a5a4548b5169ab  public-packages/devtools/checks/health/todos.ts
8b56e023020b984c8bdcf2be4d23569b3a59aaef  public-packages/devtools/checks/health/turbo.test.ts
e12bc66cbf81acf23ace732f087195b296640f9e  public-packages/devtools/checks/health/turbo.ts
dce9f5bfc60a5dae3b926cc17bcdcff7fe91408b  public-packages/devtools/checks/health/unused-css.test.ts
f7263ff651df51d3dbd946ec6eae0ee205df7de8  public-packages/devtools/checks/health/unused-css.ts
2fa39551b24319d161676e353ebf4764e340fe6b  public-packages/devtools/checks/kebab-folders/cli.test.ts
01d29bdee0c6a107662830be83a6b51220e88607  public-packages/devtools/checks/kebab-folders/cli.ts
3b2109c25a2b8fee4bb1828528d73d14182f5925  public-packages/devtools/checks/links/check.test.ts
7547b0ce0ba8bbdcc2e527c6f1e5c58b734c921e  public-packages/devtools/checks/links/check.ts
4cc3bcbdd1cd7c9e91901c7fda7a9f36a5ba99ea  public-packages/devtools/checks/links/discover.ts
e1de06ac6826b7b77e009ee873539f398110194b  public-packages/devtools/checks/links/link-fixes.test.ts
4e53dc06de489512837f35c55005bc090a096717  public-packages/devtools/checks/links/link-fixes.ts
be931e222cdff51beb3f88be7a562db5162a0700  public-packages/devtools/checks/links/markdown-links.test.ts
84f5cbeff605a89e2283d5fc590b937215bc75f1  public-packages/devtools/checks/links/markdown-links.ts
0d142d81cc127890148b384479a9a97b3a751aa2  public-packages/devtools/checks/links/registry.ts
e802350e360179f7a3ffefb861dfd59726c6d758  public-packages/devtools/checks/links/unused-docs.test.ts
55c2d0c02b77546bc10dd78af0a91629cfcd17a8  public-packages/devtools/checks/links/unused-docs.ts
c4925c354e895f49e6d0d18873a11298e1d918bb  public-packages/devtools/checks/preview.ts
9cd8d4322fe73160f8989047e4a79fcbe6a82c42  public-packages/devtools/checks/security/audit.test.ts
bedfcde4e55da27c5eec8065f0f25de9049bec38  public-packages/devtools/checks/security/audit.ts
f46892ef3ca2f67d480798dbc705b386073682f4  public-packages/devtools/checks/security/files.ts
d9928efe6d988b9198aca3942ff7dd0b3409275d  public-packages/devtools/checks/security/pack.ts
de5804de82633c2567efabd65f3383179d21e929  public-packages/devtools/checks/security/policy.ts
5e252d0f2cc558a1dcaf09169651f13ef295165d  public-packages/devtools/checks/security/rules.ts
4af9d24dfe998e3b4577b35bee0f7b9e861b4352  public-packages/devtools/checks/security/runner.ts
62c6b834fd473177131e205ddf4f68150c4071e7  public-packages/devtools/checks/security/scanners.ts
d641ddf645aeb6eaafcdcb2605601394872e8725  public-packages/devtools/checks/security/tools.test.ts
912d807892239d9672fb7ecf63175109174b6d44  public-packages/devtools/checks/security/tools.ts
63508e90ac972a26395ad5ea83fb4cd8947bacb3  public-packages/devtools/cli/index.test.ts
264634c1f464437204c834c702bdc7519499ee6e  public-packages/devtools/cli/index.ts
a0ddf4b761f071bdc57ac09f19c5753d7705c222  public-packages/devtools/cli/register.ts
7be931e06629cf8afd6dfd9a10972036b243e5ea  public-packages/devtools/generators/design/validate.ts
01973dd98cdc772ee66ae67eccfc96cde45d3569  public-packages/devtools/mystudio/pack/client-commands.mjs
731d619c43117c576632a8d19ac404b503b8fb56  public-packages/devtools/mystudio/pack/npm-packages.node-test.mjs
a9531a566f2cdb7746f7c771b281c53b0856d1ac  public-packages/devtools/package.json
35375ade72172b42313fbe889c1825bde4eef89f  public-packages/devtools/repository/pr/affected.ts
0598ad8b383b7429e6e7b35f3be2985d336d3368  public-packages/devtools/repository/pr/staged.ts
350ff176ea1ba21551f9d8eecce5c94d7def5e9c  public-packages/devtools/shared/cli/commands.ts
31e39bfaec83c3dfae663ad0d5cbd27360ce2691  public-packages/devtools/shared/cli/help.ts
9d315a37ecbd54426701e5403cb4880e128dc714  public-packages/devtools/shared/cli/output.ts
cb7990390b70d6c6510f23328345e576356b8410  public-packages/devtools/shared/cli/run.ts
7cce263895d5f1411ab9c48281c04c685aeb893b  public-packages/devtools/shared/repository/repository.ts
4e5524ec9a9050e51992dd21c85a7e1a15730e4a  public-packages/devtools/tsdown.config.ts
17d8650d4e7b16ba9736ecaef2c7a0630dafe55c  public-packages/devtools/vitest.config.mts
38a97f9523ba8970791bb83824342c93441c3cd1  repo-cli.json
1f0bc8dcc2812e7af80ae2982144d9f2d5a3fb38  turbo.json
e41c1ee6c246deebd18f052892c837d4166c84f4  .changeset/curly-tips-lay.md
55914d61640e06dd025b3c0fe4a0de3658d0e973  public-packages/devtools/docs/npm.md
ff8405ffdb5e4d47678f53d2a6be8fd82852a5af  public-packages/devtools/agents/skills/run-check.ts
bda9deadab91f3e81263a50ec98ac8253fd5a002  public-packages/devtools/agents/skills/run-check.test.ts
288a67d5d5a99715dfc35a978598aa56e72eb79c  public-packages/devtools/checks/health/accessibility.ts
b66e08d0247130eb1a35559760a1aa7585aab95d  public-packages/devtools/checks/health/accessibility.test.ts
5614e4ec318db24c4210bc4598d70201d277f290  public-packages/devtools/checks/health/environment.ts
c1c6bbdab2bf3da4b87b783612c3cd9060c2f0c2  public-packages/devtools/checks/health/environment.test.ts
a2047583e5c5f02c0390a8c800ef4e0c89491bd3  public-packages/devtools/checks/health/licenses.ts
8762dd1ffb8c9d8c448935c08b9b752b7670986e  public-packages/devtools/checks/health/licenses.test.ts
b6b5a6d12acf5d5877abed28fa229bcc2abdfd6f  public-packages/devtools/checks/kebab-folders/apply.ts
4b36892e970b439efcab4d7a9bc39673b421bb7b  public-packages/devtools/checks/kebab-folders/apply.test.ts
e8d2d46040a5d5d8e728b1d95256bad385fc668a  public-packages/devtools/checks/kebab-folders/plan.ts
20e1ac5f2b990406600a2dd06872de26a397b7b5  public-packages/devtools/checks/kebab-folders/plan.test.ts
003764ae92cfa038a615b1200cae203107c3a36b  public-packages/devtools/checks/kebab-folders/rewrite.ts
ea6c311347e6950ff380aac9d3ffd6adf5bac0fb  public-packages/devtools/checks/kebab-folders/rewrite.test.ts
4fd36c2c9482d445c2d76eb25f65b6e85b20ae4c  public-packages/devtools/checks/links/heading-anchors.ts
f187a76094fd25e0912fbc79a0fde583ff4ad885  public-packages/devtools/checks/links/heading-anchors.test.ts
8fff5d798c44f1faac3a4e240816304d03a25a84  public-packages/devtools/checks/links/parse-links.ts
c752b33bdeb865810cb3a7d9265ec7460e2b8172  public-packages/devtools/checks/links/parse-links.test.ts
850bd731b7f0eec23e66016e9b68ace7f8c7c83e  public-packages/devtools/checks/lint/file-batches.ts
62ae6fe59581886fcb5717eb4109241e1f679309  public-packages/devtools/checks/lint/file-batches.test.ts
f95ff491a814f4987efd2ddc64fdfd6aebfcc916  public-packages/devtools/checks/lint/staged-files.ts
a42de03ceefbcb1d41424ea218c12e07110733a3  public-packages/devtools/checks/lint/staged-files.test.ts
5c3d5f646d52dc49b58f0aecff04b6d8789359c6  public-packages/devtools/checks/security/report.ts
afc9a615a24d4ca09f7b5898771cfd00f44ec9f2  public-packages/devtools/checks/security/report.test.ts
4c61e99dc55ab3f51e33a667cea56ae49a959d15  public-packages/devtools/checks/security/scan.ts
d5df1fb15d83639c895b0e0364f71a290f174d9e  public-packages/devtools/checks/security/scan.test.ts
```

</details>

## Design

The public flow stays `devtools check <name>` → existing router → one executable → domain logic → existing reporter or child status. A flat file owns Commander options, CLI-only validation, output selection and process status. Domain files own reusable work. An existing small adapter that already does this stays where it is.

| Area | Target ownership | Boundary |
| --- | --- | --- |
| Dispatch | `checks/cli.ts`, `checks/preview.ts` and `cli/register.ts` stay in place | Preserve host aliases, staged fallback, the caller directory for kebab-folders and the TS/JS module paths. |
| Health | Add `checks/health/{accessibility,environment,licenses}.ts` | Existing `result.ts` owns status and collection. Existing parent owns summary writes. |
| Lint and staged checks | Add `checks/lint/file-batches.ts` and `checks/lint/staged-files.ts` | Share only the repeated batching algorithm. Keep selection and error handling local to each command. |
| Markdown links | Keep the local validator in `checks/links/markdown-links.ts`. Add `parse-links.ts` and `heading-anchors.ts` alongside it. | Parsing and heading generation are independent of disk and network access. Preserve the existing import surface for consumers. |
| Security scan | Add `checks/security/scan.ts` and `checks/security/report.ts` | Separate the scan result from rendering. Keep existing audit, policy, scanners and tool bindings intact. |
| Skills | Add `agents/skills/run-check.ts` | One execution path for both CLI callers. Keep flag validation and the exported `runSkills` adapter in `checks/check-skills.ts`. |
| Folder renames | Add `checks/kebab-folders/{plan,rewrite,apply}.ts` | One read-only plan feeds both preview and execution. Only apply mutates files. |

**Storage and validation** — No new configuration, persisted schema or cache. Keep `repo-cli.json`, generated manifests, Git selection, report paths, JSON shapes, secret redaction, path checks and backup behavior unchanged. The only planned changes outside `checks/` are a skill execution module beside its existing owner, tests, package documentation and release metadata.

**Open decisions** — No product decisions block the refactor. The staged-routing issue has its own acceptance test above. If extracting a helper requires changes to a command contract, stop that extraction and document the reason separately.

## Steps

Run each numbered set independently. For a new module, add the direct test before the file exists and verify the missing import or export. Characterization tests on existing behavior should pass before moving code. Never change expected CLI behavior merely to obtain a failing test. After each slice run `pnpm --filter @mystudio/devtools typecheck` and `pnpm exec biome check` with that slice's explicit changed paths. Check the actual number of test files selected.

### Step 1 — Protect the dispatcher and host scripts

**Paths** — `checks/cli.test.ts:10–65` and `cli/index.test.ts:15–63,164–190`. Read `cli/register.ts:25–100,228–243`, `shared/cli/help.ts:12–45` and `root/package.json:19–76,99–117,184`. Keep production routing unchanged.

**Uses and provides** — `commandGroups(): readonly CommandGroup[]` after registration, live help and the host manifest provide the cross-check. Do not copy all command names into another production list.

1. **P1.1** Add a test-only script classifier for the real `devtools check <name>` form, including `pnpm exec`, bare `check`, options, nested commands and the staged-only arguments. Prove a synthetic `devtools check made-up` is rejected. Use `check docs format`, `check --precommit`, `check biome` and `check scripts` as positive controls. The old regex misses the synthetic typo. Explicitly classify staged aliases independently from ordinary named routes.
2. **P1.2** Compare the discovered flat entries, grouped exceptions and help descriptions to the registered check group. Fail for a missing description, duplicate route or accidentally public `staged` name. Retain the existing per-entry help test. Check `--help`, `help check boundaries`, an invalid name and a forwarded argument containing spaces. Test the implicit default via `check --list`. Do not invoke real staged writers.
3. Run `pnpm --filter @mystudio/devtools exec vitest run checks/cli.test.ts cli/index.test.ts`. Confirm the group still has the observed 35 named routes, including the existing conventions entry, and the staged fallback remains separate. Derive the expected set dynamically for future commands.

**Accept when** — The new tests reject the synthetic typo, cover the actual script shape and pass without a production diff. No second route registry is introduced.

### Step 2 — Move health collectors and share file batching

**Paths** — `checks/check-{accessibility,env,licenses}.ts` in full, `checks/health/{project,dependencies}.test.ts`, `checks/check-health.test.ts` and the new health files from the design. Then `checks/check-docs.ts:54–76`, `checks/check-lint.ts:44–66`, `checks/check-staged.ts:24–60`, their tests and the two new lint files.

**Uses and provides** — Move `accessibility()`, `environment(schema: string, example: string)`, `checkEnvironment()`, `licenses(groups: Record<string, { name: string }[]>)` and `checkLicenses()` with their existing `Check` results. Introduce `fileBatches(files: readonly string[]): Generator<string[]>` and `stagedLintFiles(directory: string, paths: string[], tool: string): string[]`.

1. **P2.1** Point the environment and license unit cases at `health/environment.test.ts` and `health/licenses.test.ts`, moving each relevant case once and retaining unrelated cases in the current suites. Add `health/accessibility.test.ts` for sorted accessibility findings, unrelated diagnostics and a failed tool without matching diagnostics. Cover absent environment configuration, missing bindings and unreviewed licenses. Run the health tests to see the unresolved imports, move the functions and leave the flat entries calling `runHealthCheck`. Stub tool output. Never read real environment values.
2. Run `pnpm --filter @mystudio/devtools exec vitest run checks/health/ checks/check-health.test.ts`. Confirm advisory, skipped and incomplete outcomes, single parent report, hidden results directory and the shared source scan still work.
3. **P2.2** Add `checks/lint/file-batches.test.ts` for 0, 1, 100, 101 and 201 inputs. Expect no empty batch, original order, 100/100/1 for 201 and an unchanged input. In `staged-files.test.ts` use the fixture manifest, deleted files, spaces and `[draft].mdx`. Extract the existing `lintFiles` filter to `stagedLintFiles`. Share raw slices only. Apply `./` for Biome or `:` with `--no-globs` for Markdown at the call site.
4. **P2.3** Simulate failures in the first of two batches. Assert affected lint returns immediately, staged lint aborts through its existing error path, and docs formatting continues while retaining a nonzero exit. Preserve write exclusions for catalogs, explicit snapshot selection and no-write staged commands. Do not touch `check-staged.ts`'s conventions imports, task branch or task choices.
5. Run `pnpm --filter @mystudio/devtools exec vitest run checks/lint/ checks/check-docs.test.ts checks/check-lint.test.ts checks/check-staged.test.ts checks/check-verify.test.ts`. Inspect the staged-file diff specifically for accidental changes outside selection and batching.

**Accept when** — The three health commands contain no inspection logic, tests no longer import their entry files for collectors, the three loops share one batching implementation and all command-specific failure policies remain intact.

### Step 3 — Separate Markdown parsing from local validation

**Paths** — `checks/links/markdown-links.ts:1–543`, new `checks/links/{parse-links,heading-anchors}.ts` and same-basename tests. Verify `checks/links/{check,link-fixes,registry,unused-docs}.ts` and the callers above. Keep the existing path for external callers.

**Uses and provides** — `parse-links.ts` owns `LinkOccurrence`, `LinkDestination`, `extractLinks` and `extractLinkDestinations`. `heading-anchors.ts` owns `headingAnchors(content: string): Set<string>`. The existing `markdown-links.ts` module owns `DocIssue`, path resolution, inbound selection and local validation. Import and explicitly re-export the moved public names from the existing functional module. Keep `LinkOccurrence` internal to this domain.

1. **P3.1** Before extraction, add a mixed Markdown fixture with CRLF, code fences, a balanced URL, duplicate definitions, an encoded filename and a duplicate heading. Assert exact occurrence indices, destination spans via `source.slice(start, end)`, unchanged ambiguous definitions and correct anchor suffixes. Run existing tests, then import the new pure modules directly from their new tests and confirm they are missing.
2. **P3.2** Move lines 13–396 and 397–441 by responsibility, including their private helpers. Keep matching and ordering unchanged. Avoid reverse imports into the validator. Preserve the replacement override map, root containment, symlink checks, reference errors and external-request defaults. Leave `link-fixes.ts` intact.
3. Run `pnpm --filter @mystudio/devtools exec vitest run checks/links/ agents/skills/changes.test.ts agents/skills/docs.test.ts generators/design/` and `pnpm check:links`. Include existing stale-plan, interrupted-write rollback, duplicate-anchor and unsafe-target tests. Use stubs for HTTP.

**Accept when** — Parsing and heading tests run without filesystem setup. Local link findings retain file, line, message, rule, severity and URL. Existing callers compile with unchanged imports and preview/apply fixture results agree.

### Step 4 — Separate execution from output for security and skills

**Paths** — `checks/check-security-scan.ts:11–139`, new `checks/security/{scan,report}.ts` and matching tests, `checks/check-security-scan.test.ts`. Then `checks/check-skills.ts:16–155`, new `agents/skills/run-check.ts` and `run-check.test.ts`, `checks/check-skills.test.ts`. Keep `agents/skills/cli.ts:85–91` and `shared/cli/output.ts:25–31` as callers.

**Uses and provides** — Introduce `scanSecurity(root: string, options: ScanOptions, policy: SecuritySettings)` with the current return fields. Use `ScanOptions = Selection & ToolOptions & { audit?: boolean; strict?: boolean }` and `SecurityReport = ReturnType<typeof scanSecurity>`. Import `SecuritySettings` from `shared/settings.ts:13`. Use `printSecurityReport(report: SecurityReport): void` for the existing text formatter. For skills, move `SkillOptions` and `checkSkills(values: SkillOptions): Promise<number>` with its selection, repair and reporting helpers.

1. **P4.1** Test the new scan import with synthetic clean, warning, strict warning, error and incomplete inputs. Verify 0/1/2 precedence, missing input handling, redaction, no raw file contents in serialized reports, and no audit or online lookup unless requested. Stub external tools. Confirm the missing module failure. Move the scan and text formatting separately. Keep policy defaulting limited to `undefined`, preserve invalid-policy failures, and leave Commander, `writeCommandReport` and exit assignment in the entry.
2. Assert exactly one parseable JSON output for the existing `--json` path, preserved global output handling and a text cap of ten findings per rule. Run `pnpm --filter @mystudio/devtools exec vitest run checks/security/ checks/check-security-scan.test.ts cli/index.test.ts`.
3. **P4.2** Test the new skills module for an empty affected selection, unknown ownership, warnings under strict mode and preview without writes. Confirm the missing export, then move the work from `check-skills.ts:62–68,93–146` to `agents/skills/run-check.ts`. Keep argument conflicts, help handling, safe error output, `runSkills` and the main guard in the flat command. Keep dynamic audit loading relative to the new file. Do not duplicate validation logic.
4. Run `pnpm --filter @mystudio/devtools exec vitest run checks/check-skills.test.ts agents/skills/` and `node --test public-packages/devtools/checks/check-skills.node-test.mjs`. Check the same fixture through `check skills` and `skills validate`, including an invalid root and a no-write fix preview.

**Accept when** — Exits, error streams and JSON keys match the baseline. Both skills routes use one execution path. Importing the skill entry remains silent. No scanner, rule, output capability, network default or automatic repair policy changes.

### Step 5 — Isolate the folder renamer's write boundary

**Paths** — `checks/kebab-folders/cli.ts:27–293`, `cli.test.ts:9–50` in that folder, new `plan.ts`, `rewrite.ts`, `apply.ts` and colocated tests.

**Uses and provides** — Introduce `buildRenamePlan(root: string, search: string, entryFile: string): RenamePlan`, `rewriteSource(source: string, file: string, context: RewriteContext): string | null` and `applyRenamePlan(plan: RenamePlan): void`. Retain the current plan items `{ directory, destination, nextName }` and edits `{ file, next }`. The context carries the two existing name maps and root prefixes.

1. **P5.1** Extend the CLI fixture with nested directories, case-only names, a skipped directory, an occupied destination, a relative dynamic import and a Markdown reference. Pin current behavior before moving code. In pure rewrite tests assert unchanged text returns `null` and package specifiers are preserved. In plan tests assert child directories precede parents and conflicting destinations fail before writes.
2. **P5.2** Extract the current path transforms and read-only planning first. Pass `import.meta.filename` from the CLI so the original entry stays excluded. Keep caller-relative arguments, default search root and traversal exclusions. Log counts from the same plan used by apply. Keep all writes in `apply.ts` in the existing order, including case-only temporary renames. Preserve existing error behavior. Do not broaden the regexes or add a new rename mode.
3. Run `pnpm --filter @mystudio/devtools exec vitest run checks/kebab-folders/`. In disposable fixtures compare file bytes and paths before and after preview, then apply, verify expected references and run a second preview. Require zero further edits on the successful fixture.

**Accept when** — Preview writes nothing. Occupied destinations do not modify references. Apply changes only expected fixture paths. No new blanket lint suppression is introduced. Mid-write rollback for this command remains a separate enhancement.

### Step 6 — Verify the package and document the pattern

**Paths** — `README.md` under Command layout and Checks and verification, `CATALOG.md` generated check table, `mystudio/pack/client-commands.mjs:35–60,94–103` and `root/.changeset/`. Inspect `package.json`, `tsdown.config.ts` and `mystudio/pack/npm-packages.node-test.mjs:191–206,394–445`. No change to public exports or build configuration is expected.

**Uses and provides** — The existing package build emits each leaf by path. The source and built bins should expose the same names, descriptions and help. Run the package rehearsal without publishing.

1. **P6.1** Extend the temporary installed-client test to request `check --help` and representative `--help` for moved domains. Assert that the existing sample still receives `--flag` and `a b` as separate arguments. Build, run the comparison below and verify no test file becomes a command. Missing files, missing descriptions or stale generated rows must fail the check.
2. **P6.2** Update the README folder map, including the existing `security/` folder, and explain when to keep a wrapper inline. Confirm `pnpm check:catalogs`. If generated output changes unexpectedly, find the cause before regenerating. Avoid touching unrelated in-progress docs or generated blocks. Because these implementation changes ship in the Devtools distribution, use `pnpm changeset` for a dedicated `@mystudio/devtools` patch and verify its scope. The planning document alone needs no changeset.
3. **P6.3** Run the table below. Run one long check at a time after edits stop. Inspect counts, failures and command exit codes. Compare changed files against the starting working tree, including any newer edits by others. Record the exact result for each gate. A missing dependency or offline registry leaves the corresponding gate open.

```sh
pnpm --filter @mystudio/devtools build
node --input-type=module <<'JS'
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
const help = (entry, ...words) => execFileSync(process.execPath,
  ["public-packages/devtools/" + entry, "check", ...words, "--help"],
  { encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } })
for (const words of [[], ["health"], ["links"], ["skills"], ["security-scan"], ["kebab-folders"]]) {
  const source = help("cli/index.ts", ...words)
  const built = help("dist/cli/index.js", ...words)
  assert.match(source, /Usage:/)
  assert.equal(built, source)
}
JS
```

**Accept when** — The built CLI and source agree, installation tests pass, the README matches the final layout, the diff is scoped, and verification evidence is recorded. Keep deployment and publication outside this work.

## Verification

Verification used Node 26.13.1 and pnpm 12.30.1 in the existing checkout at `64dc74aa4`. The table records the implementation runs.

| Gate | Command or procedure | Result |
| --- | --- | --- |
| Focused suites | Repeat the Step 1–5 commands. Confirm every selected file ran. | Passed. Routing 105, health 32, lint and staged 30, Markdown and consumers 92, security and skills 217 (six timeout retries passed serially), folder renames 8. Both Node skills route tests passed. |
| Types and lint | `pnpm --filter @mystudio/devtools typecheck` and `pnpm lint` | Passed. Devtools typecheck and root Biome passed. Root Biome reported 3 warnings and 112 informational findings. |
| Public package boundaries | `pnpm check:boundaries`, `pnpm check:imports`, `pnpm check:circular`, `pnpm check:exports` | Passed. Boundaries, imports, circular imports and exports passed. |
| Documentation | `pnpm check:docs`, `pnpm check:links`, `pnpm check:catalogs`, `pnpm check:skills` | Passed. All docs tasks passed, no broken local links, 13 catalogs current, and 23 skills and 185 documents checked with zero errors or warnings. |
| Source and built CLI | Step 6 build and help comparison. Preview `pnpm check --list`, `pnpm verify --list` and `pnpm check:health --list` against the original graph. | Passed. Devtools built, all six help comparisons matched, and all three task previews matched the baseline. |
| Package rehearsal | `node --test --test-name-pattern='@mystudio/devtools' public-packages/devtools/mystudio/pack/npm-packages.node-test.mjs`. Confirm the Devtools consumer actually ran. | Passed. Corrected two existing npm README links to point to their repository sections. The sandboxed install could not resolve the public registry. The network-enabled retry passed both the archive and standalone consumer tests. |
| Release metadata | `pnpm verify:changeset` and `pnpm changeset:status` | Passed. Devtools patch generated. Changeset coverage and status passed. |
| Full Devtools tests | `pnpm test:cli` once after all edits. The full suite includes existing conventions coverage. | Passed. 128 files and 979 tests. |
| Repository checks | `pnpm verify` once at the end. This excludes the Devtools suite. Inspect `git diff --check` and scoped staged and unstaged diffs separately. | Open. `pnpm verify` stopped after 15 of 21 tasks passed because `check:conventions:affected` reported three existing filename errors. The dependency audit and security scan passed. Independent reruns passed the design check, 13 affected typecheck tasks and 4,464 unit tests in 731 files, with 4 tests skipped. |
| Browser and feature checklist | No Studio feature or browser flow changes. If a separate fix changes behavior, document and test that change under its own scope. | Not applicable |

The three filename findings are in `packages/assistant/src/companion/useFeatureTips.ts`, `public-packages/ui/src/collections/scroll-process/orbit/useOrbitScroll.ts` and `public-packages/ui/src/portfolio/sections/ExperienceItem.tsx`. All three match the starting commit.

Scoped staged and unstaged whitespace checks passed. The full staged check reported whitespace in `mystudio-studio-docs.patch` and `patches/mystudio-dtcg-figma.patch`. The excluded conventions files and staged conventions block matched the starting snapshot. Other work was staged during the session and that staging was preserved.

## Risk and rollback

| Risk | Detection and recovery |
| --- | --- |
| A helper is registered as a command or disappears from npm | Compare direct, routed and built help. Undo just the offending extraction and its imports. Keep the existing entry names. |
| A staged task reads the working tree or changes the index | Use opposite staged and unstaged fixture contents and compare the fixture's Git tree before and after. Distinguish the existing routing defect from new failures. |
| A finding is hidden, an exit changes or private data leaks | Check synthetic fixtures and both output streams. Restore the affected reporter or collector together with its caller. Never attach raw logs to evidence. |
| Markdown edits or folder moves target unintended files | Stop on a changed path, collision or unexpected write. Recreate disposable fixtures. Link repairs have backup handling. Folder moves currently write references before renaming and can partially apply on I/O failure. |
| Another developer changes a shared file during execution | Refresh only the affected findings. Revert only this slice's own hunks and new files. Never reset, clean or restore the whole checkout. |

Each slice is independently reversible. Keep the previous green slice and its tests. There are no migrations or production data changes. No commit, push or release is authorized by this plan.

## Execution checklist

- [x] **P1.1** Cover current root script syntax and reject an unknown check.
- [x] **P1.2** Verify the route set, descriptions, argument forwarding and staged fallback.
- [x] **P2.1** Move and test the three health collectors.
- [x] **P2.2** Extract and test file batching and staged lint selection.
- [x] **P2.3** Verify each command's failure, path and write behavior.
- [x] **P3.1** Pin Markdown occurrences, edit spans and heading behavior.
- [x] **P3.2** Split parsing and headings from local validation and rerun consumers.
- [x] **P4.1** Separate security scan execution and reporting while preserving redaction.
- [x] **P4.2** Extract the shared skills check and verify both entry points.
- [x] **P5.1** Cover rename planning, collisions, exclusions and rewrites.
- [x] **P5.2** Isolate rename writes and verify preview, apply and repeat behavior.
- [x] **P6.1** Verify source, built and installed command behavior.
- [x] **P6.2** Update the package guide and check the catalog and patch changeset.
- [ ] **P6.3** Record the verification table and review the final diff.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
| P1.1 | Node 26.13.1 and pnpm 12.30.1. Both routing suites passed 105 tests, including current aliases, positive controls and rejection of a synthetic unknown command. |
| P1.2 | The same suites compared 35 discovered routes and descriptions to live help, exercised the staged --list fallback and forwarded the flag and space-containing argument as two arguments. |
| P2.1 | Three tests first failed on missing health modules. The health suites then passed 32 tests in 11 files including skipped, advisory and incomplete outcomes and a single parent report. |
| P2.2 | Both helper suites failed on missing imports before extraction. All six lint and command suites then passed 30 tests, including batch boundaries and literal staged paths. |
| P2.3 | All 24 pre-extraction command tests passed. The final focused run passed 30 tests, including all three first-batch failure paths. Staged conventions imports, branch and argument choices matched the original bytes. |
| P3.1 | The 11 characterization tests passed before extraction. Direct imports then failed for the two missing modules. The tests pin CRLF occurrence positions, source slices, duplicate definitions and heading anchors. |
| P3.2 | The full focused selection passed 92 tests in 9 files. The local validator keeps the existing imports, and pnpm check:links reported no broken Markdown links. |
| P4.1 | The two security module suites initially failed for missing imports. Scan and CLI tests retained exit precedence, redaction, local defaults, report schemas and the text cap. The combined P4 selection passed all 217 Vitest cases across the main run and six serial timeout retries. |
| P4.2 | The direct run-check suite initially failed for the missing import, then passed its four cases. Both Node route tests passed after extraction, including invalid root and no-write preview. Devtools typecheck passed and scoped Biome checked 10 files. |
| P5.1 | CLI characterization passed before extraction and missing pure modules failed as expected. Final run passed 8 tests in 4 suites, covering collisions, exclusions, plan order and dynamic and Markdown references. |
| P5.2 | Fixture bytes survived preview and collision, planned writes applied, and repeat preview found zero changes. Direct apply covered temporary case-only rename. The existing CLI case-only collision on this filesystem was reproduced and preserved. |
| P6.1 | Devtools built successfully. All six source and built help outputs matched byte for byte, and all three task previews matched the baseline. The network-enabled package rehearsal passed both the archive and installed-client tests with unchanged argument boundaries. |
| P6.2 | Updated the package guide. pnpm check:catalogs checked 13 with no updates. Generated the Devtools-only patch with pnpm changeset. verify:changeset and changeset:status passed. |
