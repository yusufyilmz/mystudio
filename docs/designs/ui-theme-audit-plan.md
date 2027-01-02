# Shared UI theme audit plan

**Goal** — A developer can choose an effect or motion setting once, see it work on the page and in previews, and tell which Figma variable controls the result.

**Status** — The [29 December comparison](#figma-baseline-and-migration-gates) covers all 961 editable variables. Full parity remains open. The 28 December pass ran all five phases in order. The recorded fixes cover the light theme cascade, provider resets and inheritance, shared timing, rendered effects and selected components. Open work includes token and style parity, host persistence, the full browser matrix and individual component reviews.

**Scope** — Cover `@mystudio/ui` foundations, providers, typed settings, CSS and every component under `public-packages/ui/src`. Read host integrations to verify the result. Keep Figma, releases, storage formats, application features and production data unchanged during the audit. For a review-only run, report proposed fixes without editing source.

**Starting point** — `main` at `dfa83dcf4`, UI 6.0.3. Preserve the existing edit to `public-packages/ui/src/blocks/cta-block/CTABlock.stories.tsx`. Work in phase order. A blocked Figma read leaves parity open while local checks continue.

The [DTCG adoption evidence](https://app.notion.com/p/44431f7bdb5681bc93ccdd5186256631) covers the Studio resolver, managed token generation and compiled and rendered comparisons. The editable Figma pilot maps spacing, timing and one fixed radius. The [semantic resolver](#semantic-colors-across-public-themes) covers all 24 core roles across all public themes. Historical Figma parity remains open.

## Resume a review

1. Run `git status --short` and the [freshness check](#checksums). Reopen changed inputs and their consumers.
2. Start at the first open [checklist item](#execution-checklist). For P1.2, start with the [current Figma results](#figma-baseline-and-migration-gates) and verify the affected consumers. For P5.2, use the [component checklist](ui-token-effect-audit.md#0-define-the-scope) with the current source and [UI maintainer guide](../../public-packages/ui/docs/README.md).
3. Record new results in [completion evidence](#completion-evidence) and [update DESIGN.md](#update-designmd-after-each-phase) before marking a phase complete.

## Codebase findings

Paths in this plan start at `public-packages/ui/src/` unless they start with `apps/`, `docs/` or `public-packages/`.

### Files read

| Source | Current behavior | Phase |
| --- | --- | --- |
| `styles/tokens/index.css:1–28`, `styles/tokens/effects/intensity.css:43–107,154–156,204–206,350–430` | Imports palettes, semantic roles, sizing, type, effects and motion. Balanced is the default. Media queries restrict motion and pointer effects. | 1, 4 |
| `styles/tokens/appearance/timing.css:1–40`, `motion/tokens.ts:1–13`, `motion/motion.test.ts:40–84` | CSS timing names have JS equivalents. Existing tests compare values and compile opt-in utilities. | 1, 3 |
| `public-packages/ui/exports.config.json:105–113`, `theme/variables/index.ts:1–44` | `@mystudio/ui/theme/appearance` points to `theme/variables`. The similarly named `theme/appearance` folder contains controls. | 2, 3 |
| `layout/page-shell/PageLayout.tsx:124–164`, `PageProviders.tsx:22–41` in that folder | Full pages write server attributes. Embeds use a scope. The shared provider wraps the content. | 2 |
| `theme/apply/page/bootstrap-script.ts:30–101`, `apply-theme.ts:91–174` in that folder | Boot embeds option tables and aliases. The document writer restores prior attributes and mirrors selected CSS properties. | 2, 4 |
| `theme/providers/theme-provider/ThemeProvider.tsx:64–110`, `useAppearance.ts:10–33` | Hydrates the host store, resolves mode, applies preferences and listens to system and storage changes. The hook patches the latest values. | 2, 3 |
| `theme/providers/theme-scope/ThemeScopeProvider.tsx:35–99`, `types.ts:10–35`, `attributes.ts:7–16` in that folder | A scope writes its wrapper, preserves inherited motion opt-outs and derives attributes for portals. Saved strings are validated at runtime. | 2, 4 |
| `theme/variables/options.ts:84–123`, `effects.ts:4–125`, `background-settings.ts:19–58`, `attributes.ts:6–36` | Preference choices define the value types. Background keys have a separate namespace. Only selected effect keys have inline fallbacks. | 3, 4 |
| `styles/tokens/effects/elevation.css:18–21`, `presets.css:139–160`, `interactions.css:17–31` in that folder | Glow consumes blur in a shadow. Lift consumes local duration, distance and motion permissions. | 4 |
| `cards/card/Card.tsx:167–181`, `actions/button/styles.ts:17–25` | Lift is opt-in. The landing button uses custom geometry and timing alongside standard button tokens. Inspect it before proposing replacements. | 4, 5 |

### Contracts and excerpts

- `theme/variables/options.ts:106–111` defines `AppearanceValue<K extends AppearanceKey> = (typeof themePreferenceOptions)[K][number]`. `SavedAppearance` allows unchecked strings. `cleanThemePreferences(value: unknown): AppearanceValues` in `theme/variables/preferences.ts:21` upgrades aliases and filters values.
- `theme/variables/update.ts:10–35` defines `AppearancePatch`. Clearing a key with `undefined` removes the override. Switching themes preserves explicit motion restrictions. `theme/providers/theme-provider/useAppearance.ts:17` accepts an `AppearanceChange` through `setAppearanceVariables`.
- `theme/variables/attributes.ts:6–8` maps `container` to `data-container-size`. Mode, theme and brand are handled separately. `effectStyleKeys` in `theme/variables/effects.ts:60–62` excludes `effect-allow-*` and `*-multiplier`. Inline writes for those would override accessibility rules.
- `theme/variables/background-settings.ts:19–36` separates `data-bg-surface` from `data-surface` and `data-bg-animation` from `data-animation`. `theme/appearance/appearance-options/EffectOverrides.tsx:27–40` selects recipes for previews, including `data-elevation="glow"`.

### Patterns to follow

Use `layout/page-shell/PageLayout.test.tsx:252–288` for server and embedded markup, `theme/apply/page/bootstrap-script.test.ts:62–99` for pre-paint values and `apply-theme.test.ts:25–33` for removal. Use `theme/providers/theme-scope/ThemeScopeProvider.test.tsx:20–28,88–120` for nested overrides. Its portal fixture spreads attributes on a div. Also verify a real portal mounted outside the wrapper.

Use `motion/effect-tokens.test.ts:75–126` for consistency between effect groups, modes and selectors. The test counts 46 exposed overrides. Figma also has derived and recipe inputs. Never assume a one-to-one count. See `cards/card/Card.test.tsx:344–362` for static and actionable cards and `Card.stories.tsx:399–410` for focus and computed style assertions.

### Callers and side effects

A search for `themeScopeAttributes`, `applyDocumentTheme(`, `themeBootstrapScript(`, `<ThemeProvider` and `useThemeScope(` across apps and packages found the page shell, scoped providers, overlays, Menubar and Lightbox. `overlays/usePortalScope.ts:9–15` forwards scope attributes. Check the actual portalled node.

Studio passes the account, storage version and route defaults in `apps/devstudio/src/components/layout/AppLayout.tsx:35–58`. DevPortfolio reads mode and theme cookies in `apps/devportfolio/src/app/layout.tsx:39–55`. Verify both when a shared writer changes. Keep host defaults and persistence in the app.

### Rules that apply

Follow [ownership](../architecture.md#workspace-ownership), [UI conventions](../conventions.md#public-packagesui--reusable-interface), [Storybook prerequisites](../../AGENTS.md#storybook), [design scope](../../.agents/skills/design-implementation/SKILL.md#what-may-change) and the [family checklist](ui-token-effect-audit.md). For behavior changes, reproduce a failing case before editing. For verified behavior, retain the passing result. Keep CSS and types server-safe, use client hooks only in client entries, and preserve old saved preferences.

### Commands already run

| Check | Observed on 28 December |
| --- | --- |
| `pnpm --silent lookup ThemeProvider --package @mystudio/ui --limit 1 --max-tokens 1000` and result detail | Identified the provider barrel and its page shell caller. Confirmed the theme subpaths in the export configuration. |
| `pnpm check:design` | Passed. Generated design values are current locally. |
| `pnpm check:ui-effects` | Passed against the 16 December snapshot. 208 component entries and eight manual shadow checks. |
| Unit commands in [Verification](#verification) | 167 tests across 17 files and 65 tests across three additional files passed. |
| `pnpm test:storybook` on the three pilot stories | Blocked before tests ran. The environment denied listening on port 23315 on both loopback addresses. |

### Ruled out and unknown

The stored effects snapshot cannot prove current Figma parity. On 28 December the editable [UI library](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041) had 34 local collections with 931 variable entries. `Effects / Intensity` had 58 entries and `Motion / Accessibility` had nine. These counts describe the file, including variables that may belong to other products. Classify ownership before setting the audit total.

| Sample from live Figma | None | Subtle | Balanced | Expressive | CSS comparison |
| --- | --- | --- | --- | --- | --- |
| `effect/glow/blur`, `VariableID:3165:934` | 0px | 8px | 20px | 38px | `--effect-glow-blur` matches |
| `effect/motion/duration`, `VariableID:3165:963` | 0ms | 150ms | 300ms | 500ms | `--effect-motion-duration` matches via fast, medium and slow timing aliases |

The Figma default is Balanced. Join by mode ID and name, since collection order starts with Balanced. The timing aliases resolve through `Motion / Timing scale` to `3178:878`, `3178:879` and `3178:880` respectively. `effect/allow-motion` (`VariableID:3165:979`) is true for full motion and false for reduced motion, matching CSS defaults of 1 and 0. These are source comparisons only.

**Unknown** — Remaining aliases and modes, publication status, computed styles and exact component count. Resolve them in P1.2, P4 and P5. The initial file inventory found 1,847 files including tests and assets. It is not a component count.

### Checksums

From the repository root, run `grep -E '^[0-9a-f]{40}  ' docs/designs/ui-theme-audit-plan.md | shasum -c --quiet`. No output and exit 0 means these inputs match. Also repeat the inventory to catch additions.

<details>
<summary>Source and test checksums at the starting revision</summary>

```text
776cf6f274845eb887dbb4e30d16ceff94420893  public-packages/ui/exports.config.json
36911430ba2471f6ee9c7b36b0e2c572a3533050  public-packages/ui/src/styles/tokens/index.css
102073386a06971e1f877d2e26f3407b88bbc327  public-packages/ui/src/styles/tokens/appearance/timing.css
15ccb52960727b3a4c8a928057c158d89628b00b  public-packages/ui/src/styles/tokens/effects/intensity.css
03a87ef74870b2998e5a48ab7fd90d221bba6d07  public-packages/ui/src/styles/tokens/effects/elevation.css
b4d60d42d0731d72741f22521200ec429aa15da1  public-packages/ui/src/styles/tokens/effects/presets.css
374013c444d5ce14e350a0647be1bc89a7034095  public-packages/ui/src/styles/tokens/effects/interactions.css
a44f511a5d3f0dbc4713c8ee36b0a87b3e7e6642  public-packages/ui/src/styles/tokens/motion.css
a8757ce9386be337185d9bea795dd3b29c4bd5c7  public-packages/ui/src/theme/variables/options.ts
96145986d6fe2e911e68c48e0b2fca98224a98ac  public-packages/ui/src/theme/variables/effects.ts
a2af1d2e51715130120909f951f8a154216fa868  public-packages/ui/src/theme/variables/attributes.ts
f28d58bc5944cc28cbc7fd89062a4df4bbddb201  public-packages/ui/src/theme/variables/background-settings.ts
5090d679d765034fcf861edb8243c0896e0c8736  public-packages/ui/src/theme/variables/preferences.ts
bd00da9b0b9495e4f6ac4f66c2aa04d54acb4fc1  public-packages/ui/src/theme/variables/update.ts
8c66ff7e80cc78cb98105adb26f79a130ccfedd7  public-packages/ui/src/theme/variables/index.ts
3c125b72eb52072b4805bfc6086dea5040d0e1c7  public-packages/ui/src/theme/variables/attributes.test.ts
47eccbeabef85b5b0893a4f01fe32ffdad4054d6  public-packages/ui/src/theme/variables/preferences.test.ts
254cf0d51b0e66200aefdce9c97146995643316f  public-packages/ui/src/theme/apply/page/bootstrap-script.ts
66bcafd98f325e666b1f6c8242386e38faa75374  public-packages/ui/src/theme/apply/page/apply-theme.ts
62d30f3a54d230b4172f67ab9e16f46d388a93c8  public-packages/ui/src/theme/apply/page/bootstrap-script.test.ts
5510b6ae30dcdbf5ebac4e5ed0c2723249d3a9a3  public-packages/ui/src/theme/apply/page/apply-theme.test.ts
10e7b6811b5bcf99aeb6ebe76300944f4e17ca75  public-packages/ui/src/theme/providers/theme-provider/ThemeProvider.tsx
9bc1569a54d7909461a1e9bd062d8c7da22fac19  public-packages/ui/src/theme/providers/theme-provider/ThemeProvider.test.tsx
7f261e1ae28d8fa9b26606bbfda5a6eb25eb6710  public-packages/ui/src/theme/providers/theme-provider/ThemeProvider.stories.tsx
74d87fe351c0079c79d3f0adf7426f632dccbaa2  public-packages/ui/src/theme/providers/theme-provider/useAppearance.ts
6bfb4e23534cf6bdfbcf27e7774c96f43e83add0  public-packages/ui/src/theme/providers/theme-provider/useAppearance.test.tsx
d15d5c07fbf5c6cd24573167bab4d88ce43c0780  public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.tsx
8157ef49089f3c5f19c202ecf87c3a72977e6268  public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.test.tsx
a8ad4829d98563cf75f9a4bd5808f56c2b859b43  public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.stories.tsx
388a2ae014793b37611078a7dbd92191952bf9d2  public-packages/ui/src/theme/providers/theme-scope/types.ts
0d65384f6284cf7982495c8f94d4c7161bd544ee  public-packages/ui/src/theme/providers/theme-scope/attributes.ts
540b08b99fc21f56d14337da8fed08c6faefca34  public-packages/ui/src/theme/appearance/appearance-options/EffectOverrides.tsx
1958f1c3de80e1b4b23a2c7d7444c453356d8fb0  public-packages/ui/src/layout/page-shell/PageLayout.tsx
46e4137e0e53ea9149f79e6ce6d82de053bd46fd  public-packages/ui/src/layout/page-shell/PageProviders.tsx
abd62b2f5371210db479617f01aef2c25cf969ea  public-packages/ui/src/overlays/usePortalScope.ts
26a9081d80cd884ea77403e68380225852042d31  public-packages/ui/src/styles/foundation.test.ts
41c19248c0a8fecffb9976950504b656377ef6a2  public-packages/ui/src/motion/effect-tokens.test.ts
8d4437a6503213ecc813d54b4a99111a90aefa27  public-packages/ui/src/motion/tokens.ts
3898b73035d5557b29cb405b0d1bfd7efb6a9089  public-packages/ui/src/motion/motion.test.ts
637f699eb04866ef82f0fc558b1792eee6673e28  public-packages/ui/src/cards/card/Card.tsx
f4e3e512c94090424b17611979b1564e8acae353  public-packages/ui/src/cards/card/Card.test.tsx
ccd7a47ad536e7a60ace8a9140f87aa5639899cb  public-packages/ui/src/cards/card/Card.stories.tsx
7ed9080f7ca82ec73baf17f1393e3c387372c148  public-packages/ui/src/actions/button/styles.ts
06c5460dc01b0cc9911193dabec8522d38732d6c  apps/devstudio/src/components/layout/AppLayout.tsx
047501ac414e032e2cb68f5fa75dc66adfff0eef  apps/devportfolio/src/app/layout.tsx
6993f0b31d5ae820004572273a3b34a17a70dfba  public-packages/ui/src/layout/page-shell/PageLayout.test.tsx
23c1eb1b8592728dcb94a08934b83006b6201b82  public-packages/ui/src/theme/appearance/appearance-options/AppearanceOptions.test.tsx
```

</details>

## Design

Keep the existing chain from typed preference to validated value, provider output, CSS variable and component recipe. Separate what can be configured from what draws the effect. Do not introduce a second provider, preference store or list of raw CSS values. An internal style can use a semantic variable without becoming a user setting.

For each pass keep three linked tables in the report. Persist them beside this plan when tracking implementation. Record the revision, Figma file and version or read date, and test environment.

| Table | Row key | Required evidence |
| --- | --- | --- |
| Tokens | Collection, variable or style ID, mode ID, role | Raw value, alias chain, WEB mapping, CSS definition, resolved values with units, result and owner |
| Settings | Key, value, scope, state | Validator, writer, attribute, fallback, selector or context, computed property, reset behavior and test |
| Components | Implementation path and symbol | Variants and private parts, shared dependencies, Figma ID, story and caller, findings, decision, test, review status |

## Phase register

| Phase | Guidance to maintain | Last verified result |
| --- | --- | --- |
| 1. Figma tokens | [Bindings](ui-review.md#compare-figma-bindings-with-the-active-theme) and [semantic values](ui-review.md#additional-theme-values) | 28 December 2026. Inventoried 4,905 mode values and verified the light theme cascade fix. Open comparisons are listed under [P1.2](#completion-evidence). [Follow-up](#scoped-token-follow-up) Matched 114 effect and motion IDs and WEB bindings to the saved register. [29 December](#figma-baseline-and-migration-gates) Checked 4,935 entries. DESIGN.md guidance remains unchanged pending consumer checks. |
| 2. ThemeProvider | [Theming pipeline](theme-reference.md#theming-pipeline) | 28 December 2026. Verified bootstrap, reset, scoped inheritance and guest changes across two tabs. Host startup and account service coverage remain open under [P2.2](#completion-evidence). [Follow-up](#scoped-token-follow-up) Rechecked inherited motion limits and their removal for isolated previews and portal attributes. |
| 3. Typed settings | [Effects and motion variables](theme-reference.md#effects-and-motion-variables) | 28 December 2026. Reused the shared motion timing values and verified grouped updates and clearing through the existing API. [P3.1–P3.2](#completion-evidence) [Follow-up](#scoped-token-follow-up) Kept the 89 settings and added scoped CSS recipe defaults. |
| 4. Rendered attributes | [Tokens and effects in code](ui-review.md#tokens-and-effects-in-code) and [visual checks](ui-review.md#visual-verification-and-checks) | 28 December 2026. Verified nested modes, glow, keyboard lift, reduced motion and a detached portal in Chromium, Firefox and WebKit. Perspective and spotlight permission passed in Chromium. The remaining matrix is open under [P4.2](#completion-evidence). [Follow-up](#scoped-token-follow-up) Verified 24 core roles across 44 theme and mode combinations in compiled CSS with jsdom. Browser checks remain open. |
| 5. Component coverage | [Components](../../DESIGN.md#components) and [reuse rules](ui-review.md#scope-and-reuse) | 28 December 2026. Reconciled the source inventory and eight elevation leads. Verified selected component fixes for scoped portals, motion, and keyboard dismissal. See the [audit findings](#december-audit-findings) for coverage and outstanding reviews. [Follow-up](#scoped-token-follow-up) Reconciled 794 JSX candidates and added a package-wide check for missing token references. |

## Update DESIGN.md after each phase

1. Review the [phase register](#phase-register) and its linked guidance. Change DESIGN.md only when a verified rule or usage example changes.
2. Keep the date, verified conclusion and evidence link in this plan. Refresh the existing row even when guidance is unchanged. Preserve earlier evidence.
3. For CSS or role changes, follow the [generator guide](../../public-packages/devtools/README.md#designmd-values). Keep manual edits outside managed blocks.
4. Run `pnpm check:design`, `pnpm check:docs` and `pnpm check:links`. Review the diff, budget warnings and any contrast pairs needing a rendered check.
5. Record the date, changed headings, source or test evidence, and check results in the completion table. Tick the phase's documentation task only after the checks pass. If blocked, record the missing proof and next action, leave the phase open and continue only independent checks. For an explicitly read-only run, return the proposed edits without changing files or marking the update complete.

## Steps

### 1. Reconcile Figma and code

1. Confirm the target library and revision using the [Figma lookup](../../public-packages/devtools/mystudio/design-library/design-library.md#look-up-one-variable-or-frame). Read variables, text styles and effect styles in batches. Resolve every mode and alias against the intended consumer. Flag missing IDs, cycles, raw values, duplicates and truncated reads. Separate editable values from [published changes](../../.agents/skills/design-implementation/workflows/compare-and-sync.md#published-releases).
2. Follow every import from `styles/tokens/index.css` and the foundation entry. Compare both directions, covering color and alpha, typography, spacing and scale, radii, borders, surface layers, shadows, effects, timing, easing and motion permissions. Compare units in context. Record both binding and resolved value. Report design-only and derived code-only entries separately.
3. For each confirmed discrepancy reproduce the specific mode in `styles/foundation.test.ts`, `motion/effect-tokens.test.ts` or `motion/motion.test.ts`. Expect the observed incorrect value before a fix. For approved code fixes update the owning CSS, then `pnpm generate:design-md` if the generated values change. Never overwrite the effects baseline to make checks pass.

**Accept when** every in-scope mode and style has a traceable result, totals reconcile and no missing reads are reported as matches. Preserve unresolved ownership decisions in the report.

### 2. Verify ThemeProvider from first paint to reset

1. Use the same fictional saved values in `layout/page-shell/PageLayout.test.tsx`, `theme/apply/page/bootstrap-script.test.ts`, `theme/apply/page/apply-theme.test.ts` and `theme/providers/theme-provider/ThemeProvider.test.tsx`. Compare host HTML, boot result, hydration, updates, reset and unmount. Cover empty, valid, legacy, invalid and blocked storage plus competing account values, system changes, tab sync and route defaults.
2. Assert that explicit overrides beat presets, invalid values never reach the DOM, brand replacement follows the host option, clearing restores the previous value and stale fallback properties disappear. Check `theme/providers/theme-scope/ThemeScopeProvider.test.tsx` for independent siblings, inherited defaults, isolated previews and nested opt-outs.
3. If a mismatch appears, reproduce it at the first incorrect writer. Fix that writer or the common mapper, then repeat both unit commands below. Keep client storage access out of server code.

**Accept when** identical inputs yield the intended result before and after mount, including host-specific differences. A scope cannot change its sibling or document. A reset leaves no stale attributes or inline overrides.

### 3. Simplify the typed API and fill real gaps

1. Try this consumer example before adding exports. The two aliases below are proposals derived from the existing public types.

   ```ts
   import type { AppearancePatch, EffectPreference } from "@mystudio/ui/theme/appearance";

   type EffectSettings = Pick<AppearancePatch, EffectPreference>;
   type MotionSettings = Pick<
     AppearancePatch,
     "animation" | "transition" | "ease" | Extract<EffectPreference, `effect-motion-${string}`>
   >;

   const subtle = {
     "effect-intensity": "subtle",
     "effect-glow-blur": "8px",
   } satisfies EffectSettings;

   const quick = { "effect-motion-duration": "150ms" } satisfies MotionSettings;
   ```

2. Use `setAppearanceVariables({ ...subtle, ...quick })` from `useAppearance()` for root updates or `appearance={{ ...subtle, ...quick }}` on `ThemeScopeProvider`. Clear one setting with `undefined`. Verify an invalid duration such as `"8px"` fails typechecking and is rejected by `cleanThemePreferences` at runtime. Test in `theme/variables/preferences.test.ts` and `theme/providers/theme-provider/useAppearance.test.tsx`.
3. If multiple callers need the same group, define it in `theme/variables/update.ts` and re-export through `theme/variables/index.ts`. Keep `motion/tokens.ts` in sync with `styles/tokens/appearance/timing.css`. For missing reusable roles apply the decision table in step 5. Add a CSS alias in the owning token file first. Only expose adjustable settings through `options.ts` or `effects.ts`, including the correct control group, presets, validation and reset path.

**Accept when** a developer can apply, override and clear settings without casts or copied unions. Reject invalid keys, units and arbitrary CSS. A new public type or variable needs a documented caller and a test. Keep existing exports when they suffice.

### 4. Prove the data attributes control the rendered result

1. Derive test cases from `themePreferenceOptions`. In `theme/variables/attributes.test.ts` distinguish special writers, CSS selectors, inline fallbacks, context-only consumers and recipe attributes. Test every allowed option plus omission, invalid input through the validator, explicit off and removal. Do not expect a `--key` property for every setting.
2. Extend `ThemeProvider.stories.tsx` and `ThemeScopeProvider.stories.tsx` beside their providers. Use `NestedInheritance`, `PortalAttributes` and `IsolatedPreview`. Capture the setting, emitted attribute, computed property and final painted style in the browser. Exercise a genuine portal, a sibling and the document. Test with and without typed CSS `attr()` support. Record unavailable browser coverage.
3. Use a glow child with `data-elevation="glow"` inside Balanced. Change `effect-glow-blur` from 20px to 8px and clear it. Assert the child shadow follows 20 → 8 → 20px while a plain sibling stays unchanged. Check a static card and an actionable `Card asChild interaction="lift"` in `cards/card/Card.stories.tsx`. Set the scope to Subtle with full motion and multiplier 1. Expect the lift transition to resolve to 150ms. Check keyboard focus, pointer, touch and disabled states. Reduced motion must suppress movement even inside nested scopes.
4. If the DOM is correct but the computed style fails, trace specificity, CSS loading, fallback variables and where derived values are computed. Reproduce in a browser assertion before changing the recipe. Check `data-container-size`, `data-bg-*`, standard attributes and motion restrictions separately.

**Accept when** each configurable input reaches its intended consumer or has a documented reason for being inactive. No cross-scope leak, stale reset, focus loss or reduced-motion regression remains. Passing DOM tests alone cannot close this phase.

### 5. Review the entire UI package

1. Rebuild the file inventory at the start and end of each run. Include tracked and untracked non-ignored sources. Account for deletions and any read error. Compare the output with the last pass.

   ```sh
   git ls-files --cached --others --exclude-standard -z -- public-packages/ui/src | xargs -0 shasum
   ```

2. Cross-check [catalog entries](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index), package exports, family barrels, sources and stories. Assign every file to a component, dependency or justified exclusion. Split multi-component files by symbol. Attach internal parts and aliases to their owners. Include helpers, icons, inline SVG, CSS, JS animation values and shared styles. Record tests, mocks, assets and stories separately from shipped components.
3. Pilot `actions/button`, `cards/card` and a portal in `overlays`. Then work through every source folder in dependency order, including theme controls, sections, blocks, editors, portfolio and composed UI. For each component inspect variants, interactions, focus, disabled and loading states, arbitrary utilities, raw colors, local properties, inline overrides and fallback chains. Follow the [family review](ui-token-effect-audit.md#2-tokens-in-code).
4. Resolve the eight shadow checks from the stored scan. They cover CatalogCard, three ChatStarter entries, FolderStack, Media, MultilineInput and Tabs. Compare the actual painted layer with the design before changing any of them.

| Observation | Action |
| --- | --- |
| Existing role behaves correctly across themes and states | Reuse the token or utility, including responsive and state prefixes. |
| Correct token exists but has no effect | Fix the earliest broken mapping or recipe in scope, then retest every affected caller. |
| Same number, different meaning | Preserve distinct roles. Check other modes, density and contrast before merging. |
| Fixed geometry, runtime input or one-off calculation | Keep local and document why. Do not round the landing button's 30px gap to a nearby density token. |
| Repeated semantic need or approved independent role, no match | Search CSS, aliases, utilities, options, motion constants and Figma first. Propose a named variable with owner, defaults, modes, units, fallback, consumers and tests. When authorized, add it at the narrowest shared level and repeat steps 1–4 for that change. |

**Verify each batch.** For a confirmed issue add a failing colocated test or story, fix one family and verify a customized caller and unaffected neighbor before expanding. Reopen dependent components after shared fixes. Track reviewed, blocked and pending implementations separately from the number of findings. Record the last completed path and the next open one.

**Accept when** every inventoried file is accounted for, every component and private part has evidence, and no blocked or pending rows remain. Report intentional exceptions and proposals separately from fixes. Reconcile new, moved and deleted files before claiming complete coverage.

## Verification

Run the following from the root, one long command at a time. Check actual test counts and exits.

```sh
pnpm test public-packages/ui/src/theme/variables/ public-packages/ui/src/theme/apply/page/ public-packages/ui/src/theme/providers/ public-packages/ui/src/motion/ public-packages/ui/src/styles/
pnpm test public-packages/ui/src/layout/page-shell/PageLayout.test.tsx public-packages/ui/src/cards/card/Card.test.tsx public-packages/ui/src/theme/appearance/appearance-options/AppearanceOptions.test.tsx
pnpm test:storybook public-packages/ui/src/theme/providers/theme-provider/ThemeProvider.stories.tsx public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.stories.tsx public-packages/ui/src/cards/card/Card.stories.tsx
```

| Check | Command or evidence | Initial result |
| --- | --- | --- |
| Design source | `pnpm check:design` and `pnpm check:ui-effects` | Passed with eight manual checks |
| Live Figma | Compare the matched variable IDs across modes and alias targets | Three variables sampled, remainder open |
| Provider and UI tests | First two commands above | 232 passed across 20 files |
| Rendered styles | Third command above, plus changed family stories | Blocked by `listen EPERM`, zero stories ran |
| Proposed effect and motion aliases | Typecheck the example against the UI source barrel, including invalid duration units and an unrelated blur key | Passed in isolation. No public API change. |
| Type and package boundaries | `(cd public-packages/ui && pnpm exec tsc --noEmit -p .)`, `pnpm check:imports`, `pnpm check:exports`, `pnpm test public-packages/ui/src/boundaries.test.ts` | Not run for implementation |
| Manual | Light, dark and alternate theme at narrow and desktop widths. Verify keyboard, reset, reload, nested portal and reduced motion in affected hosts. | Not run |
| Before shipping | `pnpm lint`, `pnpm --filter @mystudio/ui build`, `pnpm verify` and relevant app builds | Not run |

For public changes run the [export and catalog checks](../../AGENTS.md#verification-gates) and [changeset workflow](../conventions.md#changesets). Update the [manual testing guide](../testing/manual-testing.md#contents) for changed features. A plan alone changes no shipped behavior.

## Risk and rollback

A shared change can affect every theme, portal and published view. Keep the existing baseline and a before/after record per batch. If a comparison fails, restore only the batch's edits, rerun the previous case, and reopen its dependent rows. Preserve host preferences, existing work and unrelated changes. Treat Figma edits, publishing and production operations as separate work.

## Execution checklist

- [x] **P1.1** Validate the live Figma lookup against glow, motion duration and the motion permission.
- [ ] **P1.2** Classify the full token and style inventory in both directions and record unresolved differences.
- [ ] **P1.3** Update and verify the [binding guide](ui-review.md#compare-figma-bindings-with-the-active-theme) with confirmed Figma bindings, aliases, modes, units and intentional code-only values.
- [x] **P2.1** Establish the existing unit-test baseline for providers, styles, motion and pilot components.
- [ ] **P2.2** Complete the first-paint, update, isolation, invalid input and reset matrix.
- [x] **P2.3** Update and verify the [theme reference](theme-reference.md#theming-pipeline) with provider imports, precedence, hydration, scoped inheritance, portals and reset behavior.
- [x] **P3.1** Validate the grouped settings with real callers and document or implement missing shared roles.
- [x] **P3.2** Update and verify the [effect reference](theme-reference.md#effects-and-motion-variables) with supported types, CSS variables and a typechecked example of applying and clearing an effect or motion setting.
- [x] **P4.1** Map every supported setting to its writer and consumer, including fallbacks and explicit off.
- [ ] **P4.2** Verify computed styles and accessibility in the browser, including scopes and real portals.
- [x] **P4.3** Update and verify the [rendered checks](ui-review.md#tokens-and-effects-in-code) with browser-confirmed data attributes, computed styles, fallbacks and reduced-motion behavior.
- [x] **P5.1** Reconcile the component inventory, pilot three families and resolve the eight manual shadow checks.
- [ ] **P5.2** Review every remaining implementation and record fixes, proposals and intentional local values.
- [ ] **P5.3** Rebuild the inventory, recheck affected consumers and record the verification results.
- [x] **P5.4** Update and verify [component recipes](component-recipes.md) with component usage patterns, approved shared tokens, justified local exceptions and a link to coverage evidence.

## Figma baseline and migration gates

The [DTCG adoption plan](https://app.notion.com/p/44431f7bdb5681bc93ccdd5186256631) now compares Figma during Phase 2. This audit owns the evidence. Resume at the first adoption task without verified evidence. Check concurrent CLI work before adding files. The existing CSS owners remain authoritative while differences are reviewed.

### Evidence from 29 December 2026

Compared the editable [UI library](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041) with UI 6.1.0 at `64dc74aa4` including local changes. The private archive `reports/mystudio-figma-audit-2026-12-29.zip` contains the v1 snapshot, per-mode comparison, alias paths, observed node bindings and reverse CSS coverage. The SHA-256 of `variables.v1.json` is `9fbdfc34ed228f10dc7ef14fc5bd7b85f654c0cd32eb55b8aa6e20004e70600a`. This identifies the local capture. No published Figma version was checked.

All 961 IDs in 34 collections and 148 collection modes reconciled with the independent local inventory. The 4,935 entries contain 2,596 literals, 1,985 direct aliases and 354 opacity wrappers. There were no missing modes, invalid value types, missing alias targets, cycles or repeated names within a collection. All 156 More routes reached their same-name counterpart across nine secondary themes. The scan found node bindings for 525 local variables and only incoming aliases for another 313. Of the remaining 123, a scan of all 18 pages found 1,398 references to 29 variables in prototype reactions. Site Editor uses 27, Website Pages uses the motion permission and Mezatonline uses the accepted submission version. Top-level bindings on local text, paint and effect styles added no matches. Of the 94 without a reference in the scanned fields, 91 carry CSS variable hints. Check runtime, nested styles and external consumers before retirement. Treat usage as a lower bound. Node counts varied across reads of the UI and Assets pages, even though top-level placement and variable IDs were stable.

| Result | Entries | Interpretation |
| --- | --- | --- |
| Normalized match | 3,543 | 84 of these have different identifiable reference targets. Review alias identity independently. |
| Different | 779 | 620 compare a WEB fallback with a design value. Check the component before changing its palette. |
| Precision or transparency | 72 | 67 differ by one byte at most and five have different RGB under zero alpha. Preserve both inputs. |
| Context needed | 288 | Optional palette roles without a resolvable fallback in this scope. Check the extended theme reset and consumer. |
| No WEB reference | 76 | Fourteen variables after two documented helper conversions. |
| Host font | 20 | Compare the actual Sans and Mono stacks after the host loads its fonts. |
| Internal prototype | 157 | Five hidden collections with 88 variables retained outside public export. |

The probe used compiled CSS in JSDOM, authored expressions and installed Tailwind defaults. It normalized rem at 16px, time in milliseconds and sRGB with alpha at byte precision. Theme More used its default Minimal for the stored entry. Nine secondary choices were also checked independently. The 178 contexts describe this probe. Browser rendering, publication and style parity remain open. Local Chromium failed to start. The counts from the previous day used a different probe and cannot measure improvement here.

### Studio export verification

The original Studio export compared 403 paths across 24 contexts against the compiled foundation. All 9,672 CSS comparisons passed with no missing, unsupported or skipped inputs.

The independent `--figma` check exited 1. Its Studio mapping pairs 179 paths across those contexts. Of 4,296 comparisons, 3,822 matched exactly. The 192 durations agree after converting seconds to milliseconds. Each of the 66 numeric findings equals the CSS value rounded once to float32. Preserve the raw inputs and check deliberate drift before normalizing.

Of 216 alias findings, 120 Mode routes reach the expected Studio role and WEB property under the default brand. Preserve the Brand step for Glow, gradient start and Shine. The fixed border references account for 24 findings and stay at 2px or 3px in all four border modes. Another 24 compare literal Shine easing with the same CSS curve. Review the 36 palette targets and 12 motion-easing choices before changing mappings.

The 224 unmatched paths comprise 221 palette entries, two fixed radii and one easing. The other 4,586 Figma entries include modes and prototype data outside the Studio subset. All are in the full audit. This comparison uses a different denominator from the per-mode table above.

The current 405-path export includes the fixed serif stack and small drop shadow. Validation passed and all 9,720 comparisons across 24 contexts matched the compiled CSS. The editable Figma comparison still exited 1 with 10,484 unmatched records including repeated contexts, unpaired records and alias, unit and precision findings. The repository records independent import and Chromium pilot checks. The adapter reports 5,424 unpaired code records (226 paths across 24 contexts), 4,586 unpaired Figma entries and the same 474 paired differences. Track historical Figma parity under P5.1.

The private supplement `reports/mystudio-figma-followup-2026-12-29.zip` classifies the original 474 paired differences, the 123 usage candidates and all 779 file-wide differences. Keep the two comparison scopes separate.

### Semantic colors across public themes

On 29 December 2026, the [DTCG P4.2 comparison](../../public-packages/ui/tokens/README.md#compare-semantic-colors) resolved all 24 core properties for 22 themes, two modes and two brand choices. All 2,112 comparisons matched the compiled foundation with zero missing, skipped or unsupported values. The separate Studio export still covers 405 paths across 24 contexts.

The offline swatches matched all 2,112 colors and returned to their original values after removing Blue. The checks caught a changed warning text color and an inherited hero surface. The provider tests covered system resolution at first paint, isolated previews and React portals. The compiled foundation matched the earlier audit copy byte for byte. The earlier Chromium checks cover 44 theme and mode pairs. This run used JSDOM because the sandbox blocked Chromium startup.

### Decisions before migration

| Adoption task | Required evidence |
| --- | --- |
| P2.1–P2.2 | Validate the resolver subset and export the CSS candidates. Preserve all IDs, mode defaults, alias edges, opacity, units and exclusions. Of the 733 properties, 403 are candidates. The probe linked 179 candidate paths to a WEB reference. Review uncovered paths by family. |
| P2.3 | Use the existing offline snapshot adapter and extend its synthetic tests. Compare collection, variable and mode IDs to the reviewed manifest paths, then compare both resolved values and targets. Fail missing modes, cycles, changed equal-color aliases, dropped alpha, unit changes and missing snapshots. List unpaired entries in both directions. |
| P3.1 | Resolve or explicitly document each pilot discrepancy with an owner, evidence and a recheck. Keep any unexplained family CSS-owned. Require an independent reader, real browser checks and rollback before switching. |
| P5.1 | Automate the same comparison on a sanitized, pinned fixture. Detect stale input and new drift. Report live checks separately. Keep the private snapshot out of Git and preserve Figma IDs, links and bindings. |

- **Spacing and radii.** All 33 spacing entries matched. The seven radius variables omit fixed `--radius-s` and `--radius-m`. Keep them separate from scaled aliases. Six Pill entries use 9,999px in Figma while CSS multiplies by 9,999. Verify clipping before deciding whether that difference matters.
- **Motion and surfaces.** All eight timing entries and 49 surface entries matched. Check the literal Shine curve against `--ease-out-expo`. The Balanced and Subtle easing references bypass the CSS preference. Preserve the difference between the saved emphasized choice and the design curve.
- **Color.** For Studio mode `4079:1`, Light primary `4079:187039` uses `clr/studio/3` versus `--clr-cyan-300`. Light primary foreground `4079:187041` uses `clr/studio/13` versus `--clr-white`. Dark primary `4079:187040` uses `clr/studio/8` versus `--palette-studio-primary`. All three values match. Check the reference owner before any change.
- **WEB fallbacks.** Ten of the 23 role names have literal consumer references, covering 152 of 620 rows. Start with Footer, Banner and StatusIndicator. The themed Footer uses `--card` where the WEB hint uses `--background`. Test with distinct colors and with the Winter and Royal Indigo overrides. The other 468 rows need indirect-use checks.
- **Direct differences.** Of 159 rows, 149 are color roles. Check the 36 destructive text entries against real error states in Input and CreatePageForm. Three ambient shadow values, six Pill formulas and the Serif choice make up the rest. Figma names Source Serif 4 and Studio specifies Georgia. Verify painted results before changing a shared value.

### Figma organization check

The file had 18 pages at the time of this check. The [Agenda set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=803-15010) is inside Planning with the four expected wide and compact variants and adjacent themed examples. All 94 navigation cards checked across 12 older categories led to the expected N0–N12 review sections. Current links support the move. They do not establish that the wider visual review finished.

- **UI library.** Compacted 12 legacy categories. The stack ends at 89,331px, down from 151,667px. [Actions](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-118829) is 769px tall and [Chat & AI](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-52061) is 1,343px tall. Verified 94 cards, 153 destinations, 10 starts and 1,588 component and set identities. Kept the labeled Header and Footer drawer previews.
- **[Section Structure](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3352-36044).** Trimmed five bottom gaps to 32–48px, bringing the parent height from 10,285px to 8,437px. Updated two ownership labels and verified nine links.
- **[Site Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57985&version-id=2439917965022445370).** Grouped 233 frames into seven new sections. Kept six existing sections, eight composition sources and the hidden baseline in place. The saved file retained all 51,823 original nodes, 3,074 reaction destinations, 85 links and 10 flow starts. Playback and inbound links from other pages were not tested.
- **[Mezatonline](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4355-24128).** The 20 excess names represent 18 families and 38 used masters. Retained 13 desktop and mobile pairs and five other families. Two pairs of confirmation bodies have distinct live entry points. Keep the wrappers and links intact.

## December audit findings

The 28 December 2026 review used UI 6.0.3 at `dfa83dcf4` with local edits. These numbers describe that snapshot. Recheck the affected components and design variables before treating a difference as a defect.

| Area | Finding | How to continue |
| --- | --- | --- |
| Figma variables | Of 4,905 mode values, 732 differed and 388 had no value at the probe element. Theme and Theme / More accounted for 606 differences and 306 missing values. | Start with those two collections. Check the semantic role, active mode and owning element before changing a palette or accessibility correction. |
| Browser coverage | Chromium, Firefox and WebKit covered nested modes, guest tabs, a detached portal and selected motion cases. The older-engine fallback was simulated. | Test real host persistence, native touch and the remaining settings. Verify keyboard focus and reduced motion in the portal itself. |
| Components | Of 843 candidate symbols, 171 had at least one source or runtime check. The other 672 still needed individual review. | Rebuild the inventory with `node public-packages/ui/scripts/audit-tokens.mjs --json`. Compare by source and symbol, then check variants and nested layers against the current masters. |

The original run is preserved locally in `reports/mystudio-ui-audit-2026-12-28.zip`. It includes `variable-comparison.csv`, `settings.csv`, `component-candidates.csv`, family reviews and browser measurements. Keep this archive outside version control. On another checkout, collect fresh evidence and record its revision separately.

### Manual elevation leads

| Lead from the saved scan | Live reference and decision |
| --- | --- |
| CatalogCard | [CatalogItemCard set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=865-17347) has 12 kind and state variants. The inner Card surface uses `md`. Four selected masters also have a wrapper with `sm`. The shipped composition retains one visible surface shadow and a flat embedded CardContent. |
| ChatStarterItem | [ChatStarter set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=990-20532) has ten variants. Rest, hover/selected and pressed use `sm`, `md` and `xs`. Adopted those shared recipes. The disabled master has a raw 2px blur. The component retains its disabled dimming and shared resting recipe. |
| ChatStarterItem suggestion | [Suggestion set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=868-18643) shows the same standard, selected and pressed elevation steps across five states. The shared item recipe covers both presentations. |
| ChatStarters | [Group set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=990-20602) shows four variants with elevation owned by child items. The group remains flat. |
| FolderStack | [FolderStack set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=950-18436) has six variants with `sm` on reset, `md` on tabs and `lg` on the sheet. Added the missing reset elevation with the shared recipe. |
| Media | [Media set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=950-18612) has six framed masters with `lg` and an unframed master with no shadow. The `xs` layer belongs to a nested Play placeholder. The shipped standalone frame owns `lg`, nested covers and captions stay flat, and the loaded player owns interaction visuals. |
| MultilineInput | [MultilineInput set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=199-2244) binds `xs` to the Control in ten variants. Runtime intentionally shares one `md` with single-line Input, as recorded in the [effects allowlist](../../.config/ui-effects-allowlist.json). |
| Tabs | [Tabs set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=209-2521) uses `xs` for selected standard and ContentTabs triggers. Line masters are flat and ContentTabs panels use `sm`. The [runtime surface rules](../../public-packages/ui/src/styles/foundation/surfaces.css) enforce a shared `sm` minimum on raised tab controls. Preserve that existing convention pending design alignment. |

## Completion evidence

### Continuation on `091a8c03b`

This record and the [companion audit plan](../plans/ui-theme-audit-plan.md) track the same work. The baseline has 47 source fingerprints. At the start of this pass, 22 matched the working tree, 24 had changed in the fetched revision and the DevPortfolio root layout had an in-flight page-alignment change. Older counts below describe their respective snapshots.

| Task | Current verification and remaining work |
| --- | --- |
| P1.2 | The ownership audit classified all 733 token properties. The package scan found 867 CSS property names and zero missing required literal references. The 405 Studio paths matched 9,720 compiled comparisons across 24 contexts. All 2,112 public semantic values matched in Chromium 156. The historical WEB fallback comparison and the direct design differences still require their own source exports and consumer review. |
| P1.3 | The [binding guide](ui-review.md#compare-figma-bindings-with-the-active-theme) now identifies the available evidence needed for the latest-version comparison and a measured open Footer contrast issue. Source or browser agreement alone leaves variable IDs, alias identity and bindings open when the design record is missing. |
| P2.2 | Passed 775 provider, bootstrap, scope, style, motion and related tests in 22 files. Chromium covered public semantic paints and isolated and nested scopes. Six DevPortfolio production fixture cases covered cookie and browser-storage conflicts, invalid values, damaged JSON, an incompatible record version and denied storage. The Studio production fixture verified guest and account precedence before and after hydration, account reset persistence, and guest restoration after ending the fixture session. Hosted account and storage checks remain open. |
| P4.2 | Chromium verified 38 computed cases and seven motion cases, including detached portals and typed-attribute and inline glow fallbacks. Royal Indigo Light themed Footer originally measured 2.30:1 for headings, 1.08:1 for body text and a primary link, and 2.95:1 for muted text on `#100c1c`. The latest editable Footer master binds the fill to `Mode/card` (variable `116:798`). The light scope now uses `var(--card)`. Standalone and nested inside Winter Dark, ratios rose to 8.24:1, 17.49:1, and 6.42:1 respectively. The other 89 paints were identical. Both regressions failed before the fix and all 17 Footer stories passed afterward. |
| P5.2 | The fresh inventory contains 1,863 source paths, 794 JSX implementation candidates, 96 CSS files and 208 barrels. The package-effects register found 213 entries, four existing manual checks and zero unlisted gaps. The browser pass covered 478 stories in 47 files across shared dependencies, navigation and forms, editors and overlays, and further family samples. Scoped Pattern passed after its assertion accounted for both computed background layers. Family unit checks passed 141 tests in 11 files, bringing the focused total to 916 in 33 files. The register has 37 candidates with direct targeted story evidence and 757 pending implementation reviews. |
| P5.3 | Start and end UI inventories both had 1,863 paths. The changed paths cover Scoped Pattern story assertions, the Footer light role and stories, and compact ProfileMenu sizing. The token audit classified all 733 properties across 2,738 declarations and the generated token check passed. Completion still depends on the remaining component families and affected-host verification. |

DESIGN.md continues to describe the verified token and surface contracts. The binding guide records the confirmed Footer role and its rendered contrast check. Design freshness passed after the Footer correction.

DevPortfolio rendered Paper Light from cookies before hydration and applied the valid Graphite Dark browser choice at hydration. Invalid browser values preserved the cookie choice, and clearing the browser record from another tab restored the cookie appearance and removed browser-only overrides. The header's Dark choice persisted across reload. Studio's fictional account won over guest settings before and after hydration, including removal of the guest brand override. Reset persisted System and cleared the account overrides. Ending the fixture session restored the original guest values. All host results are from local Chromium 156 production fixtures.

Studio's managed appearance fixture measured a 60 px profile trigger at the largest font size with Spacious spacing. The compact trigger and avatar now retain their 40 px and 32 px dimensions. Desktop and mobile Chromium verified the controls stay separate, the appearance survives reload, the profile menu remains reachable and reset works. Thirteen ProfileMenu stories and 10 focused unit tests passed.

The refreshed review register assigns each JSX candidate to one source folder. The first two groups cover primitives and shared dependencies before editors and composed screens. The story counts establish evidence for the targeted variants. The pending column counts candidates that still need their own review.

| Source folders under `public-packages/ui/src` | Candidates | Targeted story evidence | Pending individual review |
| --- | --- | --- | --- |
| `theme`, `effects`, `motion`, `layout`, `icons`, `typography` | 132 | 11 | 121 |
| `actions`, `cards`, `forms`, `overlays`, `navigation`, `feedback` | 194 | 16 | 178 |
| `editors`, `collections`, `displays`, `chat`, `planning` | 183 | 7 | 176 |
| `blocks`, `portfolio`, `section`, `sections`, `seo`, `socials` | 285 | 3 | 282 |
| **Total** | **794** | **37** | **757** |

| Task | Verified evidence |
| --- | --- |
| P1.1 | 28 December 2026, editable Figma file. Eight intensity values and two motion permission values agree with source. Three duration alias targets resolved. Browser output remains open. |
| P1.2 | 28 December 2026, editable library at `KAr3jKpPrQdfRX4tJ2lR1O` and source at `dfa83dcf4` plus the cascade fix. Read 34 collections, 931 variables, 4,905 mode values, 159 text styles, 224 paint styles and 25 effect styles. See the [December findings](#december-audit-findings) for unresolved comparisons. Full parity remains open. See the [29 December audit](#figma-baseline-and-migration-gates) for the updated baseline. |
| P1.3 | Updated the phase row and binding guidance in [Design guidance](ui-review.md#compare-figma-bindings-with-the-active-theme). `pnpm generate:design-md` found no generated value change. The new foundation test failed before the fallback fix. All 23 foundation and motion tests passed after it. Chromium verified Minimal Light's white document background. Design, documentation and link checks passed. The phase remains open for the unresolved comparisons. |
| P2.1 | 28 December 2026, local Node 26.13.1 and pnpm 12.30.1. Both unit commands exited 0 with 17 + 3 passing files and 167 + 65 passing tests. |
| P2.2 | Root and bootstrap fixes cover invalid saved theme input, invalid restoration records, restoration of the server theme and accent, release of a route pointer restriction and restoration of the latest portfolio route default. Verified guest and account precedence and recovery with fictional data. A nested named scope now inherits explicit parent overrides independently of its previous preset. Removing a local radius restores the inherited choice. Passed 93 root, bootstrap and page-shell unit tests, 14 scope tests, 35 existing host tests and 16 Chromium stories. The browser pilot verified the detached portal and two guest tabs synchronizing font, radius and reset in Chromium, Firefox and WebKit. Actual host startup, navigation and persistence to the real account service remain unverified. DevPortfolio renders cookie defaults on the server and applies valid local choices at hydration, so a conflicting-record host test remains open. |
| P2.3 | Updated the [theming pipeline](theme-reference.md#theming-pipeline) with bootstrap restoration, account precedence, scoped theme defaults, a radius inheritance example and the portal contract. Shared UI typecheck, design, documentation and link checks passed. |
| P3.1 | Effect duration options use the existing typed motion timings. Transition recipes and standard easing now reference existing CSS tokens. A hook test applied grouped settings through `ThemeProvider`, checked the DOM and cleared one key without losing the other settings. Typecheck rejects an invalid duration unit and normalization drops it at runtime. No new public types, variables or storage formats were needed. All 40 targeted tests and shared UI typecheck passed. |
| P3.2 | Updated [Effects and motion variables](theme-reference.md#effects-and-motion-variables) with the existing public imports, grouped usage and per-key clearing. `pnpm generate:design-md` found no generated value change. Design, documentation and link checks passed. |
| P4.1 | Mapped 434 values across 89 settings in the writer and consumer matrix. The 525 option tests covered valid values and 89 invalid or omitted values. Preview-only production consumers and unverified computed values are identified in the matrix. |
| P4.2 | Chromium reproduced and then verified fixes for a dark scope inside a light preview, a nested perspective that had inherited the wrong depth and a cursor spotlight that followed the mouse with permission off. The root provider, scope and Card pilot passed 55 Chromium stories. The focused Background permission and animation stories passed. The computed measurements cover glow override and fallback, keyboard lift, reduced motion and touch. Nested modes, glow, keyboard focus, reduced motion and a detached portal passed in Chromium, Firefox and WebKit. The full setting matrix, native touch and older-engine coverage remain open. |
| P4.3 | Updated the phase row and [Tokens and effects in code](ui-review.md#tokens-and-effects-in-code) with scoped CSS behavior and the measured pilot. The 23 foundation and motion tests passed. Design regeneration left generated values current. Design, documentation and link checks passed. |
| P5.1 | The start and end inventories contained the same 1,847 tracked and unignored paths, including 95 stylesheets and 208 barrels. The symbol scan found 843 candidates. Button, Card and Drawer were among the 103 passing Chromium pilot stories. All eight [manual shadow leads](#manual-elevation-leads) have a live reference and a runtime decision. |
| P5.2 | The [component findings](#december-audit-findings) summarize coverage and remaining work. The read-only Figma scan read 204 mapped nodes. Of 843 candidate symbols, 171 have some family source or targeted evidence. The other 672 remain open for individual review. Mapped descendant effects still need variant and layer verification. |
| P5.3 | Rebuilt the inventory and compared file hashes. Fifty-seven files changed during this phase. The package sweep passed 2,114 unit tests and 1,664 Chromium stories. The repository rerun passed 4,451 unit tests with four skipped, including the home page after the Showcase fix. The final Showcase Chromium rerun passed all five stories. The UI build and all 13 affected workspace typechecks passed. Repository verification stopped at the npm audit because the registry could not be reached. The retry needs authorization to send dependency metadata. Live affected-host walkthroughs remain open. |
| P5.4 | [Scope and reuse](ui-review.md#scope-and-reuse) now covers visible surface ownership, approved elevation exceptions, scoped motion and portal attributes, carousel controls and tooltip keyboard dismissal. Design regeneration left generated values current. Design, documentation and link checks passed. |

### Scoped token follow-up

28 December 2026. Based on `dfa83dcf4` and the local working tree. The earlier CSV files describe their original snapshot. Keep them as evidence.

- P1. The editable file still has 34 collections, 931 variables and 4,905 mode entries. Matched the 114 effect and motion IDs and WEB fields to the saved register. Of 388 earlier missing CSS results, 324 use resettable palette roles, 39 use portfolio selectors, 18 are zero-valued channels, six use avatar colors and one is the timing scale's emphasized curve. Recheck in context before changing the 732 earlier value differences.
- P2 and P3. Reproduced lost zero multipliers on theme switches and motion limits escaping isolated scopes. Added tests for removal and portal attributes. No saved preference or export changes. See [token ownership](../../public-packages/ui/docs/styling.md#token-ownership-and-precedence).
- P4. Checked 24 core roles across all 22 named themes in light and dark with compiled Tailwind CSS and jsdom. Added Storybook checks for inherited marquee speed, zero duration, scoped grid styles, warning paint and avatar roles. The sandbox denied the Storybook listener on port 23315. Browser verification remains open.
- P5. The source snapshot contained 1,849 files. Relative to the earlier register, 346 files changed and two appeared. The JSX scan retained 793 previous candidates, excluded 50 fixture symbols and added HeaderSearchForm. This is a source inventory. Individual visual checks remain open.
- The [audit command](../../public-packages/ui/scripts/audit-tokens.mjs) reports literal CSS variable declarations and reads, Tailwind shorthand, optional roles and review leads. Run `node public-packages/ui/scripts/audit-tokens.mjs --json` from the repository root. Missing required names and unguarded reads of roles reset to `initial` fail the test. Dynamic names, active selectors and computed values need separate checks.
- Updated the [phase register](#phase-register) and [token guidance](ui-review.md#tokens-and-effects-in-code). The package sweep passed 2,124 tests in 273 files including the package build and dry pack. Keep open tasks open until their browser, host and design checks pass.
