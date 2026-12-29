# Design registers

Plans and registers for the UI foundation and the token and effect audit.

[All documentation](../README.md) · [Shared UI](../../public-packages/ui/docs/README.md) · [Design system](../../DESIGN.md)

## Reference guides

| Task | Guide |
| --- | --- |
| Decide how a screen should look and behave | [Design rules and semantic tokens](../../DESIGN.md) |
| Look up a CSS role, density, shadow or motion setting | [Theme reference](theme-reference.md) |
| Compare variants, implementation and behavior | [Component recipes](component-recipes.md) |
| Verify Figma bindings, accessibility and release readiness | [Review and handoff](ui-review.md) |

## Current decisions

| Question | Where to look |
| --- | --- |
| Who renders the document, navigation and main content? | [Page layout ownership](page-layout.md#layout-ownership) covers single-layout apps and routes with different navigation. |
| Which colors, effects and motion rules should a screen use? | [Theme and token foundations](theme-reference.md#theme-and-token-foundations) and [effects and motion](theme-reference.md#effects-and-motion-variables). |
| Where does a token live and how can a host override it? | [Ownership and precedence](../../public-packages/ui/docs/styling.md#token-ownership-and-precedence) explains runtime behavior. [Changing tokens](../../public-packages/ui/docs/README.md#change-a-token-or-effect) points to the source files. |
| Which Figma component matches the implementation? | [Look up a record](ui-review.md#look-up-a-record), then check the [family register](../../public-packages/ui/docs/figma/ui-migration-register.csv) and [Storybook](../../public-packages/ui/docs/storybook.md). |
| How does the AI composer choose a PageForge recipe? | [Studio design guide](../dev-studio/ai/design-guide.md) covers that workflow. |

## Choose the review scope

- **One screen** — Follow the [UI review](ui-review.md#ui-review). Compare the same theme, viewport and interaction state in Figma and the running app.
- **One component or effect** — Use the [token, effect and shadow checklist](ui-token-effect-audit.md#0-define-the-scope). Trace the value from the design through the token to the rendered component.
- **The whole package** — Resume the [theme audit plan](ui-theme-audit-plan.md#execution-checklist). Record the baseline, unresolved differences and verification results before changing the status of a check.

## Historical evidence

| Snapshot | What it establishes |
| --- | --- |
| [December handoff](december-2026-handoff.md) · 13 December 2026 | Historical component checklist, recorded comparisons and unresolved differences. |
| [Foundation register](ui-foundation.md) · 13 December 2026 | The Figma comparison and migration decisions at that revision. Check the current design rules before choosing a theme. |
| [Theme audit evidence](ui-theme-audit-plan.md#december-audit-findings) · 28 December 2026 | The measured variables, styles, effects and implementation at the audit baseline. Later edits require a fresh comparison. |

Record decisions, test coverage and outstanding work in the audit plan. Keep raw exports and old patches in a separate archive. Update the relevant guide when a review changes a rule.
