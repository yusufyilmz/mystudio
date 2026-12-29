---
name: using-mystudio-ui
description: "Use when an app needs an @mystudio/ui import, prop or variant, when choosing which component, card, button, section, layout or text component fits, when setting up, reading or changing the theme, brand or dark mode, or when a control lost its styles, a theme flashes on reload, a brand hides a preset or a preview menu picks up the page colors. For shared component design or visual review use repo-ui. For page structure use developing-page."
---

# Use @mystudio/ui in an app

This file works in any app that installs `@mystudio/ui`. If this skill's folder has `references/host.md`, read it for this repository's own paths, callers and commands.

## Boundary

The library supplies controls and tokens. Hosts own copy, data, actions and visitor preferences. Keep permissions on the server.

Use public props, variants and semantic tokens first. If a capability belongs to every host, extend the shared component and test its existing callers. Keep app-specific behavior in thin adapters. Private selectors, internal slots and forced style overrides make shared updates fragile.

For “can we use this?” give the import, relevant props and defaults, a caller and any missing behavior. Stop before editing.

## Read first

- For a Figma build, follow `design-implementation` to run `figma inspect` and `figma tsx --explain` on one capture. For a reuse question alone, inspect the matching capture or run `pnpm exec devtools --ai figma inspect --url "$FIGMA_NODE_URL"`. Check suggestions against installed props, variants and slots. Report gaps and keep actions in the app.
- Search the [UI catalog](references/CATALOG.md) for the component, its import and its story. It is large, so search it by name and read only the matching rows. It is generated from the package.
- Read the parts of the [design guide](../../../DESIGN.md) on the property you change, such as spacing, theming or effects. Its values are generated with `pnpm exec devtools --ai generate design`.
- Check the `exports` in the installed `@mystudio/ui/package.json`. The installed release can be older than this skill, so confirm that a name exists before using it.
- Read `docs/styling.md` in the package before changing styles or themes.
- Before a visual edit follow the `repo-ui` and `repo-storybook` skills, if the repository has them.

## Learn a part of the library

Open one only when the task needs it.

| Question | Read |
| --- | --- |
| Which category holds what I need? | [Categories](references/categories.md) |
| Which card or button, and which variant? | [Cards and buttons](references/cards-and-buttons.md) |
| How do I share artwork across a card, panel and page? | [Where to pass background options](references/sections-and-layout.md#where-to-pass-background-options) |
| Where do page controls, scroll motion and JSON-LD go? | [Page effects and structured data](references/sections-and-layout.md#page-effects-and-structured-data) |
| How do I set defaults for a whole theme or one preview? | [Background defaults](references/theme.md#background-defaults) |
| How do I build a section, arrange content or set headings and text? | [Sections, layout and typography](references/sections-and-layout.md) |
| How does the theme work, and how do I set, read or change it? | [Theme](references/theme.md) |

## Choose the workflow

Find the matching row, then follow its workflow. Finish with [the checks](#verify).

| Job or symptom | Start here | Check | Workflow |
| --- | --- | --- | --- |
| Add, choose or replace a control | [Choose the right export](#choose-the-right-export) | Props, states and current callers | [Choose a control](workflows/choose-control.md) |
| Missing styles in one app | The app's global stylesheet | `@mystudio/ui/foundation.css` loads once, and `@source` covers every folder with app classes | [Fix missing styles](workflows/fix-missing-styles.md) |
| Wrong on first paint | The root layout and `themeBootstrapScript` from `@mystudio/ui/theme/document` | Initial HTML, saved version and account overrides before React mounts | [Change a theme preference](workflows/change-theme-preference.md) |
| Wrong after mount or reset | The app's providers and `ThemeProvider` from `@mystudio/ui/theme/providers` | Route defaults and the app's single visitor store | [Change a theme preference](workflows/change-theme-preference.md) |
| A brand hides the page preset, or a new theme choice | `appearanceOptions` from `@mystudio/ui/theme/appearance` | Boot script and provider use the same options | [Change a theme preference](workflows/change-theme-preference.md) |
| Only a preview or menu is wrong | `ThemeScopeProvider` and `useThemeScope` from `@mystudio/ui/theme/providers` | Local attributes and the actual portal surface | [Scope a preview](workflows/scope-preview.md) |

## Choose the right export

These exports look alike. Each path is a subpath of `@mystudio/ui`. For anything not listed, use the [UI catalog](references/CATALOG.md). Confirm props in the types before importing.

| Need | Use | Common wrong choice |
| --- | --- | --- |
| Confirm a delete or other irreversible action | `<Dialog variant="alert">` from `/dialog`. Supply a description and put `DialogCancel` and `DialogClose` in the `actions` of `DialogContent`. | A regular dialog closes on outside clicks. An alert stays open and focuses Cancel. |
| Ask for a decision or a short form in a modal | `Dialog` from `/dialog` | `FloatingPanel` with `mode="popover"` for a small panel beside its trigger |
| Edit beside a canvas that stays interactive | `DockedDrawer` from `/drawer` | `Sheet` or `Drawer`. Both keep focus inside and close on an outside click. |
| Open a side panel for a longer task | `Sheet` from `/sheet` | `Drawer`, which is for a short task such as display options on a phone. Set its `direction` on the root. |
| List actions for one item | `FloatingPanel` from `/floating-panel` with `mode="menu"` or `mode="context"` for right-click. Use `MenuItem` from `/menu-item` in both and in `Menubar`. | `Select`, which holds a value |
| Report the outcome of an action | `Toast` from `/toast` | `Alert` from `/alert`, a static inline message |
| Keep a message on a page or section | `Banner` from `/banner` | `Toast` |
| Switch between panels of content | `Tabs` from `/tabs`, or `ContentTabs` from `/content-tabs` for a data array | `ToggleGroup`, which selects a value and renders no panels |
| Pick exactly one filter or view | `ToggleGroup` from `/toggle-group` with `type="required"` and `options` | `type="single"`, which lets people clear the active option |
| Turn one setting on or off at once | `Switch` from `/switch` | `Checkbox`, which accepts or selects an option |
| Submit one choice from a menu with a form | `SelectField` from `/select` | A bare `Select`, which leaves the label and empty choice to the caller |
| Pick one from a few visible options | `RadioGroup` with `RadioButton`, or `OptionSelector` for pills and swatches | `RadioGroupItem` alone, which needs a separate label |
| Label a status or count | `Badge` from `/badge` | `Tag` |
| Label a category that people can click or remove | `Tag` from `/tag` with `presentation="chip"` for selectable filters | `Badge`, which is not interactive |
| Hold the place of loading content | `<Card loading />` for a card, `<PageState variant="loading" />` for a route or `<ViewState loading title={labels.loading} />` for a custom message. Use `Skeleton` with a loading message for individual elements. | `Skeleton` alone. It is hidden from assistive technology. `Spinner` has its own status role. |
| Enter a date | `DatePicker` from `/calendar` | `Calendar`, kept for existing callers |
| Show scheduled events | `EventCalendar` from `/event-calendar` | `Calendar` |
| Hide one optional group | `Collapsible` from `/collapsible` | `Accordion`, which is for several related sections |

## Verify

Run the caller's test and story, then the app's typecheck. Take the commands from the repository's `AGENTS.md`. Check that the tests you named really ran, then keyboard, long labels, narrow and wide layouts, both modes, a second brand and reduced motion. Look at every state the control really has, such as hover, focus, selected, disabled, loading and error. Keep one shadow level per surface. Report untested states.

## Related skills

Use these by name if the repository has them: `developing-page` for landmarks, `design-implementation` for Figma and `using-mystudio-services` for storage.
