# Documentation

## When to read

Use this index when the owning guide is unclear.

| I want to… | Start here |
| --- | --- |
| Run an app locally | [Start locally](../README.md#start-locally) and [select the app’s database](../README.md#local-database-commands) |
| Build a page | [Choose the layout](designs/page-layout.md#layout-ownership), then [find a shared component](../.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index) |
| Use `@mystudio/ui` in an app | [Install the package](../public-packages/ui/docs/npm.md), [load CSS](../public-packages/ui/docs/styling.md) and [wire up controls](../public-packages/ui/README.md) |
| Change a shared component, theme or effect | [UI package guide](../public-packages/ui/docs/README.md) |
| Review a design against Figma | [Design rules](designs/ui-review.md#ui-review) and [Storybook checks](../public-packages/ui/docs/storybook.md) |
| Find a design decision or audit result | [Design registers](designs/README.md) |
| Check whether a feature is available | [Feature availability](features.md#availability) and [Studio guides](dev-studio/README.md) |

## Hubs

- **Code ownership** — [Where code goes](conventions.md#where-code-goes), [workspace ownership](architecture.md#workspace-ownership) and [dependency boundaries](architecture.md#enforced-workspace-boundaries).
- **Testing** — [Focused runs](testing.md#focused-runs), [manual workflows](#current-studio-workflows) and [CI jobs](testing.md#parallel-ci-jobs).
- **Operations** — [Deployments](deployments.md), [logging and monitoring](observability.md) and [release boundaries](reference/pageforge-release-boundaries.md).

To search by topic, run `pnpm --silent lookup "where code goes" --limit 1 --max-tokens 1000` from the repository root. For a Figma node or variable, use the [record lookup](designs/ui-review.md#look-up-a-record).

## App guides

The [Studio index](dev-studio/README.md) covers the editor, portfolios and PageForge. For shared infrastructure, see [package integration](reference/shared-packages.md) and [Trello](../packages/trello/README.md).

## Features

| Task | Guide |
| --- | --- |
| Work on a Studio feature | [Accounts and editing](dev-studio/README.md#accounts-and-editing) · [Sections and CV](dev-studio/README.md#sections-and-cv) · [AI composer and design](dev-studio/README.md#ai-composer-and-design) · [Premium, billing and assistants](dev-studio/README.md#premium-billing-and-assistants) |
| Arrange a page | [Combine columns](../packages/pageforge/README.md#arrange-sections-in-page-builder) · [Full-width hero](../packages/pageforge/README.md#build-a-full-width-hero) · [Desktop and phone checks](testing/manual-testing.md#pageforge-grouped-layout) |
| Change a section | [Section builder](../packages/pageforge/README.md#section-builder-reference) · [Section contract](../packages/pageforge/docs/section-contract.md) · [Family inventory](../packages/pageforge/docs/section-builder-inventory.md) |
| Review server access and publishing | [PageForge release boundaries](reference/pageforge-release-boundaries.md) · [Portfolio access review](../SECURITY.md#portfolio-access-review) |

## Current Studio workflows

Read the [shared prerequisites](testing/manual-testing.md#before-you-start), then pick a [feature checklist](testing/manual-testing.md#contents). Use the [template](testing/manual-testing.md#template) when adding a workflow.

To print a single checklist with its nested steps and evidence, replace `i18n` with the feature heading.

```sh
awk -v topic='i18n' '/^## / { if (show) exit; show = ($0 == "## " topic) } show' docs/testing/manual-testing.md
```

## Reference

Keep each instruction in one place. Link to it from the other guides.

| If the change affects… | Update |
| --- | --- |
| What a screen should look like across apps | [Design guidance](../DESIGN.md) |
| How to use, implement or test a package | The package’s README and docs, for example [shared UI](../public-packages/ui/docs/README.md) |
| A decision spanning apps and packages | [Reference records](reference/README.md) for integration or access, [design registers](designs/README.md) for layout or design audits |
| What a reviewer observed on a specific date | The owning task or a private review record. Keep reproducible [design checks](designs/ui-theme-audit-plan.md#december-audit-findings) in Git. |

After changing guides, run `pnpm check:links` and `pnpm check:docs` from the repository root.
