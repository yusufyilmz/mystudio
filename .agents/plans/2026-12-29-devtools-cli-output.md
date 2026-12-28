# Devtools CLI output implementation plan

**Goal** — Give every `devtools` command the same output controls. Make terminals readable by default, pipelines predictable and agent output concise.

**Status** — Ready for implementation. No production changes have been applied. The baseline and exploratory tests below ran in a disposable copy.

**Scope** — The public `@mystudio/devtools/logger` entry, the source and built `devtools` binary, its nested commands, host-only routes, help, tests and docs. Keep existing no-flag behavior, data schemas, command actions and exit statuses. Exclude app/server logging, unrelated scripts invoked directly with Node, new telemetry, new dependencies and changes to report files on disk.

**Related work** — The existing skills inventory, conventions checker, security scan, Figma diff and lookup already have machine-readable results. Extend those contracts. This is a new plan with no predecessor to retire.

**Starting point** — MyStudio `main` at `dfa83dcf4d4d` on 2026-12-29. The working tree includes staged edits to the router, tests, skills, security scan, README and catalog. The fingerprints reflect the working files. Preserve staged and unstaged work, including anything added since this snapshot.

## Run in Codex

Open the MyStudio repository as the writable project. Give Codex this file with the instruction below. All commands in the plan run from the repository root unless noted.

> Implement this plan end to end in the current checkout. If the plan is external, copy it into .agents/plans/2026-12-29-devtools-cli-output.md first. Resume an existing copy without overwriting progress. Follow AGENTS.md, check the fingerprints, and use the execution checklist in order. Write failing tests first, implement the behavior, run verification and record evidence. Preserve unrelated work. Do not create a worktree, stage, commit, push or publish. Finish with the changed files, sample CLI output, test counts and any remaining blockers.

```sh
PLAN=.agents/plans/2026-12-29-devtools-cli-output.md
git status --short --branch
grep -E '^[0-9a-f]{40}  ' "$PLAN" | shasum -c --quiet
node --version
pnpm --version
```

Re-read changed files on a checksum mismatch. Adapt to newer code, preserving its behavior. Use Node 26 or newer and the repository's pnpm version. Track evidence with `node .agents/skills/create-plan/scripts/mark-task.mjs "$PLAN" --id P1.1 --evidence "…"` using the relevant ID and actual result. Refresh the affected fingerprints after each task. Leave blocked tasks open.

## Codebase findings

### Files read

Paths in this table and the implementation steps are relative to `public-packages/devtools/` unless identified as root paths.

| File and lines | Relevant behavior | Task |
| --- | --- | --- |
| `cli/index.ts` 1–14, `cli/register.ts` 32–212, `cli/mystudio-commands.ts` 8–31 | Commander uses positional options. Groups route on the first token. Standalone checks are discovered from filenames. Skills has separate dashboard and management routes. | P1.1, P3.1 |
| `shared/cli/commands.ts` 8–48, `shared/cli/run.ts` 7–48 | Forwarded commands pass unknown arguments to registered child processes. The runner inherits stdio. Other callers also use it to start external tools. | P3.1 |
| `shared/cli/help.ts` 46–83, `cli/index.test.ts` 13–116 | Custom root help, terminal styling, version, help forwarding and invalid input tests. | P1.1, P4.1 |
| `shared/logger/log.ts` 25–230, `shared/logger/console-ui.ts` 5–127 | Color detection is duplicated. The UI strips forced colors on pipes. The logger handles metadata and duplicate suppression. | P2.1 |
| `shared/logger/presentation.ts` 1–26, `shared/logger/index.ts` 1–9 | Public pretty flags and report helpers exist. The executable does not register them globally. | P2.1 |
| `lookup/commands.ts` 31–38, 68, 121–125, `lookup/repository.test.ts` 264–298 | Lookup defaults to compact JSON. Pretty mode shells out to jq. Two tests require that behavior. | P3.2 |
| `checks/check-lint.ts` 19–44, `checks/check-conventions.ts` 105–155, 232–270 | Bare lint format selects Biome. Conventions reports an array on stdout and progress on stderr. | P1.1, P3.2 |
| `checks/check-skills.ts` 25–49, 103–125, `agents/skills/report.ts` 59–79 | Fix mode rejects JSON. An empty affected selection currently prints text. | P3.2 |
| `checks/check-security-scan.ts` 63–82, `agents/skills/management-cli.ts` 133–159, `design/figma/cli.ts` 39–51 | These own native structured reports. | P3.2 |
| `agents/dashboard/cli.ts` 9–68, `checks/check-design.ts` 1–25, `checks/check-exports.ts` 9–32 | Some commands open a server, some use console directly, others use console UI. | P3.1, P3.2 |

### Contracts and excerpts

- `shared/cli/commands.ts:9` defines `Invoke = (args: string[]) => number`. The current skills help route runs two commands and combines their statuses.
- `shared/logger/log.ts:47` exports `supportsColor(stream: CliStream = process.stdout, override?: boolean): boolean`. Reuse it for each destination. `writeJson` at line 223 deliberately uses strict JSON. `safeStringify` at line 63 handles cycles, BigInt and Error for logs.
- `shared/logger/console-ui.ts:76` exports `createConsoleUI(category: string)`. Keep one-argument calls valid.
- `checks/conventions/check.ts:22` defines findings with `file`, `rule`, `message`, `severity` and optional `suggestion`. Do not invent missing line numbers.

### Patterns to follow

Use the disposable client, temporary PATH and executable stubs in `cli/client.test.ts:9–30, 82–113`. Test the CLI through its real subprocess boundary. Use fake streams in logger tests and restore environment variables after each case. Keep report transformations pure, as in `shared/logger/presentation.test.ts:1–41`.

### Callers and side effects

`rg -n 'createConsoleUI\(|addPresentationOptions|writeJson\(|--json|--pretty|--format' public-packages/devtools -g '*.ts'` found UI callers in checks, generators, setup, health, secret scanning and dependency checks. Editing only console UI misses direct console writes, process streams and delegated tools. Source uses `cli/index.ts`, published packages use `dist/cli/index.js`. The unbundled build excludes `mystudio/`. Keep generic code independent of those modules. Preserve catalog generation in `cli/catalog.ts`.

### Rules that apply

Root `AGENTS.md`, `docs/conventions.md`, `docs/architecture.md` and `docs/observability.md` govern testing, package boundaries and privacy. No imports from apps or internal packages. Do not add argv, environment snapshots, private dashboard URLs, prompts, tokens, raw errors or source excerpts to reports. Preserve existing redaction. Avoid global console or process stream monkey patches.

### Commands already run

| Check | Observed result |
| --- | --- |
| Node 26.13.1, Vitest 5.1.2 in a scratch copy, `node node_modules/vitest/vitest.mjs run shared/logger/presentation.test.ts cli/index.test.ts cli/client.test.ts` from the package | 44 existing tests passed in 3 files. |
| Five exploratory tests in scratch | All five failed before implementation. Recreate them in P2.1, P3.1 and P3.2. No scratch changes are required to use this plan. |
| `node public-packages/devtools/cli/index.ts check lint --help` | Confirmed bare `--format` means “Check formatting”. |

### Ruled out and unknown

Avoid adding options to dozens of independent parsers, invoking jq at runtime, parsing human diagnostics with regex, or buffering full build output. **Unknown** — changes since the snapshot and availability of dependencies in the execution checkout. Resolve through the freshness check and focused tests. Use local fixtures for external providers.

### Checksums

```text
8fedef318fcddcdc8622343d3aaaa178e8d6b6ec  AGENTS.md
89695a778f16d0e9194367a4f91feff462d99475  docs/architecture.md
27be78f27bc87bfc2a88933a3f6bf57c8aa6c98a  docs/conventions.md
76a0a746170a3811672e14d1ca7fd675798a9a8b  docs/observability.md
4255b599ec3605c6b8c0b5374870f06b32e9c1f6  docs/testing/manual-testing.md
774a0c0bf5d840ba9478e1c9641a9373303b212d  .agents/skills/create-plan/scripts/mark-task.mjs
1111286c432fb6411631f2686b9aa941d7cf1403  package.json
b6b01a7ea01f70d6917d6b513fb5c35a59c37828  public-packages/devtools/package.json
4e5524ec9a9050e51992dd21c85a7e1a15730e4a  public-packages/devtools/tsdown.config.ts
6dd65afc39e00b7c847e0d405cb2f7012d914d56  public-packages/devtools/README.md
59bdd944718921fb9fba41718ee348110347e38b  public-packages/devtools/CATALOG.md
64b483522e961b1abe49b4de00ec22e808007af6  public-packages/devtools/docs/npm.md
45ce217baa6322d6b0131bb60a5dd7805c2aa1e4  public-packages/devtools/cli/index.ts
dd53bdc33efa750a79a5ed1cf9bac86871953f36  public-packages/devtools/cli/index.test.ts
011590483be38f02c48a61c2b0015a95c6b4ea7e  public-packages/devtools/cli/client.test.ts
40ebf4febba3c5a3bcc503ea0d39159a31bf7714  public-packages/devtools/cli/register.ts
60194700de0f73ffc3f1a7f89ceb3cde0d010d51  public-packages/devtools/cli/mystudio-commands.ts
d3fc11af8560cfaf6cece39753d1e9d940c0316a  public-packages/devtools/cli/catalog.ts
f415ae6b076b79d1fbb0abf97411602e8e24b262  public-packages/devtools/shared/cli/commands.ts
ff96b8216993bd34d64260ef71af5b70558591ab  public-packages/devtools/shared/cli/help.ts
cb7990390b70d6c6510f23328345e576356b8410  public-packages/devtools/shared/cli/run.ts
c28f1046d1db763bbd026a7304cc1c5c96f5c1d4  public-packages/devtools/shared/logger/index.ts
30b5a7254351920336a9f3d9c9a8a5f8e2019300  public-packages/devtools/shared/logger/log.ts
e437225773715bcce65a80698a6ca1d10f0d49a0  public-packages/devtools/shared/logger/console-ui.ts
6254ccd6a061b62fcb1466781f0fa66938f2addf  public-packages/devtools/shared/logger/presentation.ts
7f3d1f7cf2dbd77afe5d3c0dbfd5796ca4fcb672  public-packages/devtools/shared/logger/presentation.test.ts
0da0685e54b3c3b15a6f2053e29c0d82770c5c5a  public-packages/devtools/checks/check-lint.ts
f7b9484cdc259cb96535128562b4fa5c0fe7c54f  public-packages/devtools/checks/check-conventions.ts
4402ab61bd24156c6af05f7b8762ee2948b281e7  public-packages/devtools/checks/conventions/check.ts
a11b4dbee811bbe2b628c7ed5958012cdc7d75b3  public-packages/devtools/checks/check-skills.ts
23f6b6f2ee75a75f83a8a73467d642b4a457f3dd  public-packages/devtools/checks/check-security-scan.ts
983d4364729f5ec45f62404eb9e48a9fa5fb471e  public-packages/devtools/checks/check-exports.ts
2c74cc15499164ae1f9454270c976ab628e0483e  public-packages/devtools/checks/check-design.ts
72a7eba6e251f136a10cb502ac0636e9e3c30e85  public-packages/devtools/lookup/commands.ts
bec9252ab9b78aebfe342870c53878ffa33eab48  public-packages/devtools/lookup/repository.test.ts
ffe96aafe2d4a28e2b0ffc054a3cb3b9b3f61c9a  public-packages/devtools/design/figma/cli.ts
5d7ea2289332eec2bf66fd210994199063124af4  public-packages/devtools/agents/skills/management-cli.ts
78c5f33c06b0750c7f4bb6134b16105042871340  public-packages/devtools/agents/skills/report.ts
744a7f073506ed6cb2c9946f2ee5b559747a7f11  public-packages/devtools/agents/dashboard/cli.ts
```

## Design

### Output contract

| Invocation | Expected behavior |
| --- | --- |
| No flags or `--format text` | Preserve the command's current default, including compact lookup JSON. Use color on supported terminals. Keep ordinary pipes clean. |
| `--format json` | One JSON document followed by a newline. Return native report data where available. Otherwise stream a single object with an `output` array of stdout lines and numeric `exitCode`. Keep stderr separate. |
| `--format ai` | No ANSI, badges, banners or decorative separators added by Devtools. Diagnostics become one line per finding plus a count. Keep other structured data as compact JSON. Stream ordinary tool text with ANSI stripped. No AI service calls. |
| `--pretty` / `--no-pretty` | Two spaces or compact JSON. New JSON mode defaults to indented on a TTY, compact on pipes. Text keeps existing layout unless explicitly compacted. AI always stays concise. |
| `--color` / `--no-color` | Force or suppress color for rendered output. With no override use terminal detection. Keep JSON piped to a file or jq ANSI-free even under ambient `FORCE_COLOR=1`. Only an explicit `--color` can opt a JSON pipe into display colors. |
| Legacy `--json` | Preserve existing schema, whitespace and uncolored behavior when used alone. Accept matching `--format json`. Reject explicit conflicts with `ai` or `text` on native routes before execution. |

Color precedence is AI mode, then `NO_COLOR` or `--no-color`, then explicit `--color`, then the automatic policy. Honor `FORCE_COLOR=0` and `TERM=dumb` in automatic mode. A pretty request alone never forces ANSI. Keep help and version readable as text and honor color controls. Machine modes for dashboard commands select terminal output. Reject explicit web-only options with a clear error before opening a server.

### Examples to lock down

```sh
pnpm exec devtools check conventions --format json --pretty
pnpm exec devtools --format ai check conventions --errors
pnpm exec devtools lookup Button --pretty --no-color
pnpm exec devtools skills list --format=json --no-pretty
pnpm exec devtools check lint --format --format=json
```

For a fictional finding, the JSON document remains an array.

```json
[{"file":"src/foo.ts","rule":"naming","severity":"error","message":"Rename file","suggestion":"bar.ts"}]
```

The same finding in AI mode should read as follows.

```text
src/foo.ts error [naming] Rename file -> bar.ts
1 error, 0 warnings, 0 info
```

For text-only tools, a failing stub printing two lines to stdout and a diagnostic on stderr produces the following stdout and exits 17. Keep the diagnostic on stderr.

```json
{"output":["failed","run test"],"exitCode":17}
```

### Ownership and flow

Parse display flags once before group selection. Pass typed options through the registered invocation to the command boundary. For native child modules, pass the resolved settings through a dedicated, validated child-only configuration, consumed at startup and removed before further subprocesses. Do not mutate the parent environment. Let each native command own the underlying data and exit status. Let the shared logger own rendering. Use one writer per stdout document. Separate per-call logger events from command reports. Do not mix newline-delimited logger events into an existing JSON response. No persistence, migrations, authorization changes or new configuration files.

## Steps

### 1. Parse options and protect forwarding

**Paths** — Add `shared/cli/output-options.ts` and `shared/cli/output-options.test.ts`. Integrate with `cli/index.ts`, `shared/cli/help.ts` and `cli/index.test.ts` at the locations above.

1. Write tests for `parseOutputArgs(argv: readonly string[]): { args: string[]; output: OutputOptions }`. Use optional fields `format?: "text" | "json" | "ai"`, `pretty?: boolean` and `colorEnabled?: boolean`. Leave unspecified flags undefined.
2. Assert identical routing before, between and after command names, including `--format=json`. Stop at the first literal `--` and preserve the remaining tokens exactly. For example, `check --format ai unit -- --format xml` leaves `check unit -- --format xml`. Test missing values, unsupported formats and conflicting display flags. Fail before spawning a child. Verify that a literal `--format` in `check lint --format` still selects Biome, including with a following file path or other options. Only consume a recognized format value there. For ambiguous paths named `json`, `ai` or `text`, pass the path after `--`. Use `--format=<value>` to disambiguate.
3. Run `pnpm --filter @mystudio/devtools exec vitest run shared/cli/output-options.test.ts cli/index.test.ts`. Observe failure before adding the parser. Implement it, document defaults in root help and rerun. Keep import-time catalog generation independent of process arguments.

**Accept when** — Tests pass, help advertises the controls, invalid global options cannot run an action, and ordinary positional/group dispatch is unchanged.

### 2. Unify logger behavior

**Paths** — Update `shared/logger/log.ts`, `console-ui.ts`, `presentation.ts` and the public barrel `index.ts` only as needed. Add `shared/logger/log.test.ts` and `console-ui.test.ts`. Keep the shared output type in the logger layer so it has no dependency on routing.

1. Reproduce the first two exploratory failures. A fake TTY must show distinct key and value colors. Stripping ANSI must reproduce the exact serialized JSON, including escaped quotes, backslashes, Unicode, numbers, booleans and null. A logger configured with `{category:"test", format:"json"}` calling `.warn({message:"missing", file:"a.ts", line:4})` must yield a parseable record with `level:"warn"`, `category:"test"`, `message:"missing"` and `metadata:{file:"a.ts",line:4}`. AI mode for an ANSI-wrapped warning must produce `test warn: missing` followed by a newline.
2. Run `pnpm --filter @mystudio/devtools exec vitest run shared/logger` and confirm failures. Extend `CliLoggerConfig` and `createConsoleUI(category, options?)` without breaking existing calls. Ensure format keys never appear in metadata. Preserve level, category, deduplication, stream overrides and formatting arguments. Avoid treating arbitrary payloads with a business field named `format` as logger options.
3. Replace duplicate color checks in `streamFor` with the shared policy. Render semantic messages and issue data before applying labels or colors. Cover `issue`, `details`, `diff`, `logSuccess` and `logStep`. Keep symbols and partial progress lines out of structured records. Use the existing strict `writeJson` with an optional display setting. Keep its default uncolored. Highlight serialized JSON tokens in process, preserving escaping and punctuation. Retain safe log serialization for circular values and BigInt.
4. Test TTY, pipes, custom streams, environment precedence, forced color, no color, escaped strings, repeated references and duplicate suppression. Rerun the same tests and the package typecheck.

**Accept when** — All stream tests pass. Stripping color is lossless, AI has no terminal escapes, and existing public calls still compile.

### 3. Cover every routed command

**Paths** — Update `shared/cli/commands.ts`, `cli/index.ts`, `cli/register.ts`, `cli/mystudio-commands.ts` and `cli/client.test.ts`. Add a focused `shared/cli/output.ts` for command output. Leave ordinary `shared/cli/run.ts` consumers unchanged.

1. Reproduce two more exploratory failures with client fixtures. Stub pnpm to print an ANSI-colored `failed`, its arguments on the next line, `diagnostic` on stderr and exit 17. Assert JSON matches the fallback example and AI stdout equals `failed\nrun test\n` without extra arguments. In a separate case verify forwarding of `--format other` following `--`. Stub `check lint --format --format json` and assert the child receives `exec biome format .` once. Run `pnpm --filter @mystudio/devtools exec vitest run cli/client.test.ts cli/index.test.ts` before and after the change.
2. Pass the options into `entry` through the registered commands. Keep inherited stdio in normal text mode. For structured fallback, use Node spawn and a UTF-8 line reader with backpressure. Incrementally serialize stdout lines using JSON escaping. Finish the array and write the actual exit status only on close. Do not cap or silently truncate logs. Keep stdin and stderr available, preserve prompts, and propagate launch failures and signals as nonzero results. If invocation becomes asynchronous, widen `Invoke` to `number | Promise<number>`, await actions, switch the root to `parseAsync`, and await both stages of skills help in order.
3. Exercise empty output, a final line without newline, multiline Unicode, a payload over 1 MiB, nonzero exits, stderr-only failures and unknown options. Verify group, host and standalone routes using help or fixtures. Never run real publish, setup, cleanup, install, Git hooks or remote operations as smoke tests.

**Accept when** — Every registered route accepts display options, streaming is bounded by the current line, legacy scripts still receive their arguments and a failed check never turns green.

### 4. Preserve native data and implement AI summaries

**Paths** — Use the native command files in the findings table. Update `lookup/commands.ts`, `lookup/repository.test.ts`, `agents/dashboard/cli.ts`, `shared/logger/presentation.ts`, `shared/logger/presentation.test.ts` and `cli/client.test.ts`. Prefer existing report builders and one explicit capability map over guessing from stdout.

1. Reproduce the final exploratory failure. With the standalone client fixture, compare parsed `lookup Independent` with `--format json --pretty --no-color`, compact JSON and AI. Assert equivalent data, unchanged token accounting and no ANSI. Compare `check --format=json conventions --path .` with the existing `--json` array. Use the command from step 3 plus `lookup/repository.test.ts shared/logger agents/dashboard/dashboard.test.ts` as additional Vitest filters.
2. For `check conventions`, `check security-scan`, `check skills`, `skills list` / `ls` and `figma diff`, use the existing report objects. Preserve arrays versus objects and valid failing reports. Apply native flags only to supported routes and before `--`. Avoid duplicate flags. For `check skills --fix`, retain the existing explicit `--json` conflict and use the text fallback for the new display modes. Ensure an empty affected selection returns a valid empty report in JSON mode.
3. Render lookup with the shared JSON formatter, replacing the private jq subprocess. Update the two jq-specific tests and help text. Preserve direct `lookup --pretty`, compact defaults, token budgets, errors and exit codes 2, 3 and 4. Test with jq absent. Preserve stdout data even when the command exits nonzero. On invalid native output, send a safe diagnostic to stderr and fail rather than treating corrupt JSON as a success.
4. In AI mode, render findings with available path, line, column, severity, rule, message and suggested fix. Include count totals, incomplete checks and actionable warnings. Keep ordering stable, omit missing fields and retain compact structured results for non-diagnostic commands. Test zero findings and multiline messages. Never include private raw engine data. For dashboard modes, select the terminal path and reuse the sanitized inventory or aggregate report. Test with disposable home directories and prove the server never starts.
5. Rerun the focused suite. Compare native results with existing fixture outputs, including failures, and confirm the registered `figma` passthrough commands do not accidentally receive `--json`.

**Accept when** — Existing report consumers can parse the same data, agent output is deterministic and concise, and no display flag changes an operation or bypasses a confirmation.

### 5. Document, build and verify

**Paths** — Package `README.md`, `docs/npm.md`, root `docs/testing/manual-testing.md` and a new root `.changeset/devtools-cli-output.md` for a minor `@mystudio/devtools` release. Refresh generated catalog entries through the owning generator only if exports or command descriptions change.

1. Document precedence, native versus fallback schemas, lint disambiguation, the `--` boundary, AI examples and the dependency-free replacement for jq highlighting. Update the manual checklist and contents with terminal commands, expected streams, actual results and failures. No browser route applies.
2. Run the verification table. Run long checks one at a time and inspect actual exit codes. Build before checking the installed-style entry. Run the full CLI suite once at the end. Separate unrelated failures from regressions using the original baseline. Review the diff and untracked files for scope and secrets.

**Accept when** — Source and built CLI output agree, wider failures are documented, and all required passing checks have evidence.

## Verification

| Check | Command or procedure from repository root | Result |
| --- | --- | --- |
| Package types and build | `pnpm --filter @mystudio/devtools typecheck` then `pnpm --filter @mystudio/devtools build` | Not run |
| Source and built smoke | Run the shell block below. Both paths must emit a valid uncolored JSON report. | Not run |
| Docs and generated files | `pnpm check:docs`, `pnpm check:links`, `pnpm check:catalogs`, `pnpm changeset:status` | Not run |
| Static and repository checks | `pnpm lint`, `pnpm exec devtools check conventions --changed`, `pnpm verify`. Also run `pnpm check:exports` and `pnpm check:imports` if changing exports. | Not run |
| Manual terminal check | Compare the five examples in a terminal and a pipe. Check distinct JSON key and value colors, readable spacing, `NO_COLOR=1`, AI output, stderr, statuses and old flags. Use the lint stub for its example. | Not run |
| Full CLI suite | `pnpm test:cli`. Record suite and test counts. | Not run |
| Studio browser tests | No app, page or browser workflow changes. | N/A |

```sh
set -eo pipefail
for bin in public-packages/devtools/cli/index.ts public-packages/devtools/dist/cli/index.js
do
  node "$bin" --help | grep -F -- '--format'
  node "$bin" check conventions --path public-packages/devtools/shared/logger --format json --pretty --no-color |
    node --input-type=module -e 'import { readFileSync } from "node:fs"; const s = readFileSync(0,"utf8"); if (!Array.isArray(JSON.parse(s)) || s.includes("\x1b")) process.exit(1)'
done
```

## Risk and rollback

The highest risks are consuming child flags, changing existing schemas, hiding failures, buffering long logs and accidentally starting dashboards. The parser, native comparisons, process stubs and dashboard fixtures cover these conditions. To undo, reverse only this work's hunks and new files, restore lookup's previous formatter and rebuild. Preserve other edits and the Git index. No database or infrastructure rollback is needed.

## Execution checklist

- [ ] **P1.1** Verify global parsing, help, passthrough, validation and the lint exception.
- [ ] **P2.1** Verify shared text, JSON and AI logger behavior, colors and serialization.
- [ ] **P3.1** Verify every command route, fallback streaming, stderr and exit status.
- [ ] **P3.2** Verify native schemas, lookup, concise findings and dashboard safety.
- [ ] **P4.1** Update documentation and release metadata, run the verification table and review the diff.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
