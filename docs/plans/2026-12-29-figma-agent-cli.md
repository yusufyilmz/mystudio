# Figma CLI for coding agents plan

**Goal** — An agent can inspect a Figma frame, generate reviewable React TSX, audit a library and preview layout or naming changes from the terminal. The plugin and CLI identify unused or archived component families, fit nested categories to their contents and generate identical TSX from equivalent inputs.

**Status** — 11 of 12 tasks verified. The CLI and both plugins are implemented and passed the package rehearsal. P5.2 remains open for the npm advisory audit. See [completion evidence](#completion-evidence).

**Scope** — Extend the existing `devtools figma` group in `@mystudio/devtools`. Keep both `@mystudio/figma` and `@mystudio/figma-to-tsx` usable in Figma. Deliver offline replay and TSX first, then audits, component cleanup and compact layout previews, then confirmed, reversible changes through the plugin. No new npm package, background service, automatic library publishing, component deletion or app migration.

**Related work** — [DTCG adoption](2026-12-29-ui-dtcg.md), [theme audit](ui-theme-audit-plan.md), [UI and Figma follow-up](https://app.notion.com/p/44531f7bdb56816e9163e0e3c258938d) and [existing plugin workflow](../../public-packages/devtools/README.md#figma-commands). This is additive. Existing tasks keep their owners.

**Starting point** — Branch `feat/shared-ci-actions-and-studio-updates` at `bc56a8b78f3482d28571720f0570ffff8021ab21`. Devtools owns this work. The working tree includes concurrent TSX generator, catalog packing, plugin panel, documentation and UI story edits. Preserve them. Recheck the working tree and the source hashes before editing.

## Codex prompt

```text
Implement docs/plans/2026-12-29-figma-agent-cli.md in this checkout. Read AGENTS.md and the plan first. Preserve existing work. Start at the first unverified task. Complete all 12 tasks. Start with snapshot → inspect → tsx using the current public-packages/devtools/design/figma/tsx implementation. Include figma clean with a Components review panel and figma compact (alias squash) with nested fit and repack. Keep cleanup reversible and require preview and confirmation. Keep both plugins working and reuse the same logic. Use parallel agents for the independent lanes after P1.2. Coordinate shared files through one owner. Write focused failing tests first. Run the broader verification table once at the end. Record evidence and leave blocked tasks open. Use fictional fixtures. Do not edit a live Figma file, stage, commit, publish or open a PR. Finish with runnable examples, test results and any remaining limitations.
```

## Codebase findings

Paths start at the repository root. In this plan `D` means `public-packages/devtools` and `F` means `public-packages/devtools/design/figma`. Line numbers refer to the planning snapshot.

### Files read

| File and lines | What matters here | Used by |
| --- | --- | --- |
| `D/cli/register.ts:126–151,232–244`, `D/shared/cli/output.ts:21–44` | Named verbs get help and native output routing. The Figma fallback treats diff specially. | P1.1 |
| `D/shared/cli/output-options.ts:30–63`, `D/shared/logger/command-report.ts:13–30` | The root parses output flags. Child commands delegate structured reports to the logger. | P1.1, P5.1 |
| `F/cli.ts:40–76`, `F/api.ts:72–130`, `F/compare.ts:95–115` | Existing diff and Code Connect dispatch, restricted Figma host, request timeouts and version handling. The diff index omits instances. | P1.1, P2.1 |
| `F/tsx/runtime.ts:15–68`, `F/tsx/capture.ts:1–53,150–205` | Channel handshake and selection revision, async component and variable resolution, capture limits and progress. | P1.2, P2.2 |
| `F/tsx/generate.ts:9–62,177–375`, `F/tsx/generate.test.ts:61–190` | Typed props, Code Connect choices, nested Card content, trailing Input icons, unresolved slots and name validation already have examples. | P2.2 |
| `F/tsx/components.ts:17–42,148–193`, `F/tsx/tokens.ts:15–41`, `F/tsx/components.test.ts:10–36` | Build the public UI import, prop and master index from publishable exports and token ownership from the manifest. An export alone gives no usage count. | P2.2, P3.3 |
| `F/tsx/capture.ts:241–350`, `F/tsx/capture.test.ts:51–135`, `F/tsx/bundle.test.ts:10–54` | Preserve consumer-mode overrides, default variants, capture limits, stale selection handling and sandbox delivery. | P2.2 |
| `F/tsx/bundle.ts:1–96`, `F/tsx/unpack.ts:1–21` | Work in progress builds a single script with a compressed catalog and verifies a round trip. Preserve both TS and JS outputs. | P2.2, P5.1 |
| `F/plugin/code.js:73–180,302–448,449–898,899–1076,1077–1240` | Family grouping, grid, layout planning, library inspection, rename preview and canvas writes share one script. | P3.1–P4.2 |
| `F/plugin/ui.html:450–561,618–625`, `F/plugin/audit.test.cjs:53–116` | Layout and Components already expose spacing and scope. The audit counts hidden references, groups variants and limits example IDs. Add cleanup to this panel. | P3.3, P4.3 |
| `F/plugin/code.js:28–71,166–250,316–408`, `F/plugin/{grid,categories,layout}.test.cjs` | Single-container layout fits direct children. Selected siblings retain their old sizes. An enclosing section can grow without subsequently shrinking. Grid capacity and family-label tests are starting points for compaction. | P4.3 |
| `D/mystudio/design-library/audit-duplicate-components.cjs:79–80,104–125,168–183`, `D/lookup/usage.ts:63–90,123–147` | Direct design usage excludes historical and certain nested contexts. Static code references cover local consumers only. Neither alone proves removal is safe. | P3.3 |
| `D/mystudio/design-library/design-library.md:76`, `public-packages/ui/src/actions/button/ButtonLegacy.figma.helpers.ts:76–80` | Archived Compact Button `118:371` remains a Code Connect symbol. Use a fictional equivalent as a regression case. | P3.3 |
| `F/plugin/plugin.test.ts:1–25` | Vitest runs the existing standalone Node sandbox and panel suite. Keep both entry points. | P4.1, P4.2 |
| `D/design/tokens/diff-cli.ts:1–55`, `D/design/tokens/figma-snapshot.ts:239–265`, `D/design/tokens/figma-snapshot-data.ts:1–55` | Token comparisons already accept offline Figma data plus reviewed mappings. | P3.2 |
| `D/tsdown.config.ts:1–26`, `D/mystudio/pack/pack-templates.ts:1–28` | TSX sources are excluded from normal compilation. One plugin is built and the other is copied. | P2.2, P4.1, P5.1 |
| `D/README.md:364–380`, `D/docs/npm.md:108–112` | Current plugin names, import paths and public workflows are compatibility requirements. | P5.1 |

### Contracts and excerpts

- `F/api.ts:72` — `export function figmaClient(fileKey: string, token: string, request = fetch)`. Inject a fake fetch in tests. Credentials come from `FIGMA_ACCESS_TOKEN`.
- `F/tsx/runtime.ts:15` — `export function mount(api: PluginHost, catalog: CatalogData, command: string)`. The host calls `collect(selection, catalog, api.variables, progress)` and merges capture and generator warnings.
- `F/tsx/generate.ts:177` — `export function generate(nodes: DesignLayer[], library: Library, requestedName: string)`. Keep this as the generation boundary.
- `F/plugin/code.js:449,899,950,1077` — `inspectLibrary(kind, scope, progress, cancelled)`, `previewNames(m)`, `applyNames(m)` and `arrange(p)` separate reads, preview and execution conceptually. Extract only deterministic operations into the core.

- `F/tsx/components.ts:148` and `F/tsx/tokens.ts:15` — `buildComponents(root: string)` and `buildTokens(root: string)` build one catalog. `F/tsx/capture.ts:350` returns count, nodes, tokens and warnings. `F/tsx/generate.ts:375` returns code, components, name and warnings. Keep this separation in the CLI.
- `F/plugin/code.js:308–315,364–399` — keep 1–32 lanes and integer gaps of 0–5000 px. Current padding is 32–128 px at the sides and 32 px at the bottom. Include header clearance and fixed child bounds in every fit.

### Patterns to follow

Use `D/design/tokens/diff-cli.ts:1–55` for Commander, `.exitOverride()` and `writeCommandReport`. Reuse the fixtures in `F/tsx/generate.test.ts:1–50` and the sandbox runner in `F/plugin/plugin.test.ts:18–25`. Add CLI integration cases to `D/cli/index.test.ts` and `D/cli/client.test.ts`. Keep command modules thin.

### Callers and side effects

The root dispatcher routes named verbs and delegates unmatched arguments to `F/cli.ts`. Preserve `diff`, `sync-ui-models` and Code Connect check, parse, preview and publish behavior. The two plugin manifests load their own scripts. Changes to shared code affect the local manifests, team scripts and tarball. Review `D/mystudio/pack/npm-packages.node-test.mjs` and `D/mystudio/pack/client-commands.mjs` together. Trace again with `rg -n 'design/figma|buildPlugin|pluginSource|figmaDiff' public-packages/devtools` after lookup. No app routes, database tables or Storybook components change.

### Rules that apply

Follow [repository gates](../../AGENTS.md#verification-gates), [package boundaries](../architecture.md#enforced-workspace-boundaries) and [conventions](../conventions.md). Use Node 26.13.1 and pnpm 12.30.1. No imports from apps or private workspaces. Keep credentials, raw design text, private captures and generated customer code out of source control and logs. Edit catalog sources and regenerate outputs. Follow the [library organization rules](../../.agents/skills/design-review/references/library-organization.md) for node identity and explicit retirement approval. Record a minor Devtools changeset for the new commands.

### Commands already run

| Command | Observed result |
| --- | --- |
| `git rev-parse HEAD` and `git status --short` | Starting revision above. The TSX work changed during planning. |
| `pnpm --silent lookup --ai "figma" --package @mystudio/devtools --limit 1 --max-tokens 800` | Returned the Devtools catalog and further matches. Inspected the package source. |
| `pnpm --silent exec devtools --ai figma --help` | Listed `sync-ui-models`. The fallback alone does not advertise additional commands. |
| `pnpm --silent lookup --ai "figma-to-tsx" --package @mystudio/devtools --limit 1 --max-tokens 800` | Found the Devtools guide. Rechecked the active TSX source, panel and sandbox tests before extending the plan. |

### Ruled out and unknown

Avoid scraping panel HTML, wrapping the plugin in a simulated browser or using the published diff as a lossless capture. The last approach loses instance usage. **Unknown** — the caller's file access, variables permissions, MCP host and installed UI version. Check these independently in `doctor`. Unavailable data must never look like an empty successful scan.

### Checksums

From the repository root, run `sed -n '/^### Checksums$/,/^## Design$/p' docs/plans/2026-12-29-figma-agent-cli.md | grep -E '^[0-9a-f]{40}  ' | shasum -c`. Re-read changed or missing inputs and adapt before refactoring. Include concurrent work in the comparison.

```text
b48a0ce40631499a98363e18722258cc83b75c74  public-packages/devtools/cli/register.ts
63508e90ac972a26395ad5ea83fb4cd8947bacb3  public-packages/devtools/cli/index.test.ts
9c76d94914596782425c1523cab88e5f313266a8  public-packages/devtools/cli/client.test.ts
f86fadc8cb3cff80e0855bb7abdc687c8d85badf  public-packages/devtools/shared/cli/output.ts
04734af47696ba3a4241817916d48c5c7cb3c25a  public-packages/devtools/shared/cli/output-options.ts
12c24bc449e76b9fa6be88dfde1cd9b81b52b337  public-packages/devtools/shared/logger/command-report.ts
6616b04e54bf07e62595739f056bcc6e59dcab0c  public-packages/devtools/design/figma/cli.ts
9d8cbb5bfd3596dc6b31c1536a13e1a5c7fc2438  public-packages/devtools/design/figma/api.ts
dbfc51c47355a089a4760251d9a8a848ad5785b8  public-packages/devtools/design/figma/compare.ts
c4c037d4194ba0ed722631ba1895d07e5f000a16  public-packages/devtools/design/figma/plugin/code.js
d6ad5eebc454db290ade833c29c56bb42794b0de  public-packages/devtools/design/figma/plugin/plugin.test.ts
63b22384dd798c4fbe2d2a70b485f9c9bb95315e  public-packages/devtools/design/figma/tsx/runtime.ts
b275de28c68f41da37cad399f2de1af7f7cf21bb  public-packages/devtools/design/figma/tsx/capture.ts
13ad217a7a3d5eed36387f622d4ef15372f81b68  public-packages/devtools/design/figma/tsx/generate.ts
57ba5fb2055e1436e14c7d7f65427dac8fd52b9a  public-packages/devtools/design/figma/tsx/generate.test.ts
87c4ca30d53364444f5b1679b5000a55d2f34f50  public-packages/devtools/design/figma/tsx/bundle.ts
4cc3687bcf342b924080a07261590cc6e425c94b  public-packages/devtools/design/figma/tsx/unpack.ts
5e51c9ab8d53aace5d4b8343e5cecc126da535b6  public-packages/devtools/design/tokens/diff-cli.ts
c313ff854aab6382aba20dd14c288586a01647c0  public-packages/devtools/design/tokens/figma-snapshot-data.ts
2a1716fcb6b13f732dcbb10b8ba26ac6ed6a44d3  public-packages/devtools/design/tokens/figma-snapshot.ts
a08a0439e663a66d81e622b6b6d1f97ddfd4b9d6  public-packages/devtools/tsdown.config.ts
ae1e2ce3d581fb76f0b69f68097888ad6b8851df  public-packages/devtools/mystudio/pack/pack-templates.ts
c560c9a4855aecd595b8b0d6d571dc6938583d10  public-packages/devtools/mystudio/pack/npm-packages.node-test.mjs
01973dd98cdc772ee66ae67eccfc96cde45d3569  public-packages/devtools/mystudio/pack/client-commands.mjs
2f1714160f114214ed7dfc7cce537dee84f5e12d  public-packages/devtools/package.json
6083fc388bfbf8707d581e3006ee3ea66076dbe9  public-packages/devtools/README.md
eab015d700de03134a23a6af276b38822ed57684  public-packages/devtools/docs/npm.md
7aedcd3cd3e318a4b9bcf7f7281cd49c73b3261a  docs/testing/manual-testing.md
add4c5026bd1a7bd8cafbb934a5aef1fef4b4803  public-packages/devtools/design/figma/tsx/components.ts
f40c7249da2092202ce41f9ad7233b9e834feba2  public-packages/devtools/design/figma/tsx/tokens.ts
258cda320ae4eafbdbf99106c8564e2e8ee625d9  public-packages/devtools/design/figma/tsx/bundle.test.ts
1d8c1d8317bf08c546d38401a4a7e3d3d9093c7c  public-packages/devtools/design/figma/tsx/capture.test.ts
619d9576957206d8ea011487dba557f2ccc10e97  public-packages/devtools/design/figma/tsx/components.test.ts
93197a1f18b5c6aaca1ef44fe264b363a4e77345  public-packages/devtools/design/figma/plugin/ui.html
da3bd7584116ab4f0b81a74d1929fefd7d59b181  public-packages/devtools/design/figma/plugin/audit.test.cjs
cf29adeb58cb32b0fbe290ca44acea3b2bbe19c8  public-packages/devtools/design/figma/plugin/layout.test.cjs
1580b171d54997e37a68c56864559f427f3278fe  public-packages/devtools/design/figma/plugin/categories.test.cjs
b26cde9d2c78b56c8b6955a3254e400d9b855759  public-packages/devtools/design/figma/plugin/grid.test.cjs
be5791904f9039bb145a9287b50e4d8d50771b80  public-packages/devtools/mystudio/design-library/audit-duplicate-components.cjs
d0f5e67c30167dfc7e57042fa80cef1d99bb0040  public-packages/devtools/mystudio/design-library/design-library.md
3607a74745c1bff9d006379c22e0555a9cd6fa95  public-packages/devtools/lookup/usage.ts
1fc64b1fb6f763b9f2306c6a5822ba3352ec8f44  public-packages/ui/src/actions/button/ButtonLegacy.figma.helpers.ts
53c8976469906782b9f6bbedf0edd1bff4472e7d  .agents/skills/design-review/references/library-organization.md
```

## Design

### What an agent should be able to do

Example session from an installed consumer. The proposed commands use the [Shared Packages - Sections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20042) as a reference. Use fictional equivalents in tests. Real snapshots stay in private temporary storage.

```sh
work=$(mktemp -d)
file=KAr3jKpPrQdfRX4tJ2lR1O
pnpm exec devtools --ai figma doctor --file "$file"
pnpm exec devtools --json figma snapshot --file "$file" --node 2135:847 --include-text --output "$work/pricing.json"
pnpm exec devtools --ai figma inspect --snapshot "$work/pricing.json" --limit 15
pnpm exec devtools --ai figma tsx --snapshot "$work/pricing.json" --name Pricing --explain --output "$work/Pricing.tsx"
pnpm exec devtools --ai figma tsx --file "$file" --node 2135:847 --include-text --name Pricing --explain --output "$work/LivePricing.tsx"
pnpm exec devtools --ai figma layout --file "$file" --node 3352:36045 --target children --mode masonry --columns 5 --order longest-first --dry-run --output "$work/layout.json"
pnpm exec devtools --ai figma layout --file "$file" --node 3352:36045 --target children --mode grid --columns 5 --rows 4
pnpm exec devtools --ai figma audit --file "$file" --scope file --duplicates --unused --limit 20
pnpm exec devtools --ai figma clean --file "$file" --scope file --unused --archived --dry-run --output "$work/cleanup.json"
pnpm exec devtools --ai figma compact --file "$file" --node 3352:36045 --target children --gap-x 32 --gap-y 32 --dry-run
pnpm exec devtools --ai figma squash --file "$file" --node 5752:20042 --target children --depth 2 --columns 5 --order longest-first --dry-run --output "$work/compact.json"
pnpm exec devtools --ai figma tokens --file "$file" --output "$work/variables.json"
pnpm exec devtools --ai figma organize --file "$file" --node 1174:1041 --find 'Old/' --replace 'New/' --dry-run
pnpm exec devtools --ai figma validate --plan "$work/layout.json" --file "$file"
```

| Command | Result for the next decision |
| --- | --- |
| `doctor` | Offline catalog and UI versions, input validity, credential presence, optional file and variable access probes. Distinguish available, unavailable and untested. Only a connected host can confirm MCP availability. |
| `snapshot` and `inspect` | Versioned local capture and a bounded summary of hierarchy, dimensions, instances, bindings, styles, effects, exclusions and Figma links. |
| `tsx` | TSX artifact using real `@mystudio/ui` exports. `--explain` traces each match to a node ID, source component, accepted props, token and unresolved decisions. |
| `audit` and `tokens` | Duplicate candidates, component usage, variables by collection and mode, aliases, unbound values, paint, text, effect and grid styles. Report coverage per data source. |
| `clean` | Review unused and archived families in the Components panel or as JSON. Show references, archive evidence, blockers and a reversible archive preview for explicitly chosen candidates. |
| `compact` (alias `squash`) | Close gaps inside eligible containers, fit their bounds, then pack the resized containers. Show space saved and every skipped container. |
| `layout` and `organize` | Preview movement, resize or rename operations, skipped objects and conflicts. Output a reviewable JSON plan on request. |
| `validate` | Compare a plan with a fresh capture or a supplied snapshot. Offline results say which revision was checked. They cannot authorize live writes. |

### Contracts and limits

1. **One input source.** Accept `--snapshot <path>`, `--file <key>` or `--url <Figma design URL>`. Parse the file key, node ID and explicit version. Support `--node` for narrowing, normalize URL `123-456` to `123:456`, reject conflicting scopes. Require one target for layout and generation unless explicit roots were saved. Never default an ambiguous request to the entire file. Route all requests to the fixed API host.
2. **One capture model.** Define `SnapshotV1` with `schemaVersion`, file key, source, version or capture fingerprint, ordered roots, node IDs, parent IDs, local transforms, size, flags, component references, variant data, bindings and available resources. Track `coverage` for nodes, usage, variables, styles and text separately with reasons for missing data. Preserve instance relationships and alias IDs. Store optional text only on explicit request. Treat layer names and content as untrusted data.
3. **One output contract.** Use the global `--ai` for compact summaries, capped findings and a suggested next command. Use `--json` for a single parseable report with `schemaVersion`, `command`, `status`, `scope`, `coverage`, `summary`, `items`, `warnings`, `artifacts` and `nextCursor`. Send progress to stderr. Sort stably and bind cursors to source revision and filters. Page displayed results without truncating exported artifacts. Success exits 0, including findings by default. Exit 1 for failed operations, stale plans, missing required data or `--fail-on` policy violations. Exit 2 for invalid usage. Preserve legacy exits.
4. **No silent writes.** Only explicit `--output` writes artifacts. Resolve from the caller's directory. Use private temporary files and a safe final write, reject existing files unless `--force` is set, and refuse symlinks. No implicit cache, telemetry, prompts, token values in diagnostics or raw TSX mixed into JSON. A truncated capture cannot silently produce complete code.
5. **Preview first.** A `PlanV1` contains operation kind, file and root IDs, input revision, normalized options, expected before state, proposed after state, affected parent and sibling constraints, skips and conflicts. Allow only move, resize, rename and the narrowly scoped archive action in P3.3. Never accept deletion, generic reparenting or arbitrary destinations. No scripts or arbitrary property setters. `--dry-run` is the default. V1 exposes no shell command that claims to apply edits through REST.

### Live access and handoff

Use [Figma file reads](https://developers.figma.com/docs/rest-api/file-endpoints/) for scoped data. Resolve current version once and pin later batches. A historical URL stays historical. [Local variable reads](https://developers.figma.com/docs/rest-api/variables-endpoints/) have separate permissions and plan requirements. If blocked, accept an authorized plugin export, identify unavailable modes and continue independent checks. Avoid inferring variable modes from published metadata.

For live edits, support import and confirmation through the plugin first. An agent with [Figma canvas access](https://developers.figma.com/docs/figma-mcp-server/write-to-canvas/) may invoke the same bounded runner through its host when the user requests it. A terminal process cannot assume it owns the agent's connection. If the file identity or scope cannot be verified, stop at preview. Recompute from current nodes immediately before writing. Never apply instructions embedded in a design or in an imported JSON payload.

### Delivery and parallel work

The lead owns contracts, CLI registration, output policies, build scripts, shared fixtures, documentation and integration. After P1.2, split independent work across three lanes. A owns REST and capture adapters in P2.1. B owns TSX matching and explanations in P2.2. C owns the audit, token export and cleanup classifier in P3.1–P3.3. Start B and C from the agreed fake snapshot. Merge the offline TSX path first. Give one owner all changes to the plugin panel, script and bundle. Integrate cleanup after the shared executor exists. Build compact after P4.1 and recheck all actions through P4.2. Avoid parallel edits to the same entry points.

**Optional follow-up** — Add `audit --baseline <report> --fail-on new` once finding IDs are stable. Compare rule, file, node and property with matching coverage and rule versions. A new violation should fail CI. An existing violation should stay visible without blocking. Refuse mismatched or partial baselines. Defer continuous watchers, bulk replacement and automated fixes until there is evidence they save work.

## Steps

For each task, write the named failing case first and reproduce it with the focused test command. Keep those runs small. The verification table is the only full pass. Paths for existing files refer to the line ranges above. All new core modules have colocated `.test.ts` files.

### Step 1 · Command routing and data contracts

**Paths** — `D/cli/register.ts`, `D/shared/cli/output.ts`, `D/cli/{index,client}.test.ts`, new `F/doctor-cli.ts`, `F/report.ts` and `F/core/{snapshot,plan,index}.ts`.

**Uses and provides** — Keep the root output parser. Expose `parseSnapshot(input: unknown): SnapshotV1`, `parsePlan(input: unknown): PlanV1` and a typed report writer.

**Work**

1. **P1.1** — Add “lists doctor in figma help and returns one native report from a nested directory”. Reproduce with `pnpm --filter @mystudio/devtools test cli/client.test.ts`. Expect the missing verb initially. Register `doctor` explicitly, with `cwd: process.cwd()` and native output. Follow the same pattern for each new verb as it lands. Preserve pass-through arguments after `--`. Probe only requested capabilities.
2. **P1.2** — Add “round trips a snapshot and rejects duplicate IDs, cycles, impossible geometry, unknown versions and unsupported plan operations”. Run `pnpm --filter @mystudio/devtools test design/figma/core`. Expect missing parsers first. Implement bounded readers, plain data types and an ordered synthetic fixture with a nested instance, separate label, alias and locked sibling. Validate both input and generated artifacts.

**Accept when** — Help and machine output work from a consumer directory. Valid fixtures replay identically. Malformed input fails before network or filesystem writes. A missing credential never blocks offline operation.

### Step 2 · Capture, inspect and generate TSX

**Paths** — `F/api.ts`, `F/api.test.ts`, new `F/{snapshot-cli,inspect-cli,tsx-cli,read-source,read-source.test}.ts`, `F/core/{inspect,generate,explain}.ts`, `F/tsx/{runtime,capture,generate,components,tokens,bundle,unpack}.ts`, their existing tests, new `F/tsx-cli.test.ts` and `D/mystudio/pack/pack-templates.ts`.

**Uses and provides** — `readSource(options): Promise<SnapshotV1>` and `toDesignLayers(snapshot, catalog)` feed the same `generate` call as the plugin. Retain the current `CatalogData` fields `version`, `library` and `tokens`.

**Work**

1. **P2.1** — Add “pins each chunk, retains instance references and stops on missing coverage”. Run `pnpm --filter @mystudio/devtools test design/figma/read-source.test.ts`. Expect missing normalization. Reuse the API transport and split large reads by subtree. Preserve parent-local coordinates and raw instance component IDs. Avoid a full vector request for summary reads. Track missing nodes, rate limits and permission failures. Bound retries, honor retry hints and support cancellation. Test a URL with a historical version, a partial response and replay with network disabled.
2. **P2.2** — Add “plugin and offline CLI generate identical TSX from a matched instance” and “unknown props become review items”. Run `pnpm --filter @mystudio/devtools test design/figma/tsx`. Expect missing CLI parity. Use the current `public-packages/devtools/design/figma/tsx` implementation as the source of truth for `devtools figma tsx`. Read the latest working tree first. Extract shared pure transforms and generation once into `F/core` and update both consumers and the single-script builder together. Preserve the existing live selection adapter, channel handshake and panel download. Generate one versioned catalog at build time for both runtimes, shipped outside the two plugin asset folders. Keep compression and round-trip checks. The installed CLI must run without access to this monorepo.
3. Match exact IDs and reviewed mappings before unambiguous name fallbacks. Reuse the current `@mystudio/ui/icons` allowlist for verified glyphs. Leave unknown or ambiguous icons as reviewable slots. Validate prop types, aliases, variants, slots and public import paths against the catalog. Escape JSX content. Preserve required data and action slots. Warn on ambiguity, unknown effects, unresolved variables and missing text. Retain 1–50 visible roots, 500 visited layers, depth 40 and PascalCase names up to 80 characters. Add `--explain` with source node links and the reason for each mapping. Test a mismatched UI version and typecheck generated fixture code against the real public exports.

4. Add a direct file or URL path and offline replay to the same command. Resolve selected variants, instance overrides, bound text, aliases and semantic CSS roles through the shared capture logic. Report unavailable bindings explicitly. Keep the TSX file separate from the report. Include component names and paths, catalog version, used tokens, layer count and merged review warnings. For `--explain`, include prop and variant decisions. Compare the CLI with the plugin sandbox on identical normalized inputs, including a Card with nested content and an Input with a trailing icon. Assert identical code, token roles, imports, warnings and required caller inputs. Run `pnpm --filter @mystudio/devtools test design/figma/tsx-cli.test.ts`.

**Accept when** — A fresh consumer replays the saved fixture without a token, produces deterministic, typechecked TSX and reports unresolved decisions. Both plugins still load. The CLI never invents an import, business action or missing design value.

### Step 3 · Library audit and token export

**Paths** — `F/plugin/code.js:449–898`, new `F/{audit-cli,tokens-cli}.ts`, `F/core/{audit,tokens}.ts`, `D/design/tokens/{figma-snapshot-data,figma-snapshot,diff-cli}.ts` and their existing tests.

**Uses and provides** — `audit(snapshot, filters)` produces stable findings. `exportVariables(snapshot, mappings)` supplies data compatible with `readFigmaSnapshot` and `compareFigmaSnapshot`. Keep the existing DTCG comparator as the owner of parity rules.

**Work**

1. **P3.1** — Add “partial scans never prove unused” and “hidden and nested references count even when examples are capped”. Run `pnpm --filter @mystudio/devtools test design/figma/core/audit.test.ts`. Expect missing coverage-aware logic. Extract row builders and normalization from the plugin. Keep raw totals separate from displayed examples. Group duplicate names as candidates, distinguish variants and remote components, and name the scope of every usage claim. Only a complete local-file scan with resolved references can say “no references in this file”. Never infer global non-use.
2. **P3.2** — Add “aliases and two modes survive the existing token comparator” and “denied variable access yields an actionable partial report”. Run `pnpm --filter @mystudio/devtools test design/figma/core/tokens.test.ts`. Expect missing conversion. Inventory variables, effects and style references separately. Allow reviewed mappings through `--mappings <path>`. Preserve collection, mode and variable IDs, units, aliases and source file. Reject alias cycles or inconsistent mappings. Without mappings export an inventory and clearly flag parity as unverified. Test with `devtools tokens diff --config <manifest> --input <resolver> --figma <export>`.

**Accept when** — CLI and plugin reports agree on the same scan scope. Missing data, sample limits and unsupported mappings are explicit. The existing comparator detects a changed value and a changed alias independently.

### Step 3b · Clean up unused and archived components

**Paths** — `F/plugin/code.js:449–673`, `F/plugin/ui.html:536–561,618–625`, `F/plugin/audit.test.cjs`, new `F/clean-cli.ts`, `F/core/clean.ts`, `F/core/clean.test.ts` and `F/plugin/clean.test.cjs`. Extend `F/core/{plan,validate}.ts` during integration.

**Uses and provides** — `classifyComponents(snapshot, evidence)` consumes P3.1 usage and component-family IDs. `planArchive(snapshot, reviewedIds, archiveId)` exposes one constrained action to P4.2. The CLI produces a report by default. Importing the report opens a review, without changing any node.

**Work**

1. **P3.3** — Add “an archived family with a Code Connect ID is protected”, “a hidden nested instance blocks cleanup” and “an incomplete scan shows unknown”. Run `pnpm --filter @mystudio/devtools test design/figma/core/clean.test.ts`. Expect the classifier to be missing. Share the classifier between `figma clean` and a **Clean up** view within **Components**. The plugin works independently of the CLI.
2. Keep three independent fields per family. Usage is in use, no references in this file, or unknown. Lifecycle is active, archived or uncertain. Action is eligible for archive, already archived or blocked with reasons. Group variants by master. Use an explicit archive root or validated metadata for archived status. Archive-like names are hints. Do not equate hidden, private, temporary or working copies with archived.
3. Show searchable rows with node link, page and parent path, variant and reference counts, archive evidence, code mappings, eligibility and **Go to layer**. Include filters for **Unused in this file**, **Archived**, **In use** and **Needs review**. `--unused` and `--archived` form a union without duplicate rows. Distinguish active placements from all dependencies including hidden, nested and historical ones. Never classify from the first eight example IDs. Selecting a row shows what would change.
4. Match Code Connect and catalog entries by file and master or variant ID. Supply reviewed mappings from the build catalog or a local evidence report. Report any local code references as separate evidence. Missing evidence is unknown. Block a partial scan, unresolved dependencies, mapped, published, remote, locked or already archived families and uncertain publication status. A page scan can suggest review only. Never remove React exports or change published library status.
5. The user selects eligible families and an existing archive destination in the same file. Support CLI preview via repeated `--candidate <id>` plus `--archive-to <id>` and `--output <plan>`. Reject an empty selection or an unverified destination. In the plugin show source, destination and blockers, then require explicit **Archive selected** confirmation. Repeat the full dependency check immediately before applying. Move intact families, preserve IDs and variants, and record original parent, index and coordinates for undo and rollback. Never detach, delete or move a family twice.

**Accept when** — The CLI and plugin classify the same fixture identically. An archive-only row with active references remains visible and protected. A user can preview, cancel, archive an eligible local family and undo in the sandbox. A newly added reference invalidates a preview before any move.

### Step 4 · Layout, organization and safe execution

**Paths** — `F/plugin/code.js:73–448,899–1240`, `F/plugin/ui.html`, `F/plugin/plugin.test.ts`, new `F/{layout-cli,organize-cli,validate-cli}.ts`, `F/core/{layout,organize,validate}.ts`, `F/plugin/plan.test.cjs` and `D/mystudio/pack/pack-templates.ts`.

**Uses and provides** — `planLayout(snapshot, options)` and `planNames(snapshot, options)` return `PlanV1`. `validatePlan(plan, current)` is shared by the read-only CLI and the plugin's live executor.

**Work**

1. **P4.1** — Add “longest first keeps heading pairs attached across nested categories”, “5 × 3 cannot fit 17 items” and “rename collisions produce zero writes”. Run `pnpm --filter @mystudio/devtools test design/figma/core`. Expect the shared planner to be missing. Extract grouping, packing, collision, resize and rename logic. Keep a single source and build the standalone organizer script from it. Retain the documented local manifest workflow. Traverse only required children and ancestors for layout. Yield between batches and support progress and cancellation.
2. Define `--target children` for inner items and `--target siblings` for a set of selected peer categories. Support `--mode masonry|grid`, `--columns`, grid-only `--rows`, gaps and `--order longest-first|original`. Use stable ties and parent-local bounds. Reject insufficient grid capacity. Keep linked labels, locked or hidden obstacles, masks, auto-layout restrictions, adjacent categories and parent growth safe. Preserve the existing rename limit and preview exclusions. Use literal replacement by default.
3. **P4.2** — Add “a moved sibling, changed label, foreign file or expired preview cancels all edits” and “injected failure restores touched nodes”. Run `node --test "public-packages/devtools/design/figma/plugin/*.test.cjs"`. Expect missing plan import. Show a before/after summary in the existing plugin, verify the live file, IDs, parents, bounds, names, constraints and conflicts, then regenerate the allowed operations. Require exact agreement and explicit confirmation. Reuse the existing undo and rollback behavior. Reject changed or unverified inputs without partial application. Report any restore failure with affected IDs. Do not execute code from a plan.

**Accept when** — All preview commands leave the canvas untouched. Offline validation cannot enable writes. The sandbox proves cancellation, stale-plan rejection, undo and rollback. A second preview after success produces zero changes for the same layout.

### Step 4b · Compact containers and close gaps

**Paths** — `F/plugin/code.js:28–141,151–250,316–408`, `F/plugin/ui.html:450–522`, `F/plugin/{categories,grid,layout}.test.cjs`, new `F/compact-cli.ts`, `F/core/compact.ts`, `F/core/compact.test.ts` and `F/plugin/compact.test.cjs`. Reuse P4.1 layout and P4.2 validation.

**Uses and provides** — `planCompact(snapshot, options): PlanV1` powers `figma compact`, its `squash` alias, and **Compact after layout** in the Layout panel. Both spellings share help, flags and output. Also allow `layout --compact` and `organize --compact` for a single combined preview. A plain rename preserves geometry.

**Work**

1. **P4.3** — Add “shrink two oversized categories before repacking their parent”, “a heading and locked obstruction set minimum bounds” and “a second compact produces no operations”. Run `pnpm --filter @mystudio/devtools test design/figma/core/compact.test.ts`. Expect unchanged sibling boxes initially. Implement `--target children` for one container and `--target siblings` for explicit peers. `--depth 1` is the default. At depth 2, fit each direct category first, then repack them. Limit traversal to the requested container levels. Never descend into the internals of component examples.
2. Use the existing family grouping and heading rules. Compact visible movable items with deterministic ties. Default to stable reading order and 32 px gaps, allow explicit `--gap-x` and `--gap-y` including zero. Honor requested columns and longest-first order. For mixed sizes, try vacant positions against occupied rectangles and check both axes. Preserve intentionally aligned grid cells when grid mode is requested. Show unavoidable gaps. Do not scale content or delete spacer layers.
3. Recompute bounds from actual occupied rectangles, labels, header rules, pinned children and padding. Shrink eligible freeform containers around those bounds. Retain the selected outer anchor, use parent-local coordinates, then recompute enclosing category positions with the new sizes. Never resize the page, instances, masters or auto-layout frames. Skip and explain unsafe transforms, clipping, masks, incomplete sibling data or blocked destinations. Recheck collisions in final coordinates. Discard a result that increases the occupied area without an explicit layout change.
4. Offer a standalone **Compact** preview in Layout and a checkbox after arranging. For combined actions simulate all edits on one snapshot and emit a single validated plan and undo boundary. Show before and after width, height and area, percentage saved, moved and resized counts, and skipped reasons. For a page measure the enclosing rectangle of the affected roots. Yield between batches, bound candidate searches and cancel stale previews on large pages.

**Accept when** — Five-column longest-first compacts both the contents of a category and the gaps between multiple categories. An oversized fixture shrinks measurably with no overlap, label drift or lost padding. Locked content remains fixed. Repeating the operation is a no-op. The two command names return the same normalized plan.

### Step 5 · Installed package, documentation and release checks

**Paths** — `D/{package.json,tsdown.config.ts,README.md,docs/npm.md}`, `D/mystudio/pack/{pack-templates.ts,npm-packages.node-test.mjs,client-commands.mjs}`, `docs/testing/manual-testing.md`, the canonical design review and implementation instructions under `.agents/skills/` and a new `.changeset/*.md`.

**Uses and provides** — The packed CLI, generated catalog and both manifests are consumed by users without a source checkout.

**Work**

1. **P5.1** — Extend the client scenario beside `client-commands.mjs:145–175` with “fresh consumer can inspect, generate TSX, audit, review cleanup and preview both compact aliases offline”. Expect missing modules or catalog data if an excluded path leaked. Keep the two plugin folders restricted to `manifest.json`, `ui.html` and `code.js` as asserted near `npm-packages.node-test.mjs:396`. Verify all new verbs appear in help and the generated catalog. Exercise old diff JSON and Code Connect pass-through from a nested directory.
2. Document setup, input precedence, coverage, exit codes, permissions, private artifacts, example outputs, stale plans and recovery in both guides. Add an agent recipe for inspect → generate → explain → review and for preview → validate → confirmed plugin apply. Document the cleanup blocker labels, archive undo, compact targets and the squash alias. Update the manual guide contents and both Figma checklists. Record prerequisites, sample links, expected results and actuals. If executing a linked roadmap task, mirror its **How to test**. Regenerate catalogs with `pnpm generate:catalogs --ai` and inspect the diff. Create the Devtools changeset with `pnpm changeset`.
3. **P5.2** — Run the verification table once, one long command at a time in the background without concurrent edits. Capture exit codes, actual test counts, skipped checks and reasons. Re-run any gate invalidated by a fix. Use `node .agents/skills/create-plan/scripts/mark-task.mjs docs/plans/2026-12-29-figma-agent-cli.md --id P1.1 --evidence "<observed result>"` with the appropriate task ID after observing its acceptance criteria.

**Accept when** — Packed consumer checks pass offline, both plugin builds work, public docs match help and the evidence table separates local tests from live checks. Keep unavailable checks open.

## Verification

Local results use Node 26.13.1 and pnpm 12.30.1. The repository checks include concurrent checkout changes. The npm advisory audit is blocked by automatic review and the user chose to keep it blocked. Live Figma checks were left unrun for the local handoff.

| Check | Command or procedure | Result |
| --- | --- | --- |
| Types and lint | `pnpm --filter @mystudio/devtools typecheck`, `pnpm lint` and `pnpm exec devtools --ai check conventions --changed` | Passed. Devtools typecheck, repository lint and changed-file conventions exited 0 after focused fixes. |
| Build and distribution | `pnpm --filter @mystudio/devtools build` then `pnpm test:publish`. Inspect both plugin directories and run the packed consumer test without a token. | Passed. Both manifests had exactly three assets, both scripts mounted from the archive and all four package rehearsal tests passed. Registry access was needed for disposable dependency installs. |
| Commands and regressions | `pnpm test:cli` once. Confirm nonzero test counts for CLI routing, sandbox, capture, TSX, token comparison, audits and layout. | The consolidated CLI suite passed 1,083 of 1,086 tests. The three installed-skill failures were fixed and all 22 tests in that suite passed on the focused rerun. |
| Documentation | `pnpm check:docs --ai`, `pnpm check:links --ai` and `pnpm check:skills --ai` for changed agent instructions. Check generated guidance with `pnpm check:agents --ai`. | Passed. Docs, links, skills, generated AGENTS.md and all 13 catalogs. Docs passed on rerun after the concurrent AGENTS.md update settled. |
| Release and boundaries | `pnpm verify:changeset`, `pnpm changeset:status`, `pnpm check:exports --ai` and `pnpm check:imports --ai` | Passed. Imports, exports, changeset coverage and status. Devtools is scheduled for a minor release. |
| Repository | `pnpm verify --ai` once after integration. Check the affected selection. This excludes the Devtools suite. | 20 of 21 tasks passed. The npm advisory audit failed DNS inside the sandbox. Automatic review blocked the network retry because it submits private dependency metadata. The user chose to leave it blocked. The affected non-Devtools test step found no matching tests. |
| TSX parity | Feed the same synthetic variant, nested Card and trailing Input icon to the plugin sandbox, `figma tsx --snapshot` and a mocked URL read. Diff code, imports, token roles and warnings. Typecheck the generated file. | Passed. The synthetic Card with a nested Input, trailing icon and CSS variable alias produced matching plugin, offline and mocked REST outputs. The generated TSX typechecked against real public exports. |
| Clean up | Compare panel and CLI filters on active, archived, unused, mapped and unknown fixtures. Check a stale reference blocks apply. Confirm archive and undo preserve IDs, order and links. | Passed in the organizer sandbox. A mapped family stayed blocked, a newly added hidden reference invalidated apply, and archive and undo preserved the original family ID. |
| Compact | Preview a single category, two nested categories and a five-column page with `compact` and `squash`. Assert reduced area, minimum gaps, stable labels, no overlaps, one undo and an empty second plan. | Passed in synthetic and organizer tests. Nested categories shrank, fixed layers stayed in place, paired labels kept their offsets, a repeat was a no-op and both installed aliases wrote byte-identical plans. |
| Layout regression | Use synthetic equivalents of [Templates](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3352-36045) with 17 items, Structure with 7 and [Pricing](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2135-847) with nine items plus heading. Exercise five-column longest-first, 5 × 3 rejection and 5 × 4 success for 17, inside a category and across categories. Verify no overlaps or detached labels. | Passed for synthetic 17, 7 and 9 item groups. Five-column layout kept labels attached. A 5 × 3 grid rejected 17 items and 5 × 4 accepted them. |
| Large page and cancellation | Use a shallow fixture with thousands of nested descendants. Record visited nodes, elapsed time, progress and cancellation. Layout must skip irrelevant subtrees. Cancel a full scan mid-batch and confirm no writes or false unused results. | Passed in synthetic fixtures. A layout capture with 1,500 irrelevant example descendants visited fewer than 20 nodes. The full-scan progress callback cancelled before writes. The focused sandbox case took 67 ms. The planner also skipped a separate branch with 10,000 descendants. |
| Live read and manual handoff | With available access, compare one scoped read against the plugin and note missing permissions. For edits use the plugin sandbox. A real apply and undo require a separately authorized disposable copy. Follow the [manual guide](../testing/manual-testing.md#figma-design-tools). | Not run. The user requested the local results. No live Figma changes were made. |
| Existing app browser flows | No Studio or portfolio route changes are planned. Add the relevant browser checks only if scope changes. | Not applicable |

## Risk and rollback

- Treat clips of customer designs as private. Use a temporary directory, never persist a token, and remove only artifacts created by the run when no longer needed.
- REST and editor geometry can differ. If local transforms, siblings or permissions are incomplete, report missing context and block unsafe operations. A plan for a historical snapshot is preview-only.
- Keep integration changes separable. If a release candidate breaks the plugins, restore the previous build entries and catalog together, disable the affected new verbs and rerun the packed consumer checks. Preserve unrelated edits.
- If an authorized canvas apply fails, restore captured values in reverse order, verify the restored state and surface any remaining mismatches. Keep a single undo boundary. No publishing or production change is part of this plan.

## Execution checklist

- [x] **P1.1** Register the first native command and verify help, output and caller-relative paths.
- [x] **P1.2** Validate versioned snapshots and operation plans against fictional fixtures.
- [x] **P2.1** Read scoped Figma data and replay it offline with explicit coverage.
- [x] **P2.2** Expose the existing Figma-to-TSX generator through `figma tsx` with live and offline parity tests.
- [x] **P3.1** Audit duplicates and usage with honest coverage and stable finding IDs.
- [x] **P3.2** Export variables and prove DTCG compatibility with reviewed mappings.
- [x] **P3.3** Add `figma clean` and the Components cleanup view with explicit, reversible archiving.
- [x] **P4.1** Share masonry, grid and rename previews across plugin and CLI.
- [x] **P4.2** Validate and apply reviewed plans in the plugin sandbox with rollback.
- [x] **P4.3** Add `figma compact`, the `squash` alias and bottom-up fitting for categories and their containers.
- [x] **P5.1** Verify the packed consumer, update guides, regenerate catalogs and record the changeset.
- [ ] **P5.2** Complete the final verification pass and record remaining limitations.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
| P1.1 | Standalone source CLI lists doctor and emits one native JSON report with no token. Focused routing tests also pass for legacy Code Connect passthrough. |
| P1.2 | Focused tests pass for ordered snapshot round trips, duplicate IDs, cycles, impossible geometry, plan version and allowed operations, bounded cursors and private artifact writes. |
| P2.1 | 20 focused tests passed for scoped, version-pinned REST reads, unavailable coverage, bounded sibling capture, cancellation and offline replay. Live Figma read not run. |
| P2.2 | 24 focused tests passed including TSX parity across mock REST, offline replay and plugin sandbox. Synthetic TSX typechecks against public UI exports. |
| P3.1 | Audit fixtures count hidden and nested references, preserve stable findings and withhold non-use conclusions when the scan is incomplete. |
| P3.2 | Token and comparator fixtures cover aliases, modes, partial coverage and detecting changed values separately from changed aliases. |
| P3.3 | Core and organizer sandbox cover file-scoped eligibility, known code mappings, hidden dependencies, snapshot export and explicit archive with undo. |
| P4.1 | Synthetic 17, 7 and 9 item cases cover grid capacity, masonry, headings, linked and locked labels, and literal rename conflicts. Built organizer routes column previews through the shared planners. |
| P4.2 | Organizer sandbox checks foreign, historical, cancelled, expired and changed previews, exact regeneration and one undo boundary. Executor checks rollback after an injected setter failure. |
| P4.3 | Core and organizer cases cover bottom-up fitting, bounds and label preservation, reduced occupied area and an empty second preview. |
| P5.1 | All four package rehearsal tests passed. A standalone consumer replayed inspect, TSX, audit, cleanup, compact, squash and validate without a token. Both archived plugin scripts loaded. Catalog, guides and Devtools minor changeset are updated. |
