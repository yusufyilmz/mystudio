# App deployments and free GitHub Actions

## When to read

Use this guide to check how CI selects a production release and to find the workflow that owns it. The [workspace CI](../.github/workflows/ci.yml) verifies the monorepo and deploys Mystudio on eligible main runs.

## What deploys

[Main CI / CD](../.github/workflows/publish.yml) handles pushes to `main` and calls [CI](../.github/workflows/ci.yml) once for the pushed commit. CI handles PRs, manual runs and schedules directly. The [prepare step](../public-packages/devtools/mystudio/ci/prepare.ts) compares the whole PR or push. [Documentation-only changes](testing.md#parallel-ci-jobs) run documentation checks and Secret Scan in parallel without deploying. Other drafts run lint, types and selected unit tests. Missing history broadens the build and unit test selection.

On ready PRs and main, Verify requires code quality and the selected builds, unit tests, screenshots and secret scan. [App E2E](../.github/workflows/e2e.yml) runs only on pushes to `main` and only for affected apps. Only changes under `public-packages/ui/` trigger automatic screenshots. App E2E reports separately for now. Studio and Pages can deploy while E2E runs. On mixed changes, Changesets waits for the CI workflow to return. Its release decision uses Verify and ignores separate E2E and deployment results.

The following rules select deliveries on main.

| Destination | Selection |
| --- | --- |
| Studio on Vercel | An affected Studio production build and a matching app or shared path. Manual `studio` also deploys from main. |
| [Storybook on Pages](../.github/workflows/storybook.yml) | Pushes with relevant combined site changes. Reuse the validated artifact. |
| [npm](../.github/workflows/publish.yml) | Changesets or public package manifests on a regular push. Only a confirmed Changesets release merge can publish. |

Manual `verify` does not deploy. The other manual targets are `browser`, `storybook` and `weekly`. [Weekly analysis and quality](testing.md#parallel-ci-jobs) runs in one job every Monday at 09:17 Madrid time, independently of PRs and releases.

[Dependabot](../.github/dependabot.yaml) checks every other Monday at 09:00 Madrid time. Production and development npm dependencies have separate groups. GitHub Actions has its own group. Docker groups the same image across both apps and the dev container, excluding Node major upgrades. Check the image tag against `.nvmrc` before merging.

The [cooldown](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#cooldown) is seven days for npm major releases and three days otherwise. Security updates can arrive immediately. Dependabot PRs use normal affected CI. Changes to the shared catalog can select both apps. Chromatic skips runs started by Dependabot.

## Shared GitHub actions

Other repositories can use `yusufyilmz/mystudio/.github/actions/<name>@<full-commit-SHA>`. Pin all actions to the same reviewed commit. After checkout, `setup-workspace` reads `packageManager` and `.nvmrc` and installs the frozen lockfile. Use `release: "true"` for an uncached install without lifecycle scripts. Run `setup-chromium` after installation. Use `pr-comment` with a stable `id` and `body` in a separate trusted job with pull request write permission and no PR checkout.

For jobs selecting tests before installation, `yusufyilmz/mystudio/public-packages/devtools/ci@<full-commit-SHA>` returns the absolute path of the dependency-free TypeScript entry point in its `module` output. Assign that output to `MYSTUDIO_CI_MODULE` only in the step that imports it. Use the pinned Node version to import it. Installed consumers can import `@mystudio/devtools/ci` instead. Each consumer owns its path rules and journey groups. An empty journey selection means run the entire suite.

## npm package checks

[CI](../.github/workflows/ci.yml) checks the full diff of ready PRs for changes to public packages, Changesets and release inputs. After Verify and Code quality pass, Validate npm archives checks the Changesets, runs release tests and rehearses installation and publication for all three packages. New revisions cancel older validations. `pnpm verify:changeset` compares the working tree with the merge base of `origin/main` or `--since <ref>`. It includes committed, staged, unstaged and untracked changes. Each changed public package needs a new or updated `.changeset/*.md` file naming it with a patch, minor or major bump and a summary. One file can cover several packages. Existing unchanged notes, empty changesets and `none` bumps do not count.

The command skips private workspaces, tests, stories, internal tooling and documentation outside the published guides. On PRs, Unit tests covers affected workspaces and Code quality handles boundaries, security and types. [Main CI / CD](../.github/workflows/publish.yml) starts Changesets only for eligible pushes. Version PR updates and npm publishes each have their own queue. Run `pnpm test:publish` for the archive rehearsal alone.

### Release a package

1. Run `pnpm changeset` in the feature branch. Select only the affected packages and write a short note for consumers. Use patch for a fix, minor for a compatible feature and major for a breaking change. Include the generated file under `.changeset/` in the feature PR. Preview pending versions with `pnpm changeset:status`.
2. Merge the feature PR. With pending notes, `select-mode` selects `version` and skips packing and publishing. The [Changesets action](https://github.com/changesets/action) runs `pnpm changeset:version` on a release branch. It opens or updates a PR that removes the notes and updates each selected manifest and `CHANGELOG.md`. The [configuration](../.changeset/config.json) versions the three public packages independently and excludes apps and internal packages.
3. Review the versions and changelogs in **chore: release shared packages**. The bot puts `[skip ci]` on its generated commit to [skip PR workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs). If you add required status checks to `main`, revisit this setting because skipped workflows can leave required checks pending.
4. Merge the release PR into `main` to start publishing automatically. Keep `[skip ci]` out of the final merge or squash message. On a push to `main`, the workflow [looks up the PR for that commit](https://docs.github.com/en/rest/commits/commits#list-pull-requests-associated-with-a-commit). It requires a merged PR from the GitHub Actions bot's `changeset-release/main` branch in this repository, with the exact pushed commit as its merge SHA. An approval, a closed PR, a force push or a regular feature merge cannot publish.

On a regular push to `main` that only removes Changesets, increases package versions and updates changelogs, Prepare checks the Git diff with Node and returns the release decision to `publish.yml`. It skips the normal workspace install, Code quality, Verify, builds, tests and app deployments. The release workflow still checks the bot merge, validates the archives and publishes the selected packages. Any source, dependency or configuration edit restores normal selection. The PR title alone cannot skip checks.

In publish mode, the workflow compares the release merge with its first parent. It selects a package only if a removed changeset names it and its stable version increased. A manual version edit alone cannot trigger a release. Missing history and invalid versions for a selected package fail validation.

On the release branch, run `node public-packages/devtools/mystudio/pack/release.mjs --check-version "$(git rev-parse origin/main)"` to preview selection without contacting npm. For example, `releases=ui` selects UI alone. An empty `releases=` skips publication. To rehearse versioning locally, use a disposable checkout because `pnpm changeset:version` edits manifests and consumes pending notes.

For a [local release](../public-packages/devtools/README.md#check-a-local-npm-release), preview with `pnpm devtools publish --force --dry-run`. The live command uses your npm account and prompts for 2FA when needed.

### Before an automated release

1. In GitHub **Settings → Actions → General**, enable **Allow GitHub Actions to create and approve pull requests**. Confirm publishing rights for the `@mystudio` scope and check each package's current version. Configure the GitHub `npm` environment for `main` and set any required reviewers.
2. Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for each package using owner `yusufyilmz`, repository `mystudio`, workflow `publish.yml` and environment `npm`. Keep `publish.yml` as the entry point because npm checks the calling workflow. Allow direct publication. If a new package needs an initial authenticated publish, put a short-lived granular token with the required package or scope write permissions in the environment secret `NPM_TOKEN`. Remove the secret after switching to trusted publishing.
3. Run `pnpm test:publish` to rehearse locally. The npm dry run uses an offline, disabled registry. The consumer installs need registry access or a populated pnpm store. Set `NPM_RELEASE_DIR` to a new temporary directory to keep the tested tarballs. Local rehearsal does not publish.

### What gets published

| Package | Contents verified in the consumer |
| --- | --- |
| [Dev tools](../public-packages/devtools/docs/npm.md) | Compiled CLI, declarations, templates and presets. The three commands run in a standalone app. |
| [Services](../public-packages/services/README.md) | Compiled modules and declarations. Tests cover portable imports and optional providers separately. |
| [UI](../public-packages/ui/docs/npm.md) | Compiled React modules, declarations and CSS plus styling guidance. All subpaths resolve without stories, tests or app media. |

The [packaging step](../public-packages/devtools/mystudio/pack/candidate.mjs) keeps the workspace version and removes development dependencies and scripts only in the temporary archive. On release merge, `pack` builds only the packages selected by Changesets and the version check. It runs the [consumer tests](../public-packages/devtools/mystudio/pack/npm-packages.node-test.mjs). CI calls this workflow only after Verify succeeds for the same SHA. There is no separate CI lookup or wait. The `publish` job verifies the archive checksums, then checks each selected manifest and registry version before publishing with provenance. Only this job can request an OIDC token.

npm publishes packages individually. If a run stops after a partial release, rerun the failed job with the original artifacts. The [release script](../public-packages/devtools/mystudio/pack/release.mjs) skips an existing version with matching integrity and stops on different bytes. For a conflicting version, investigate the existing release and add a new changeset for that package. Confirm each released version and its provenance on npm after publication.

## Existing deployment target and configuration

| Application | Vercel project | Root directory   | Public URL                                  |
| ----------- | -------------- | ---------------- | ------------------------------------------- |
| Mystudio    | `mystudio`     | `apps/devstudio` | [Mystudio](https://mydevstudio.vercel.app/) |

The [Studio deployment job](../.github/workflows/ci.yml) passes `VERCEL_TOKEN`, `VERCEL_ORG_ID` and the Studio `VERCEL_PROJECT_ID` to the [deployment action](../.github/actions/deploy-studio/action.yml) after checking for newer relevant main changes. The app's [Vercel configuration](../apps/devstudio/vercel.json) disables native main deployments. Native PR previews use the ignored-build check to skip unaffected changes.

The Studio Vercel build copies linked public assets into real files and directories before Next.js packages them. Run `vercel build` in a disposable checkout when testing locally, since this step replaces the links in that checkout.

## Cutover and rollback

Check the selected app and Verify result for the release commit before changing hosting configuration. An app rollback and a database rollback are separate operations. Review the [manual deployment checks](testing/manual-testing.md#deployments) for release evidence.

## Free-only controls and their limits

- Every job requires a public repository and uses only standard `ubuntu-latest`. Jobs skip if the repository becomes private. Write permissions are scoped to the jobs that need them.
- [CI](../.github/workflows/ci.yml) retains fixture screenshots for one day. The [manual screenshot run](../.github/workflows/e2e.yml) keeps reports for one day and requested baselines for seven days. Release archives keep their own retention settings.
- Keep the repository cache ceiling at **10 GB**. Each isolated runner installs the frozen lockfile. Prepare warms the pnpm store. The shared setup action restores Turbo task results by runner, stage and toolchain. Turbo checks input hashes before reusing an entry. Production and fixture builds have separate caches. Archive validation and npm release installs use neither cache. Deployments use the verified Pages artifact or build with their production settings.
- Actions are pinned to full commit IDs, Vercel CLI to a reviewed exact version, jobs have timeouts and PR verification cancels obsolete PR runs.
- A repository workflow cannot promise future pricing or enforce account-wide billing. For a hard stop, open [GitHub Budgets and alerts](https://github.com/settings/billing/budgets), choose Actions, set the budget to **$0** and enable **Stop usage when budget limit is reached**, where available. Verify the scope covers this repository/account. This personal-account setting is not exposed by the connected APIs and must be confirmed in GitHub's UI. No paid plan has been enabled by this work.
- Vercel hosting is separate from GitHub Actions. Check the target team's limits before changing the deployment workflow.

Primary references: [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [budget enforcement](https://docs.github.com/en/billing/how-tos/set-up-budgets), [Vercel Git deployment controls](https://vercel.com/docs/project-configuration/git-configuration).

## Storybook on GitHub Pages

[CI](../.github/workflows/ci.yml) builds the combined site once in `apps/storybook-app/storybook-static` and checks its entries. Only a matching push to `main` uploads the site. After Verify passes, the [Pages workflow](../.github/workflows/storybook.yml) deploys that run's artifact. PRs, labels and manual runs cannot publish the site. Apply `ci:full` to a ready PR to run the [Storybook fixture tests](../.github/workflows/storybook.yml). To build it locally, run `STORYBOOK_SCOPE=combined pnpm --filter storybook-app build-storybook`.

The [selector](../public-packages/devtools/mystudio/ci/review.ts) checks the push for app stories, packages and shared configuration changes. A release limited to consumed changesets, public package changelogs and version fields skips Pages. Other manifest changes and missing history still select the site. The npm workflow still validates the merged archives.

Pages must use GitHub Actions as its publishing source. Keep deployed stories based on fictional fixtures; do not include production credentials or private data. When changing asset paths, verify both the Storybook manager and iframe under the repository subpath.

## Verification

Run `pnpm check` and `pnpm test` for workspace verification. Use actionlint for changes to GitHub workflow syntax and expressions.

Local selection previews do not deploy anything:

```sh
node public-packages/devtools/mystudio/ci/changes.ts --paths apps/devstudio/src/app/layout.tsx
node public-packages/devtools/mystudio/ci/changes.ts --paths public-packages/ui/src/example.tsx
node public-packages/devtools/mystudio/ci/changes.ts --paths docs/example.md
```

See the [manual acceptance guide](testing/manual-testing.md#deployments) for links, expected results and the distinction between local tests, configuration changes and a real post-merge production deployment.
