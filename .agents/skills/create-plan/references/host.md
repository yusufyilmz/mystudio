# create-plan in this repository

- Use `docs/plans` for current work and supporting files. Check [Implementation plans](https://app.notion.com/p/44431f7bdb5681228ae4e627328fa242) in Notion for previous decisions before starting a replacement.
- For an authorized cleanup, update the existing Notion copy and index with the disposition and successor. Verify the latest local edits are included. Copies do not sync automatically. Keep task status on the owning roadmap cards and preserve the original checklist as history.
- Read the [engineering conventions](../../../../docs/conventions.md) and the [architecture](../../../../docs/architecture.md) before writing a plan.
- New and changed features update the [manual guide](../../manual-feature-guide/SKILL.md) and `docs/testing/manual-testing.md`.
- Verification commands: `pnpm exec vitest run --project <workspace-name> <test-file>`, `pnpm verify --ai` and `pnpm test:e2e:devstudio` for Studio browser flows.
