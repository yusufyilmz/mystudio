# UI token inventory

Run these commands from the MyStudio root with the pinned Node and pnpm versions.

```sh
node public-packages/ui/scripts/audit-tokens.mjs
pnpm exec devtools tokens audit --config public-packages/ui/tokens/manifest.json
pnpm exec devtools tokens audit --config public-packages/ui/tokens/manifest.json --format json > /tmp/mystudio-ui-token-audit.json
```

The existing scan checks references throughout the UI package. The new audit follows the token stylesheet imports and records each custom property declaration in source order. The JSON includes selector and at-rule ancestry, import conditions, raw values, CSS-wide resets, `@property` registrations and `var()` references. References are checked for a definition in the import tree or a documented outside source. Browser precedence is checked separately. Repeat imports add declaration occurrences and retain their import locations. File counts use physical files.

## Maintain the map

The [manifest](manifest.json) declares one ownership disposition per scoped CSS property name. Groups share a family, CSS location, context and reason. The authoring layers identify the JSON source for each migrated role. The report retains the original CSS scopes for review.

| Disposition | Meaning |
| --- | --- |
| `exported` | Included in the portable export with a path, type and conversion. An authored layer supplies a migrated value. The CSS declaration supplies a value awaiting migration. |
| `pending` | Needs a family review. The group records its current owner and what still needs checking. |
| `runtime` | Depends on a CSS formula, the cascade, media, attributes or component state. |
| `external` | Uses an input supplied by the host or a dependency. |
| `retired` | Kept for a verified legacy contract. Record the evidence before assigning it. |

An export group's path defaults to `family.css-name-without-the-leading-dashes`. Use a property entry with explicit `css` and `path` fields to choose another path. Distinct roles keep distinct paths even when their values match. The context records where the proposed export applies, such as the base scope, Studio mode or effect intensity. The audit checks names and ownership across the full import tree. Validation and diff check conversions and resolved values in each exported context.

Required references outside the inventory need a documented owner under `externalReferences`. Tailwind supplies the default font stacks and blur scale. Host font variables and component-local inputs have fallbacks. External stylesheet imports are listed for traceability. The command reads local imports inside `sourceRoot` and never fetches a stylesheet.

## Compatibility

- [Foundation and token CSS entry points](../docs/styling.md#load-the-foundation) keep their public paths and import order.
- [Theme role resets](../src/styles/tokens/color/interface-roles.css) still let nested themes resolve their own fallback paint.
- [Saved appearance choices](../src/theme/variables/preferences.ts) retain their legacy aliases. The [spacing stylesheet](../src/styles/tokens/sizing/spacing.css) also recognizes legacy density selectors.
- The [CSS timing scale](../src/styles/tokens/appearance/timing.css) and the [motion exports](../src/motion/tokens.ts) retain the separate meanings of the design curve and the saved `emphasized` preference.

See the [token contract fixtures](../src/styles/token-contract.test.ts) for the public entry points, selectors and representative saved settings.

## Export and compare Studio

```sh
config=public-packages/ui/tokens/manifest.json
scratch="$(mktemp -d)"
pnpm exec devtools tokens export --config "$config" --out "$scratch/export"
pnpm exec devtools tokens validate --config "$config" --input "$scratch/export/studio.resolver.json"
pnpm exec devtools tokens diff --config "$config" --input "$scratch/export/studio.resolver.json"
pnpm exec devtools tokens generate --config "$config" --input "$scratch/export/studio.resolver.json" --out "$scratch/candidate"
pnpm exec devtools tokens generate --config "$config" --input "$scratch/export/studio.resolver.json" --out "$scratch/candidate" --check
```

The Studio resolver applies the base set, light or dark mode, density, and effect intensity in that order. Aliases retain their authored targets even when several properties share a value. Fixed brand overrides, theme CSS resets and media-driven behavior still resolve in CSS. The compiled parity suite compares every exported path in all 24 contexts.

The export preserves rem and px, ms and s, RGB bytes and alpha. Effect percentages become ratios and are rendered back as percentages. Angle values, fluid type, tracking, live color math, theme-dependent shadows and gradient geometry retain their CSS ownership.

## Compare semantic colors

The same export writes `themes.resolver.json`. The [manifest](manifest.json) lists the reviewed selectors in precedence order, the three inherited roles and the three Blue overrides. Each theme supplies light and dark values. Blue replaces primary, primary foreground and ring. The mode modifier selects the 24 public `semantic.*` aliases. The `none` context omits the brand attribute.

The resolver keeps palette and RGB channel aliases. It evaluates two-stop sRGB mixes per scope and records the CSS expression in `org.mystudio.css`. The projection is for comparison only. Keep live formulas, resets and system preferences in CSS and the theme providers.

Use the export directory above. The last command builds the foundation independently and compares all 22 themes in light and dark with and without Blue.

```sh
themes="$scratch/export/themes.resolver.json"
pnpm exec devtools tokens validate --config "$config" --input "$themes"
pnpm exec devtools tokens diff --config "$config" --input "$themes"
pnpm --filter @mystudio/ui exec vitest run src/styles/token-parity.test.ts
```

With a saved compiled foundation, pass `--compiled-css <file>` to `tokens diff`. The [swatch checks](verification/browser-parity.mjs) also accept `--themes "$themes" --cssom <file>` for offline computed colors or `--themes "$themes" --self-test` for Chromium. Each run compares 2,112 colors and checks brand removal, nested previews and body portals. Deliberate changes to warning text and the hero reset must be detected. Pixel and motion checks require Chromium.

## Edit authored values

Edit the appropriate [token source](source/) and run `pnpm generate:tokens`, then `pnpm check:tokens`. The generator updates bounded CSS regions, the motion constants and the recipe index used by Storybook. Keep edits to generated regions in their authored source.

| Source | Managed values | CSS ownership retained |
| --- | --- | --- |
| [Spacing](source/spacing.tokens.json) | Semantic density steps | Tailwind's fixed step and legacy selectors |
| [Radius](source/radius.tokens.json) | Three fixed radii | Scaling, utility expansion and legacy border presets |
| [Motion](source/motion.tokens.json) | Timings, easing curves and the base easing alias | Preferences, motion permissions and media behavior |
| [Colors](source/colors.tokens.json) | Literal named palette primitives | RGB channel recipes, semantic themes, brand overrides and resets |
| [Artwork](source/artwork.tokens.json) | Portable recipe defaults | Angles, paint calculations and local overrides |
| [Intensity](source/effect-intensity.tokens.json) | Literal preset inputs | Preference attributes, late aliases, angles and permission gates |
| [Typography](source/typography.tokens.json) | Fixed serif fallback stack | Host fonts, fluid sizes and tracking |
| [Shadow](source/shadow.tokens.json) | Fixed small drop shadow | Contextual elevation and shared shadow layers |

Use `pnpm generate:design-md --dry-run` to preview updated guide values after a change. The guide reads the generated CSS through the normal foundation entry. Effect recipe names are generated from the manifest, while Storybook reads their values in the active scope.

For rollback, restore a family's CSS regions, its map and its authored layer together. Restore the motion constants with the timing family. Run the audit, check the regenerated outputs, and exercise the [design values checklist](../../../docs/testing/manual-testing.md#design-values). Keep the last proven stylesheet or package archive for comparison.

## Figma comparison

Supply `--figma <snapshot.json>` on the diff command to compare an offline variable snapshot using explicit variable, collection and mode IDs. The report lists unmatched records, aliases and units separately. The editable MyStudio sample covered 18 token paths. Historical revision parity requires a versioned snapshot with values, bindings and mode provenance.
