# @mystudio/devtools

A Node.js 26+ command line toolkit for TypeScript workspaces. Install it in the repository that owns your source files and configuration.

```sh
npm install --save-dev @mystudio/devtools
npx devtools --help
npx cli-agents --dry-run
npx cli-lookup Button --limit 3
```

Run these commands at the project root. `cli-agents --dry-run` previews agent instructions without writing them. `cli-lookup` searches workspace symbols and documentation.

## Output formats

Use `--format=text` for the command's usual output, `--json` for one JSON document on stdout or `--ai` for concise local output. AI prints a line per finding and counts on checks with structured diagnostics, compact JSON on other native reports and plain text for delegated tools. Conventions, security scan, skill checks and inventory, lookup, Figma diff, `ci changes` and dashboards preserve their report data. Other commands stream a JSON object with an `output` array of stdout lines and an `exitCode`. Stderr stays separate and the process keeps its exit status.

Use `--pretty` for two-space indentation and `--no-pretty` for compact JSON. JSON mode defaults to indentation on terminals and compact output in pipes. Lookup defaults to compact JSON and highlights pretty terminal output in process, without jq. AI stays compact and uncolored. For other modes `NO_COLOR` or `--no-color` takes precedence over `--color`. Otherwise color is automatic and respects `TERM=dumb` and `FORCE_COLOR`. JSON pipes are uncolored unless you pass `--color` explicitly.

```sh
npx devtools check conventions --errors --ai
npx devtools skills list --json --no-pretty
npx devtools check lint --format --json
```

The long forms `--format json` and `--format ai` are also accepted. Commands with a built-in `--json` keep their original formatting and schema. Display flags can appear anywhere before the literal `--`. Bare `check lint --format` still selects Biome formatting. Use `--format -- json` to pass a path named `json` to Biome. Help and version stay readable as text. JSON and AI modes run dashboards in the terminal and reject web-only options.

## Conventions policies

Run `npx devtools check conventions --list-rules` to see the built-in rules. Set project and package levels under `conventions.rules` and `conventions.packages` in `repo-cli.json`. Put rule-specific path exclusions under either scope's `ignore` map. Project patterns start at the repository root and package patterns start at the owning workspace.

Use `--explain <rule> --path <file>` to see the winning setting and matched ignores. Preview changes with `--fix --dry-run --report --json`. A filename fix can also move matching companions and repair imports. The preview identifies blocked groups and all dependent paths.

## Local AI dashboard

Run a command from the folder you want to inspect. Each command opens the corresponding view in your browser. Use the sidebar to switch views. Use Ctrl+C in the terminal to stop the server. Keep the printed URL private because it contains the local access token.

```sh
pnpm exec devtools skills
pnpm exec devtools agents --cwd apps/devstudio
pnpm exec devtools ai-report --days 7
pnpm exec devtools skills --cli --filter enabled --search react
pnpm exec devtools agents --cli --filter disabled
pnpm exec devtools ai-report --cli --days 30
```

Use `--web` for the default browser view, `--no-open` to print the local URL without launching a browser, or `--cli` to stay in the terminal. The existing `skills install`, `skills symlink`, `skills validate` and `skills scaffold` commands still work.

### Scope and switches

Skills come from local `.agents/skills`, `.claude/skills`, `.codex/skills` and `.cursor/skills` directories along the Git root to working directory path and in your home directory. Linked copies share one entry. Different installations with the same name stay separate. Managed system skills are read only. The inventory shows files on disk and cannot see remote plugins, runtime permissions or every provider setting.

Agents shows the default Codex instruction order from the user directory through the Git root to the working directory. Without a Git root it checks just the user and working directories. A nonempty `AGENTS.override.md` shadows `AGENTS.md` in the same directory. Check the notes on each card. Enabled means the file has its normal name. Custom fallback names and context byte limits can change what a session actually reads.

Use a switch or run `pnpm exec devtools skills --disable ID` with the ID from the terminal list. Restore with `--enable ID`. The same options work for `agents`. Disabling appends `.devtools-disabled` to the filename and restoring removes the suffix. These changes affect every linked client. User files affect all projects. Tracked files will appear changed in Git and generators may recreate them. Restore before committing or regenerating. When both filenames exist the tool refuses to overwrite either. Start a new AI session after changes.

### Reading usage

The report reads local Claude Code project logs and Codex session logs for the last 1, 7 or 30 days. It respects `CLAUDE_CONFIG_DIR` and `CODEX_HOME`. It includes recorded working directories at or below the selected folder. It only returns usage metadata to the browser. Refresh to rescan. Empty or incomplete results can mean logs are missing, have a different format or were recorded in another folder.

The last turn token count approximates context. The percentage appears only when the log includes a context limit. Last seen refers to recorded activity. The cost estimate uses standard [Claude](https://platform.claude.com/docs/en/about-claude/pricing) and [OpenAI](https://developers.openai.com/api/docs/pricing) API token rates for recognized models. Unpriced records count toward usage only. Subscription charges, quotas, special tiers, tool fees and live context contents are unavailable.

## Manage, find and install skills

```sh
pnpm exec devtools skills list --global --json
pnpm exec devtools skills list --source vercel-labs/agent-skills
pnpm exec devtools skills disable skill-a skill-b --scope folder --dry-run
pnpm exec devtools skills enable skill-a skill-b --project
pnpm exec devtools skills remove skill-a --global --dry-run
pnpm exec devtools skills remove skill-a --global --yes
pnpm exec devtools skills apply ./skills-cleanup-plan.json --dry-run
pnpm exec devtools skills find react --owner vercel
pnpm exec devtools skills install --source owner/repo --skill exact-skill --dry-run
```

Use an exact name or current inventory ID, and select a scope where names repeat. Permanent removal requires confirmation or `--yes`. The [inventory and plan schemas](https://github.com/yusufyilmz/mystudio/blob/main/public-packages/devtools/README.md#inventory-batch-actions-and-cleanup-plans) explain JSON fields, supported actions and recovery after a failed preflight.

The dashboard uses green Project, violet User, slate System and amber Folder cards. Enabled/disabled state is shown separately. Filter by source and review each card's verified agent badges before selecting actions. **Find & Install** searches the official registry and previews the selected source, exact skill names, scope and agents. Browse [skills.sh](https://skills.sh/) if registry search is unavailable. See [external installation](https://github.com/yusufyilmz/mystudio/blob/main/public-packages/devtools/README.md#find-and-install-external-skills) for supported source formats and recovery after a partial result.

## Manage shared skills

Install the skill once in each project. Then ask a coding agent with terminal access to “Use manage-skills to audit installed skills and preview available updates.”

```sh
pnpm exec devtools skills install manage-skills
pnpm exec devtools skills install --update --dry-run
pnpm exec devtools skills install --update
```

For a shortcut, add `"skills:update": "devtools skills install --update"` to the project's scripts. Upgrade `@mystudio/devtools` first to get newer instructions. Use named installs for new skills.

`--update` refreshes enabled skills under `.agents/skills` whose folder and entry name match a bundled skill. It replaces edits in shared files and refreshes catalog blocks. Review the preview first and keep local notes in `references/host.md`. Disabled skills, other project files and user installations are left alone.

## Shared presets

- In `tsconfig.json`, set `"extends": "@mystudio/devtools/typescript/react-library.json"` for React libraries. The TypeScript directory also exports `base.json`, `build.json`, `library.json`, `nextjs.json` and `node.json`.
- In `biome.json`, set `"extends": ["@mystudio/devtools/biome/nextjs.json"]`. Node and UI presets are available under the same directory.
- For library builds, install `tsdown` and import `defineLibraryConfig` from `@mystudio/devtools/tsdown`. Other commands do not require tsdown.
- For dependency checks, extend `@mystudio/devtools/checks/dependency-cruiser.cjs` from a CommonJS configuration.

## Host configuration

Set `packageManager` to `npm@<version>` or `pnpm@<version>` in `package.json`. Without a pin, the CLI uses npm for an npm lockfile and defaults to pnpm for a pnpm workspace or when no lockfile exists. Install the tools your checks call, including Biome, Turbo, dependency-cruiser or markdownlint-cli2. The CLI includes default check files. Override individual files under `.config` or set `checkConfigDirectory` in `repo-cli.json` to a directory relative to your project root.

For catalog guides with custom registry markers, set `catalogRenderer` in the invoking project's `repo-cli.json` to a trusted local module. Its default export takes the template, the contents of `registry.json` and the package name, and returns the rendered Markdown. Ordinary guides need no renderer.

## Figma plugin

In Figma Desktop, select **Plugins → Development → Import plugin from manifest** and choose `node_modules/@mystudio/devtools/dist/design/figma/plugin/manifest.json`. Open **@mystudio/figma** to arrange layers, inspect local variables and styles, check component usage or preview name changes. Keep the manifest, script and panel together.

For **@mystudio/figma-to-tsx**, import `node_modules/@mystudio/devtools/dist/design/figma/tsx/manifest.json` separately. Select a frame or instance, enter a component name and click **Generate TSX**. The plugin uses the UI catalog and token snapshot bundled with this release. Compare the displayed UI version with your installed `@mystudio/ui`. Inspect **Tokens** and **Review** before copying the code. Your React app supplies the required data, actions and missing assets.

## Using the installed commands

Try `npx devtools generate agents --dry-run`, `npx devtools check exports` or `npx devtools check links --no-external` from the client root. A named package can run `npx devtools generate catalog` and then `npx devtools check catalogs`. These commands work in a single project or a workspace.

- `check-build`, `check-types`, `check-unit`, `check-coverage` and `check-lint` run the client's `build`, `typecheck`, `test`, `test:coverage` and `lint` scripts. `checks` discovers `check:<name>` scripts.
- `check`, `verify` and `health` require Turbo task groups in the host. Git workflows need a Git checkout. The license check needs pnpm.
- For affected checks, pass `--base <ref>` to override the comparison supplied by Turbo. In GitHub Actions, pass `--github-output "$GITHUB_OUTPUT"` to `health --pr` to write the job summary output.
- `typegen` needs local Supabase, Biome and a project-relative `supabase.typesFile` in `repo-cli.json`.
- `sync-ui-models` reads `uiModels.files` from that file. Map each output under `uiSource` (default `src`) to a project-relative TypeScript source. Use `--dry-run` to preview changes.
- `ci playwright-summary "Browser tests" results.json` prints Markdown. `ci visual-report results.json screenshots/ [output.html]` embeds PNG baselines and differences in an HTML page. Paths are relative to the current directory.
- `figma diff` uses `figma.fileUrl`, `figma.pages` and a project-relative `figma.register` CSV in `repo-cli.json`. The CSV needs the columns `record,figma_nodes,export,source,stories,tests,css,code_connect` and one `family` row per mapped component. Supply `--from before.json --to after.json` for offline snapshots or set `FIGMA_ACCESS_TOKEN` for online comparisons. The other `figma` commands use the project's Code Connect CLI and `figma.config.json`.
- `check-ui-effects` reads Code Connect mappings under `uiSource` and project snapshots in `ui-effects/` under `checkConfigDirectory` (default `.config`), or `ui-effects-` prefixed files in that directory. Set the first entry in `figma.pages` for a design library export.
