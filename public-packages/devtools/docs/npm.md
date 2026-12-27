# @mystudio/devtools

A Node.js 26+ command line toolkit for TypeScript workspaces. Install it in the repository that owns your source files and configuration.

```sh
npm install --save-dev @mystudio/devtools
npx devtools --help
npx cli-agents --dry-run
npx cli-lookup Button --limit 3
```

Run these commands at the project root. `cli-agents --dry-run` previews agent instructions without writing them. `cli-lookup` searches workspace symbols and documentation.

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

## Shared presets

- In `tsconfig.json`, set `"extends": "@mystudio/devtools/typescript/react-library.json"` for React libraries. The TypeScript directory also exports `base.json`, `build.json`, `library.json`, `nextjs.json` and `node.json`.
- In `biome.json`, set `"extends": ["@mystudio/devtools/biome/nextjs.json"]`. Node and UI presets are available under the same directory.
- For library builds, install `tsdown` and import `defineLibraryConfig` from `@mystudio/devtools/tsdown`. Other commands do not require tsdown.
- For dependency checks, extend `@mystudio/devtools/checks/dependency-cruiser.cjs` from a CommonJS configuration.

## Host configuration

Set `packageManager` to `npm@<version>` or `pnpm@<version>` in `package.json`. Without a pin, the CLI uses npm for an npm lockfile and defaults to pnpm for a pnpm workspace or when no lockfile exists. Install the tools your checks call, including Biome, Turbo, dependency-cruiser or markdownlint-cli2. The CLI includes default check files. Override individual files under `.config` or set `checkConfigDirectory` in `repo-cli.json` to a directory relative to your project root.

For catalog guides with custom registry markers, set `catalogRenderer` in the invoking project's `repo-cli.json` to a trusted local module. Its default export takes the template, the contents of `registry.json` and the package name, and returns the rendered Markdown. Ordinary guides need no renderer.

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
