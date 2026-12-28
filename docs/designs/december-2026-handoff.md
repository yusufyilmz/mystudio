# December 2026 design handoff

Historical snapshot. Review dates and revisions before relying on any result. See the [foundation register](ui-foundation.md) for the corresponding migration decisions and the [current review workflow](ui-review.md) for new work.

## Figma handoff for 13 December 2026

This checklist records the React changes awaiting Figma review on that date. Recheck the [family register](../../public-packages/ui/docs/figma/ui-migration-register.csv) and live instances before acting. An unchecked item records a pending comparison at handoff. Confirm current scope with the [owning plan](ui-review.md#active-ui-plans).

Run `pnpm storybook` from the repository root. Open the [MyStudio library](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041) beside the linked stories. Figma links below point to existing targets or reference frames. Some Theme stories retain `ui-editors` in their URLs.

### Foundations and shared actions

- [ ] **Elevation.** Apply the shared small shadow as the resting minimum on raised surfaces and controls. Include cards, buttons, tabs, navigation items, inputs, toggles, menus, tooltips, dialogs, sheets and picker tiles. Keep stronger shadows and visible focus rings. Respect the active shadow preference. Leave plain layout wrappers and text flat. Compare [shadow contrast](http://localhost:6006/?path=/story/ui-theme-theme-scope--shadow-contrast) with the [surface rules](../../public-packages/ui/src/styles/foundation/surfaces.css).
- [ ] **Themes.** Compare [interface themes](http://localhost:6006/?path=/story/ui-theme-theme-scope--interface-themes) and [independent previews](http://localhost:6006/?path=/story/ui-theme-theme-scope--independent-previews). Check typography, radius, spacing, brand, companion color and shadow together. A nested preview can show its own theme while the surrounding controls retain theirs.
- [ ] **[Toggle](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=240-4069) and ToggleGroup.** Match [toggle variants](http://localhost:6006/?path=/story/ui-actions-toggle--all-variants), [labeled controls](http://localhost:6006/?path=/story/ui-actions-toggle--label), [single](http://localhost:6006/?path=/story/ui-actions-toggle-group--single) and [multiple selection](http://localhost:6006/?path=/story/ui-actions-toggle-group--multiple). Show pressed, unpressed, focused and disabled states. The code uses Radix for interaction.
- [ ] **[ToggleGroup](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=795-13575).** Compare [all variants](http://localhost:6006/?path=/story/ui-actions-toggle-group--all-variants) and [grouped buttons](http://localhost:6006/?path=/story/ui-actions-toggle-group--required-buttons). Keep selection distinct from keyboard focus. Show how disabled options are skipped.
- [ ] **Link.** Match [default, muted and plain variants](http://localhost:6006/?path=/story/ui-src-navigation-link--variants) and the [external arrow](http://localhost:6006/?path=/story/ui-src-navigation-link--external). Show hover and keyboard focus. Local routes use Next.js. External destinations, downloads and fragment links use native anchors.

### Page structure, header and footer

Use these names for Figma pages and compositions. Existing URLs stay the same.

| Area | Ownership | Compare |
| --- | --- | --- |
| Platform Pages | MyStudio product pages, including home, legal and authentication. Some require sign-in. | [Visitor](http://localhost:6006/?path=/story/app-page-shell-platform-header--visitor), [signed in](http://localhost:6006/?path=/story/app-page-shell-platform-header--signed-in-home), [Turkish](http://localhost:6006/?path=/story/app-page-shell-platform-header--turkish) |
| Studio Pages | The signed-in workspace, including editors, applications and settings. The username edit route belongs here. | [Sites](http://localhost:6006/?path=/story/app-page-shell-studio-header--with-sites), [without the site builder](http://localhost:6006/?path=/story/app-page-shell-studio-header--without-site-builder), [Turkish](http://localhost:6006/?path=/story/app-page-shell-studio-header--turkish) |
| Site Pages | User-authored experiences, including public, private, protected and unpublished sites. | [Portfolio footer](http://localhost:6006/?path=/story/ui-layout-footer--portfolio). Sites draw their own header and footer. |

- [ ] **[Header](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=713-5616).** Keep the translucent rounded surface. Add a fine brand-colored lower edge with a bright center fading toward both ends and a broader glow below. Use the [header surface values](../../public-packages/ui/src/layout/header/surface.ts) to match the falloff. Check dark mode and a different brand.
- [ ] **Platform header and footer.** Compose [PageHeader](http://localhost:6006/?path=/story/ui-layout-header-page-header--default) and [PageFooter](http://localhost:6006/?path=/story/ui-layout-footer-page-footer--default). Include the brand, centered section links and sign-in link or profile menu in the header. Check language and theme settings in the footer. Check the narrow menu and longer Turkish labels.
- [ ] **Studio header and footer.** Compose [PageHeader](http://localhost:6006/?path=/story/ui-layout-header-page-header--default) with workspace links, account tools, examples, help and theme mode. Include [PageFooter](http://localhost:6006/?path=/story/ui-layout-footer-page-footer--default) and an editor composition with the footer hidden.
- [ ] **[Footer](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=713-5815).** Preserve the newer styling. Compare [all variants](http://localhost:6006/?path=/story/ui-layout-footer--all-variants), [saved portfolio](http://localhost:6006/?path=/story/ui-layout-footer--saved-portfolio) and [mobile](http://localhost:6006/?path=/story/ui-layout-footer--mobile). Cover owner or product identity, description, grouped links or custom navigation, Explore and contact links, optional action and platform invitation, credit or copyright, language and theme settings. Check missing optional content and stacked mobile rows.

Studio's [root AppLayout](../../apps/devstudio/src/components/layout/AppLayout.tsx) handles document setup and providers once. [ThemeScopeProvider](../../public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.tsx) scopes appearance. The [UI theme store](../../public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.tsx) holds saved preferences under the key each app supplies. Keep shared components independent of page ownership.

### Appearance and pickers

- [ ] **Collections → Steps.** Use [all variants](http://localhost:6006/?path=/story/ui-collections-steps--all-variants) and [icons](http://localhost:6006/?path=/story/ui-collections-steps--with-icons). Retain the Timeline-style connectors. Support numbers or icons, optional descriptions, current and disabled states, and read-only or interactive lists.
- [ ] **Theme → [AppearanceDialog](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1535-7142) and [AppearanceOptions](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1535-6421).** Compare [wide light](http://localhost:6006/?path=/story/ui-editors-appearance-appearance-dialog--wide-light), [compact dark](http://localhost:6006/?path=/story/ui-editors-appearance-appearance-dialog--compact-dark) and [options](http://localhost:6006/?path=/story/ui-editors-appearance-appearance-options--playground). Keep the smaller-radius search field and Reset appearance button together above the settings. Stretch the icon steps down the wide sidebar. Show Theme, Color, Font, Size, Surface, Motion and Effects. Check the current step, filtered results and live preview. The large dialog width changed from `max-w-2xl` to `max-w-3xl`.
- [ ] **Theme → [PalettePicker](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1336-6430).** Match the [interface theme grid](http://localhost:6006/?path=/story/ui-editors-palette-picker--interface-theme) inside Appearance. Include Default with a reset symbol, an Aa sample, paired colors, a label, preset-specific type and corner treatment, and a tinted selected tile with a brand outline. Keep the Light, Dark and System cards separate from theme presets.
- [ ] **Theme → ColorPicker.** Use the shared [brand](http://localhost:6006/?path=/story/ui-theme-color-picker--brand) and [companion](http://localhost:6006/?path=/story/ui-theme-color-picker--companion) choices, including inherited Default. Compare [keyboard focus](http://localhost:6006/?path=/story/ui-theme-color-picker--keyboard) with selection. ColorPicker supplies theme-aware choices to PalettePicker.
- [ ] **Theme → [ThemePicker](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1336-6590) and [AppearanceCustomizer](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1336-11567).** Group these with the other theme controls. Check [theme options](http://localhost:6006/?path=/story/ui-theme-theme-picker--theme-options), [independent scopes](http://localhost:6006/?path=/story/ui-theme-theme-customizer--independent-scopes) and [compact layout](http://localhost:6006/?path=/story/ui-theme-theme-customizer--compact). The code moved out of Editors.

### Toolbar editor save states

- [ ] Update the [toolbar master](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1336-24180) against [reviewed save states](http://localhost:6006/?path=/story/ui-actions-toolbar--reviewed-save-states). Top left holds the document name and a small status icon. Top right holds Add page, Save and Preview in that order. Use plus, save and eye icons. Remove the earlier text pill and divider.
- [ ] Center the [page buttons](http://localhost:6006/?path=/story/ui-actions-toolbar--page-navigation) in a second row. Use the shared MenuItem highlight for the current page. Show switching pages, adding a page, [no page row](http://localhost:6006/?path=/story/ui-actions-toolbar--without-pages) and a [long translated name](http://localhost:6006/?path=/story/ui-actions-toolbar--narrow-translated-title).
- [ ] Match the [save lifecycle](http://localhost:6006/?path=/story/ui-actions-toolbar--save-lifecycle). Use one spinner beside the name. Keep full labels available on hover and in screen-reader announcements. Save also disables when no handler is supplied.

| State             | Icon beside the name                     | Save action               |
| ----------------- | ---------------------------------------- | ------------------------- |
| Draft             | Muted document and pencil                | Save                      |
| Unsaved changes   | Warning-colored pencil                   | Save                      |
| Saving            | Brand spinner, respecting reduced motion | Disabled                  |
| All changes saved | Success check in a circle                | Disabled                  |
| Save failed       | Error cross in a circle                  | Retry with circular arrow |
| Newer revision    | Warning triangle in the error color      | Disabled                  |

### Components moved out of Editors

The public imports stayed the same. Keep the existing Figma masters available. If reorganizing them later, preserve their instances, variants, overrides and prototype links.

- [ ] **Displays → [SitePreview](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1411-2239).** Match [wide](http://localhost:6006/?path=/story/ui-displays-site-preview--wide), [compact portfolio](http://localhost:6006/?path=/story/ui-displays-site-preview--compact-portfolio) and [compact CV](http://localhost:6006/?path=/story/ui-displays-site-preview--compact-cv). Keep the browser frame, address, Portfolio and CV tabs, caption and optional footer. The sample content stays outside the reusable frame.
- [ ] **Navigation → [WizardStepper](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=868-18010).** Compare [all variants](http://localhost:6006/?path=/story/ui-navigation-wizard-stepper--all-variants) and [mobile error](http://localhost:6006/?path=/story/ui-navigation-wizard-stepper--mobile-error). Show horizontal progress bars, completed, current and upcoming steps, and the error message. Keep this separate from the vertical Steps used in Appearance.

### Proposals from the handoff

These were proposals at handoff. Check current imports and ownership before considering any move.

- SortableList could move to Collections. Keep the [current behavior](http://localhost:6006/?path=/story/ui-editors-sortable-list--ready), including the check for item changes during a drag. Use the [sortable list examples](../../public-packages/ui/src/editors/sortable-list/SortableList.stories.tsx) to compare keyboard, pointer and button reordering.
- PreviewFrame could join Displays. Review generic filters and pickers for Forms or Collections. Build the actual Studio page and section editing flows before deciding how much of the inspector, workspace, draft recovery and publishing UI should be shared.
- Check ChoiceTiles, SortableList, LayoutPicker, SourcePicker and CatalogPicker consumers before removing or moving a control.

#### Reference frames for the next design pass

[Studio flow start](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3103-48918) · [ThemeLab specimens](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3869-17696) · [PreviewFrame specimens](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3869-17698) · [Mobile CatalogPicker QA](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3801-61284) · [Desktop CatalogPicker](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3801-61278)

### Socials

- [ ] Compare [Expanded comments](http://localhost:6006/?path=/story/ui-socials-comment-comments--expanded) with [Comments](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=714-6527). Use a thin divider between top-level threads only. Replace action text with a thumbs-up and reply arrow. Fill the thumb when liked and keep the count separate.
- [ ] Check the 12 px comfortable gap, 44 px desktop and 20 px compact reply offsets, and 8 px unread dots with a 1 px inner border. Compare [notification preferences](http://localhost:6006/?path=/story/ui-socials-notification-preferences--default) across all ten states.
- [ ] Check playback in Present. The [Socials plan](../../.agents/plans/2026-12-12-ui-socials.md) records the local preview results and outstanding Dev Mode review.

### Final Figma checks

- [ ] Compare light, dark and one alternate theme at desktop and phone widths. Include long labels, hover, keyboard focus, disabled controls and reduced motion.
- [ ] Verify existing instances after any category moves. Check component properties, links and Code Connect mappings before publishing.
- [ ] Record any remaining differences in the Notion task linked in the [migration register](../../public-packages/ui/docs/figma/ui-migration-register.csv). The [manual guide](../testing/manual-testing.md) has the browser checks. Passing stories do not establish Figma parity.

## Foundation verification for December 2026

[Design Library plan](../../.agents/plans/2026-12-12-ui-design-library.md) · [Figma foundations](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-3723) · [Token reconciliation](https://app.notion.com/p/43131f7bdb568126acc6e335451aa23f) · [Shared theme extraction](https://app.notion.com/p/43131f7bdb568183884cd58966b2b6f7)

These results describe the December 12–13 comparison at `0f67e05d` with local changes. Use the [current theme settings](theme-reference.md#theming-pipeline) to implement a component and [the review steps](ui-review.md#compare-figma-bindings-with-the-active-theme) to reproduce a measurement.

### Figma and Chromium results

| Scope | Recorded result |
| --- | --- |
| Theme, mode and brand | Figma matched 200 values across 40 combinations for background, card, primary, primary foreground and ring. The five foundation groups had semantic bindings, with 140 text styles and 13 effect styles in the file. |
| Palette samples | Chromium matched 567 samples across Copper, Platform, Violet, Emerald, Sand, Slate, Graphite, White and Aurora in light and dark. RGB allowed one 8-bit step with alpha measured separately. |
| Shadow strength | Six styles retained their IDs. All 960 color and opacity comparisons passed across four strengths. The Editors review matched 32 strength and mode cases. Four directional panel styles lacked direct color bindings. |
| Scoped appearance | The [browser pilot](../../public-packages/devtools/mystudio/design-library/design-library.md#replay-the-pilot-in-chromium) matched 96 shadow cases after the scope fix for 36 stale direct reads of `1184:1049`. It also matched 120 radius and 324 text-size cases at a 16px root. Nine other pilot comparisons differed. The shared library remained unpublished at handoff. |
| Effects | The Appearance review covered 46 variables across 172 mode values. All 144 numeric Chromium comparisons passed at None, Subtle, Balanced and Expressive. |
| Migration | Across 23 brands, two modes and three densities, the original foundation and app comparisons matched 24 semantic roles and rendered text, fills, padding, radii, shadows and dark display. These 138 combinations per entry covered explicit brand hosts only. |

### Resolved color decisions

The December review reconciled these roles in Figma and code.

| Role | Mode | Decision |
| --- | --- | --- |
| Primary, ring, muted text | Emerald light | `#0c6551`, `#0c6551`, `#0b765c`. The muted value uses `--clr-emerald-450`. |
| Primary, ring, muted text | Violet and Slate light | Step 400 of each ramp. |
| Muted text, ring | White light | `--clr-gray-400`. |
| Accent foreground | White dark | `--clr-gray-200`. |
| Filled danger action | Violet, Emerald, Sand, Slate light | `--button-danger-fill` is `#a82438` with white. `--destructive` is unchanged for error and validation text. |
| Input | Platform light and dark | Figma matched the source mixes. |

These additional changes were recorded in code only at the time.

| Role | Mode | Decision |
| --- | --- | --- |
| Primary, ring, muted text | Aqua, Blue, Cyan, Gray, Green, Indigo, Magenta, Moss, Orange, Pink, Red and Yellow light | Step 400 of each ramp. |
| Filled danger action | The same 12 palettes, light | `#a82438` with white. |
| Muted text, ring | Studio light | `--clr-cyan-400`. |
| `--info-foreground` | All | Black, like success and warning (was white, 2.99:1 on `--info`). Figma `info-foreground` (`VariableID:737:8114`) still pointed to white at review. |

### Effect intensity reconciliation

The December 12 inventory of 56 intensity and nine accessibility variables included 46 editable settings and 15 other WEB bindings. Four have no WEB binding (shadow X offset, reduced-motion flag and two preview switches). The shared [ambient color](theme-reference.md#ambient-shadow) resolves foreground and opacity once. `--spacing-section-gutter-compact` follows density at 16/20/24px. Use it only where Figma binds that gutter. The Compact Section master uses `spacing/lg`.

The Figma intensity modes map to the [shared effect presets](theme-reference.md#effects-and-motion-variables). Figma has separate preset collections for Background effect, Background image, Lighting and Mask. Platform and Login orbit share one mode and CSS rule. Effects / Surfaces holds single-value presets for floating glass, button glow, pattern, wash, text gradient, marquee and crossfade. A zero duration in a Background effect or Lighting mode marks an unused input for that recipe.

The December 12 refresh covers the variable inventory and raw intensity values. Full visual checks of combinations, missing brand modes and publication remain open. See [token tests](../../public-packages/ui/src/motion/effect-tokens.test.ts) and the [browser checklist](../testing/manual-testing.md#ui-design-library-pilot).

### Open gaps

The following differences were open at the December review. Check the [live bindings](../../public-packages/devtools/mystudio/design-library/design-library.md#look-up-one-variable-or-frame) before treating them as current.

- The Palette Pilot lacked Aqua, Blue, Burgundy, Gray, Green, Indigo, Magenta, Moss, Orange, Pink, Red and Yellow modes. The December 10 Chromium samples passed the tested text and focus combinations in both modes. Figma approval remains separate.
- Raw `--destructive` measured about 3:1 as text or under white. A Violet dark brand Tag measured 2.77:1. Use [validation text and action roles](theme-reference.md#reference-palette) and check contrast against the rendered surface.
- Figma’s `border-strong` roles had no CSS equivalent. Check gradient angles on rectangles and compare the actual Card glass and gradient recipes. Inspect the active binding on the [Input set](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=199-2228) and its [compact control](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=199-2230) before changing colors.
- Figma’s type scale used Georgia while the Serif mode used Source Serif 4. Check typography inheritance and `container` → `data-container-size` under UIV2-004. Compare rem values at a 16px root and compare Pill after visual clamping. Legacy Soft blur was 8px versus 4px in CSS, and medium opacity was 0.8 versus 0.5.
- Desktop appearance reset, persistence and palette checks passed. The nine published-portfolio checks reported the wrong mode or theme on both the changed and baseline checkouts using an alternate Chromium binary. Recheck on the current fixture build before claiming this is resolved.

### Recheck the foundations

Run `pnpm --filter @mystudio/ui exec vitest run src/styles src/theme` for styles, palette and scope checks. When persisted options change, [synchronize the packaged model](../reference/shared-packages.md#synchronize-persisted-choices). Build with `pnpm --filter devstudio build:e2e` and repeat the [appearance and portfolio checks](../testing/manual-testing.md#contents) for a named theme and a published page without a brand override.

The recorded workspace checks used Node 26.13.1 and pnpm 12.30.1. Frozen installation, exports, architecture, catalogs, 21 focused UI cases, typecheck, fixture and Storybook builds passed. The themes playground ran at 1440px and 390px. The design schema linter 0.4.0 reported zero errors and 18 warnings on the original review, then 19 warnings after the transparent ghost-button check. The earlier formatting run flagged two unrelated files on the baseline. These measurements apply only to that snapshot.
