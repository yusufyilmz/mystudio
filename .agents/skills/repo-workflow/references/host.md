# repo-workflow in this repository

Follow [Start locally](../../../../README.md#start-locally). The README also lists the [database](../../../../README.md#local-database-commands) and [everyday](../../../../README.md#everyday-commands) commands. These are easy to miss:

- `pnpm start` runs `pnpm --filter devstudio start` to serve the built app.
- `pnpm --filter storybook-app storybook:kill` stops Storybook on port 6006 and `storybook:clean` deletes its optimizer cache.

Checks:

- [Verification gates](../../../../AGENTS.md#verification-gates), [focused runs](../../../../docs/testing.md#focused-runs) and [standard checks](../../../../docs/testing.md#standard-checks).
- Use `pnpm lint` and `pnpm test:changed` locally. Before a PR, run `pnpm verify --ai`. It shares `pnpm test:verify` with pre-push, including affected Devtools tests. Run tests that read changed files directly by path. Use `pnpm test:affected` for optional workspace coverage.
- After changing exports or catalog inputs, run `pnpm generate:catalogs --ai` and `pnpm check:catalogs --ai`.
- Hosted jobs are in [CI](../../../../.github/workflows/ci.yml). [Diagnose failures](../../../../docs/testing.md#diagnose-failures) covers browser ports and reports.
