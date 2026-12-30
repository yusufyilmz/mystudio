# Contributing to DevHub Showcase

Start with [README.md](README.md), [architecture](docs/architecture.md) and [conventions](docs/conventions.md). Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md).

## Set up a workspace

1. Fork the repository if you do not have write access, then clone your fork.
2. Use the Node engine and exact pnpm package-manager version in [package.json](package.json).
3. Run `pnpm install --frozen-lockfile`.
4. Use the [MyStudio quick start](README.md#start-locally) for the app you're changing.
5. Keep local credentials in the owning app and use synthetic records.

Create a focused branch from current `main`, such as `docs/testing-guide` or `fix/profile-validation`. Inspect existing local changes before editing; do not reset another contributor's work.

## Implement a change

Trace the feature from its route through validation, service and repository. Put shared UI and domain behavior in their existing packages. Read the relevant [.agents skills](AGENTS.md) for ownership, sections and compatibility rules.

For persisted fields, update types, validation, defaults, import/save boundaries and rendering together. Existing documents must continue to work when the new field is absent. Test anonymous, owner and unauthorized-user behavior when changing access.

External dependencies use `catalog:` with versions in `pnpm-workspace.yaml`; internal packages use `workspace:*`. Dependency changes must include the regenerated `pnpm-lock.yaml`. Do not add another package manager or reintroduce Prisma.

Schema changes need a reviewed migration and evidence from an isolated database. Building the app is not authorization to alter production records, grant roles, publish a profile or transfer ownership.

## Prepare a pull request

For a change that affects npm users, run `pnpm changeset` at the root. Select the affected shared packages and their bump types, then describe what consumers should know. Include the generated Markdown file in the PR and preview it with `pnpm changeset:status`. Leave versions and changelogs to the [release PR](docs/deployments.md#npm-package-checks). App-only and internal changes need no changeset.

Run `pnpm pr:prepare` before committing. Biome formats and organizes imports in files changed since the merge base with `origin/main`, including pending edits and non-ignored new files. If the base is unavailable, it covers local changes against `HEAD`. It then regenerates and checks workspace catalogs and the agent guide, leaving the results unstaged for review.

- `pnpm pr:commit-push` runs `pnpm precommit` on staged files, then `pnpm verify`, before it commits and pushes. If a catalog or the agent guide is out of date, run `pnpm pr:prepare`, review the diff and stage the intended files before retrying.
- `pnpm pr:stage-commit-push` prepares the working tree before staging everything and running `pnpm verify`.
- `pnpm pr:new` prepares the feature branch and runs `pnpm verify` before pushing. If any uncommitted files remain, it stops so you can review and commit them. On success it pushes the branch and creates a draft PR.

## Verify before opening a PR

Both Husky hooks use `devtools check`. The root scripts show which checks each hook runs.

```json
"precommit": "devtools check --staged --fix --pretty",
"prepush": "devtools check --changed=origin/main lint typecheck lint:docs check:links test:verify --pretty"
```

`--staged --fix` runs lint-staged once, then checks the result in the Git index. Biome runs before Markdownlint because both can edit Markdown files. Use `pnpm check` for read-only staged checks.

Pre-push and `pnpm verify` both run `pnpm test:verify` against `origin/main`, including affected Devtools tests. If the branch base is unavailable, both run `pnpm test`. Use `pnpm test:affected` on demand for complete suites in affected workspaces.

For lint and typechecks, the hook compares against the remote commit supplied by Git, or the merge base with remote `main` for a new branch. Missing or divergent push history triggers full lint and typechecks. Changed documents also bring in the guides that link to them. Push the checked-out commit so the checks run on the intended code. Tag-only pushes and deletions skip the hook.

For a custom base, run `pnpm exec devtools check --changed=HEAD~1 lint typecheck`. Preview the hooks with `pnpm precommit --list` and `pnpm prepush --dry-run`.

During development, use `pnpm test:changed` for local edits and `pnpm check` for staged changes. Run `pnpm verify` before opening a PR. For [documentation-only changes](docs/testing.md#parallel-ci-jobs), CI runs documentation checks and Secret Scan in parallel. Other ready PRs get workspace typechecks, affected builds, unit tests and app browser tests. UI package changes also trigger screenshots.

```sh
pnpm verify
pnpm exec playwright install chromium
pnpm test:e2e
```

See [testing](docs/testing.md) for focused runs, CI parity and limitations. Documentation-only edits need checked links, commands and source claims; still report whether the standard checks ran. Do not mark skipped checks as passing.

Review keyboard access, focus, mobile overflow, loading/empty/error states and reduced motion for UI changes. Rebuild production output before rerunning browser tests after an application change.

## Pull requests

Use a title that describes the result, such as `fix: preserve private CV access after username changes`. Keep unrelated refactors separate.

Explain:

- The problem and resulting behavior.
- Relevant compatibility, privacy or migration effects.
- Tests actually run, failures and blocked verification.
- Screenshots for visible changes, using synthetic content.
- Any manual setup required after merge.

Do not include environment values, credentials, real CV uploads, private profiles or raw production logs. Preserve license notices when adapting third-party code. Let `Verify` finish before merging; a PR does not itself deploy production.

## Review and maintenance

Address review feedback with focused changes. Avoid weakening types, lint rules, complexity limits or assertions to make CI pass. When behavior or commands change, update the relevant guide in the same PR. Record known limitations explicitly rather than implying an integration is active merely because setup instructions exist.
