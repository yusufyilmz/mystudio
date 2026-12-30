# repo-pr in this repository

- Update the [manual testing section](../../manual-feature-guide/SKILL.md) of each new or changed feature.
- Verify with `pnpm verify --ai` and the [gates](../../../../AGENTS.md#verification-gates). `pnpm pr:new` runs `verify` itself, and CI runs documentation checks and Secret Scan for [docs-only changes](../../../../docs/testing.md#parallel-ci-jobs). Other ready PRs get typechecks and affected tests and builds.
- [CI](../../../../.github/workflows/ci.yml) runs affected app journeys only on pushes to `main`. UI package changes still trigger screenshots on ready PRs and pushes to `main`. Reproduce affected Playwright specs [locally](../../../../docs/testing.md#focused-runs).
- The description starts from the [PR template](../../../../.github/pull_request_template.md). Titles read like "Fix PageForge draft renames and public layouts" and commits use Conventional Commits.
- [Weekly analysis and quality](../../../../.github/workflows/ci.yml) runs separately on Mondays. PRs skip these reports.

| Request                      | Command                                            |
| ---------------------------- | -------------------------------------------------- |
| Open a draft PR              | `pnpm pr:new --title "<title>" --body-file <file>` |
| Commit staged files and push | `pnpm pr:commit-push --ai "<type>: <summary>"`     |

`pr:new` needs a clean tree. Without `--body-file` it skips the template. `pr:commit-push` formats changed files and runs `verify` first. Avoid `pr:stage-commit-push` in a shared checkout because it stages everything.
