---
name: repo-ui-theme-audit
description: "Use when auditing the shared theme across @mystudio/ui, checking Figma token parity through ThemeProvider and data-* attributes, simplifying shared effect or motion types, or finding hardcoded styling across component families. For theme setup in one app use using-mystudio-ui."
---

# Audit the shared UI theme

Trace a design decision from the Figma variable to the pixels a component paints. Record the first point of divergence and all affected consumers. A missing selector can explain dozens of local overrides.

## Scope and starting point

Follow [repository instructions](../../../AGENTS.md). Record the revision, local changes, target, requested edit scope and source of design approval. Planning and review-only runs produce findings. For implementation, fix confirmed gaps within the requested scope. Keep Figma read-only here. Follow [design implementation](../design-implementation/SKILL.md#what-may-change) for shared changes outside scope. Do not publish, stage, commit or edit trackers without authorization.

Follow the [audit plan](../../../docs/designs/ui-theme-audit-plan.md) on every pass. Resume at the first open task and refresh changed inputs and evidence. Read the [binding rules](../../../docs/designs/ui-review.md#compare-figma-bindings-with-the-active-theme), [styling guide](../../../public-packages/ui/docs/styling.md) and [UI conventions](../../../docs/conventions.md#public-packagesui--reusable-interface). Confirm exports in the [manifest](../../../public-packages/ui/package.json). Paths below start at [public-packages/ui/src](../../../public-packages/ui/src).

## Update DESIGN.md after each phase

Follow the [documentation steps](../../../docs/designs/ui-theme-audit-plan.md#update-designmd-after-each-phase) after every phase. Keep dates, outcomes and evidence links in the [phase register](../../../docs/designs/ui-theme-audit-plan.md#phase-register). Change DESIGN.md only for verified design decisions. Record unchanged guidance in the plan.

For approved token changes, follow the [DTCG workflow](references/token-workflow.md#change-an-approved-token) before refreshing the [design guide](../../../public-packages/devtools/README.md#designmd-values). Run `pnpm check:design --ai`, `pnpm check:docs --ai` and `pnpm check:links --ai` before closing P1.3, P2.3, P3.2, P4.3 or P5.4. Verify inherited colors and transparent surfaces in the rendered UI. If evidence or checks are missing, leave the phase open and report the next action. For an explicitly read-only run, provide proposed edits without writing them.

## Work in order

### 1. Compare tokens with Figma

1. Confirm the [library](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041) and target revision. Keep current editable values, published versions and saved snapshots distinct. Run [`figma inspect`](../design-review/references/figma-craft.md#inspect) and `figma tokens` on the same capture with variable data. For missing details use the [variable lookup](../../../public-packages/devtools/mystudio/design-library/design-library.md#look-up-one-variable-or-frame). Enumerate collections, modes, variables, text and effect styles in bounded reads. Reconcile returned IDs and counts. Follow aliases across collections in the consumer's active modes, recording defaults, missing targets and cycles.
2. [Identify the author](references/token-workflow.md#find-the-owner) for each role. [Check the Studio export](references/token-workflow.md#check-the-studio-export) and [compare the Figma snapshot](references/token-workflow.md#compare-figma-variables) when available. Follow imports from `styles/tokens/index.css`, including the Tailwind mappings, per-theme overrides and recipes. Compare both directions by semantic role, WEB syntax, selector, unit and resolved value. Check alpha, gradients, individual shadow layers, typography, spacing, radius, borders, effects and motion. Distinguish an incorrect alias from an equal value. Identify derived code-only inputs and raw design values separately.
3. Record one row per variable and mode with IDs, DTCG path or exclusion, authored source, alias chain, CSS selector, expected and actual values and outcome. For published changes use [release comparison](../design-implementation/workflows/compare-and-sync.md#published-releases). If access fails or a response is truncated, name the uncovered IDs and next read. Continue local checks and leave parity open.

### 2. Verify the provider

1. Follow `layout/page-shell/PageLayout.tsx` and the consuming app's page defaults, `theme/apply/page/bootstrap-script.ts` before paint, then `theme/providers/theme-provider/ThemeProvider.tsx` and `theme/apply/page/apply-theme.ts` on mount and updates. Compare actual document attributes, classes and inline variables after each step.
2. Exercise system mode, host defaults, theme preset, explicit choices, account over local storage, legacy aliases, invalid input, storage failure, theme switch, reset, reload and unmount. Confirm the expected page values return and unrelated overrides survive.
3. Compare `ThemeScopeProvider` inheritance and isolation with a sibling, a nested scope and content portalled outside it via `useThemeScope()`. Verify the document stays unchanged. Check named background defaults separately from local artwork.

### 3. Make effect and motion settings easy to use

1. Start with `theme/variables/options.ts`, `effects.ts`, `background-settings.ts`, `attributes.ts` and `update.ts`. Prefer `AppearanceValue<K>`, `AppearancePatch`, `EffectVariable`, `EffectPreference` and `ThemeBackground` from `@mystudio/ui/theme/appearance`. Use `useAppearance().setAppearanceVariables` inside a component under the provider. Keep saved strings behind `cleanThemePreferences`.
2. For recurring groups, derive a narrow type from those keys and check literals with `satisfies`. Reuse `motion/tokens.ts` for JavaScript timings. Prefer an existing semantic CSS property, then a derived alias when a distinct role must vary independently. Never maintain a second list of values.
3. For an approved missing setting, test invalid units, inheritance and reset first. Update its owning input, defaults and modes, option list, grouping, validation, types, controls, exports and docs together where applicable. Keep hooks client-side and types and mappings server-safe. A decorative recipe need not become a persisted preference.

### 4. Prove what the attributes do

Compare each supported setting against its actual writer, selector or context consumer, computed variable and final style. Test default, changed, removed, invalid and explicit off. `container` maps to `data-container-size`. Mode, theme and brand have dedicated writers. `data-bg-surface` and `data-surface` have different owners. The provider sets inputs. Components opt into drawing effects.

**Example.** In a scope under a Balanced parent, set `appearance={{ "effect-glow-blur": "8px" }}`. Check `data-effect-glow-blur="8px"` and the `--effect-glow-blur` fallback. Measure `box-shadow` on a child with `data-elevation="glow"`, then remove the override and expect 20px again. Keep the unstyled sibling plain. Follow `styles/tokens/effects/elevation.css` and `theme/appearance/appearance-options/EffectOverrides.tsx`.

Repeat for `Card` with `interaction="lift"` on a link. Check `data-hover`, duration, keyboard focus and actual movement. Cover reduced motion, disabled animation and transition, touch, and a nested attempt to opt back in. Only `effectStyleKeys` get inline effect fallbacks. Keep `effect-allow-*` and multipliers under CSS media control. Test typed `attr()` and fallback behavior independently. Record unsupported cases.

### 5. Review every component

Follow the [coverage workflow](workflows/component-coverage.md). Pilot a primitive, a customized consumer and a portal before widening changes. Record source and browser coverage separately. Recheck affected consumers whenever a shared definition changes.

## Verify and report

Run from the root. Check matched file counts and exit codes.

```sh
pnpm check:design --ai
pnpm check:ui-effects --ai
pnpm test public-packages/ui/src/theme/variables/ public-packages/ui/src/theme/apply/page/ public-packages/ui/src/theme/providers/ public-packages/ui/src/motion/ public-packages/ui/src/styles/
pnpm test:storybook public-packages/ui/src/theme/providers/theme-provider/ThemeProvider.stories.tsx public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.stories.tsx public-packages/ui/src/cards/card/Card.stories.tsx
```

Extend `attributes.test.ts`, `effect-tokens.test.ts`, provider tests and story assertions for uncovered paths. Use [UI review](../repo-ui/SKILL.md#review-in-the-browser) and [Storybook](../repo-storybook/SKILL.md) before any visual edit and follow the [verification gates](../../../AGENTS.md#verification-gates) for changed code. For Figma work switch to [design review](../design-review/SKILL.md). For one host's settings use [app theming](../using-mystudio-ui/references/theme.md).

Report the DESIGN.md sections reviewed or changed per phase, revision, checked and total items per stage, confirmed differences with file and node evidence, changes, justified exceptions, proposed variables and blockers. Give the next unchecked item. Keep source matches, live Figma matches and rendered results separate. When maintaining this skill, use the [evaluation cases](references/evaluation.md).
