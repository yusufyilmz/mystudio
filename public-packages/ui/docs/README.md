# Shared UI maintainer guide

[Repository docs](../../../docs/README.md) · [Using UI in an app](../README.md) · [Design decisions and audits](../../../docs/designs/README.md)

## Choose the change

| Task | Start here |
| --- | --- |
| Install or consume the package | [npm setup](npm.md), [app examples](../README.md) and [host integration checks](styling.md#check-a-host-integration) |
| Find a component and its import | [Component index](../../../.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index) and [public exports](../package.json) |
| Fix a missing style or a preview that inherits the wrong theme | [Foundation loading](styling.md#load-the-foundation), [theme scopes](styling.md#choose-a-theme) and [background defaults](styling.md#background-defaults) |
| Change a default or expose a new choice | [Token and effect ownership](#change-a-token-or-effect) and [theme implementation](#theme-implementation) |
| Review component states or a Figma mapping | [Storybook and Code Connect](storybook.md) and the [family register](figma/ui-migration-register.csv) |

## Change a token or effect

Start with the [design rules](../../../docs/designs/theme-reference.md#theme-and-token-foundations) and the [runtime precedence rules](styling.md#token-ownership-and-precedence). Identify the smallest set of components that should change.

| Intended change | Edit here |
| --- | --- |
| A semantic color pair or utility mapping | [Color tokens](../src/styles/tokens/color) and [Tailwind mappings](../src/styles/tokens/color/tailwind.css) |
| A shared visual default | [Artwork](../src/styles/tokens/effects/artwork.css), [presets](../src/styles/tokens/effects/presets.css) or the relevant [effect recipe](../src/styles/tokens/effects) |
| A duration, intensity or reduced-motion rule | [Timing](../src/styles/tokens/appearance/timing.css), [intensity](../src/styles/tokens/effects/intensity.css) and [motion](../src/styles/tokens/motion.css) |
| A choice that users can save or apply to a preview | [Typed settings](#typed-settings), then the [document and scope providers](#theme-implementation) |
| Pointer coordinates, drawing geometry, keyframes or local pause state | The renderer, for example [Background](../src/effects/background) or [Marquee](../src/effects/marquee) |

### Example — change the card grid

To soften the default grid on cards, change `--card-pattern-opacity` in [artwork.css](../src/styles/tokens/effects/artwork.css). Leave `--artwork-pattern-opacity` alone so page backgrounds keep their own contrast. Both use `--artwork-pattern-size` for the tile size.

Verify a Card and Background side by side. Set `effect-pattern-opacity` on a surrounding `ThemeScopeProvider` and confirm that both follow the explicit choice. Clear it and confirm each returns to its own default. Check a sibling outside the scope as a control.

## Theme implementation

For a saved choice, follow the value from the typed options through the attributes to the computed style. If it only fails in a preview, check the scope and its portals first.

| Layer | Responsibility |
| --- | --- |
| [Variables](../src/theme/variables/index.ts) | Defines values, types, labels and presets independently of React. |
| [Document](../src/theme/apply/page/index.ts) | Applies saved settings before first paint and restores previous values on reset. |
| [Providers](../src/theme/providers/index.ts) | Connects `ThemeProvider`, the store and `useAppearance`. |
| [Theme scope](../src/theme/providers/theme-scope/index.ts) | Applies local choices and carries the scope to menus and popovers. |
| [Appearance panel](../src/theme/appearance/appearance-options) | `AppearanceOptions` uses stored preferences. `ControlledAppearanceOptions` accepts host values. Fields, search, tabs and steps live beside them. |
| [Dialogs and customizers](../src/theme/appearance/index.ts) | Compose the panel with [controls](../src/theme/controls) and [pickers](../src/theme/pickers). PageForge owns portfolio editor behavior. |
| [Previews](../src/theme/preview) | Provides samples that ship with blocks. Keep test and story helpers in [mocks](../src/theme/__mocks__). |

### Typed settings

| File | What is in it |
| --- | --- |
| [`options.ts`](../src/theme/variables/options.ts) | Every saved setting and its allowed values, grouped like the panel's tabs |
| [`sections.ts`](../src/theme/variables/sections.ts) | Which settings the panel shows under each heading |
| [`background.ts`](../src/theme/variables/background.ts) | Background layers, values and custom options |
| [`background-settings.ts`](../src/theme/variables/background-settings.ts) | Named background defaults for the [theme providers](styling.md#background-defaults) |
| [`effect-presets.ts`](../src/theme/variables/effect-presets.ts) | Presets that combine artwork, lighting, surface and border |
| [`effects.ts`](../src/theme/variables/effects.ts) | Single effect overrides |
| [`presets.ts`](../src/theme/variables/presets.ts) | The value of each setting in each theme |
| [`portfolio-themes.ts`](../src/theme/variables/portfolio-themes.ts) | Portfolio themes (generated, do not edit) |
| [`preferences.ts`](../src/theme/variables/preferences.ts) | Cleaning saved choices and renaming retired values |
| [`attributes.ts`](../src/theme/variables/attributes.ts) | Which `data-*` attributes and CSS variables a setting becomes |
| [`update.ts`](../src/theme/variables/update.ts) | Changing one or many settings |
| [`labels.ts`](../src/theme/variables/labels.ts) | English names |

## Verify the change

Run commands from the repository root. Choose the checks that cover the change.

| Change | Check |
| --- | --- |
| Tokens or effects | Run `node public-packages/ui/scripts/audit-tokens.mjs` for a fresh inventory. Run `pnpm check:design` for design values and `pnpm check:ui-effects` against the saved component baseline. |
| Motion or scoped overrides | Follow the [Effects walkthrough](storybook.md#check-effects-and-motion) and run `pnpm test:storybook apps/storybook-app/src/stories/effects.stories.tsx`. |
| API or package contents | Run `pnpm build:public` and `pnpm test:publish` to check compiled exports in fresh projects. |
| Figma mapping | Follow the [Code Connect checks](storybook.md#code-connect-migration). Record local and published results separately. |

Workspace imports use TypeScript source. To reproduce an installed app issue, run `pnpm pack` in `public-packages/ui` after building, then install the archive in a test app with `pnpm add /path/to/archive.tgz`. The [npm guide](npm.md) becomes the published README. Keep consumer installation instructions there.
