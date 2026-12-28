# Theme reference

Use these mappings when implementing a theme or comparing computed CSS with Figma. The [design guide](../../DESIGN.md) explains when to use each role. The [styling guide](../../public-packages/ui/docs/styling.md) covers setup and inheritance.

## Stylesheet architecture and mandatory styling policy

### Styling policy

Use shared components and Tailwind utilities for layout, type, colors, spacing, radii, states and motion. Prefer existing variants and token-based values. Avoid copying utilities into new classes or introducing a screen-specific palette. Use the existing motion library only when the interaction requires orchestration beyond CSS.

Reserve custom CSS for resets, tokens, fonts, third-party overrides and behavior utilities cannot express. Document the reason alongside a new exception. Keep existing component styles with their owner and simplify them when practical.

### Entry points

Load [`@mystudio/ui/foundation.css`](../../public-packages/ui/src/styles/foundation.css) once. It includes Tailwind, tokens, surface rules and source discovery for UI. A host can opt into `@mystudio/ui/browser-base.css` and `@mystudio/ui/document.css`. The [`cn` helper](../../public-packages/ui/src/styles/cn.ts) merges classes without adding styles.

MyStudio’s [global stylesheet](../../apps/devstudio/src/styles/globals.css) scans app and feature package sources and imports `@mystudio/ui/portfolio/styles.css`. Keep the portfolio palette in its optional UI stylesheet so hosts can load the foundation independently.

### Where to edit

| Change | File |
| --- | --- |
| New brand or mode token | [Color primitives](../../public-packages/ui/src/styles/tokens/color/primitives.css) and [modes](../../public-packages/ui/src/styles/tokens/color/modes.css) |
| Shared interface theme | [Theme choices](../../public-packages/ui/src/theme/variables/options.ts), [presets](../../public-packages/ui/src/theme/variables/presets.ts) and [interface palettes](../../public-packages/ui/src/styles/tokens/color/interface.css) |
| Appearance | [Shadows](../../public-packages/ui/src/styles/tokens/appearance/shadow.css), [radius](../../public-packages/ui/src/styles/tokens/appearance/radius.css), [borders](../../public-packages/ui/src/styles/tokens/appearance/border.css), [surfaces](../../public-packages/ui/src/styles/tokens/appearance/surface.css), [fonts](../../public-packages/ui/src/styles/tokens/appearance/font.css) and [timing](../../public-packages/ui/src/styles/tokens/appearance/timing.css) |
| Sizing | [Spacing](../../public-packages/ui/src/styles/tokens/sizing/spacing.css), [utilities](../../public-packages/ui/src/styles/tokens/sizing/spacing-utilities.css) and [containers](../../public-packages/ui/src/styles/tokens/sizing/containers.css) |
| Opt-in effects | [Intensity](../../public-packages/ui/src/styles/tokens/effects/intensity.css), [presets](../../public-packages/ui/src/styles/tokens/effects/presets.css) and [recipes](../../public-packages/ui/src/styles/tokens/effects/index.css) |
| Shadcn semantic token | `public-packages/ui/src/styles/tokens/color/palettes.css` |
| Document defaults | `public-packages/ui/src/styles/foundation/document.css` |
| Section layout | [Section](../../public-packages/ui/src/section/section/Section.tsx) |
| Site header or nav | [Header](../../public-packages/ui/src/layout/header/Header.tsx) and [navigation](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#navigation) |

Use [platform primitives](../../public-packages/ui/src/styles/tokens/color/platform.css) for Platform-specific values. For published sites, check the [PageForge palette and section rules](../../packages/pageforge/docs/portfolio-presentation.md).

## Colors

### Theme and token foundations

#### Surface shadows

Use `shadow-sm` as the minimum resting shadow for cards, dialogs, menu surfaces, navigation buttons, palette tiles and other interactive controls. Ghost and link buttons and links inside navigation dropdowns have no resting shadow. A thin inset line separates stacked destinations. Preserve larger elevations and focus rings. The shared [surface styles](../../public-packages/ui/src/styles/foundation/surfaces.css) follow the active shadow strength, including the user’s None setting.

#### Color pickers

Use [ColorPicker](../../public-packages/ui/src/theme/pickers/color-picker/ColorPicker.tsx) from `@mystudio/ui/color-picker` for the brand or companion swatches shown in Appearance. Default clears the override. Brand swatches follow the preview mode. Use [PalettePicker](../../public-packages/ui/src/theme/pickers/palette-picker/PalettePicker.tsx) from `@mystudio/ui/palette-picker` for preview tiles with a type sample and accent dot. The theme variant also previews the preset’s corners and shadow. Use the chip or swatch variant for compact choices.

#### Theming pipeline

Use `ThemeScopeProvider` from `@mystudio/ui/theme-scope` to preview a [theme preset](../../public-packages/ui/src/theme/variables/presets.ts). For example, `<ThemeScopeProvider theme="paper" mode="light">` applies the Paper design to one subtree. Use a brand override to change the accent while keeping the layout. Check overlays rendered outside the scope separately.

UI includes its own [appearance choices](../../public-packages/ui/src/theme/variables/options.ts) and [preference normalization](../../public-packages/ui/src/theme/variables/preferences.ts). The host supplies persistence through `ThemeContext` from `@mystudio/ui/theme/context`. [Theme application](../../public-packages/ui/src/theme/apply/page/index.ts) restores preferences before paint and writes them to the page. Each app creates a store with `createThemeStore` and passes it to the [theme provider](../../public-packages/ui/src/theme/providers/theme-provider/ThemeProvider.tsx) from `@mystudio/ui/theme/providers`.

The bootstrap records document theme and accent before applying saved overrides. Hydration validates saved choices before they reach the document. Reset restores the latest route defaults, including a route's portfolio theme after a saved override is cleared. Studio seeds account preferences at boot and mount. Explicit account values override corresponding guest choices, while disconnection restores the guest choices.

For a persisted choice, [synchronize the packaged model](../reference/shared-packages.md#synchronize-persisted-choices). Use `appearanceOptions[key]` for the allowed list and `AppearanceValue<typeof key>` for its type. The list includes intensity and [46 effect overrides](#effects-and-motion-variables).

| Setting | Attribute | Accepted values | Runtime target |
| --- | --- | --- | --- |
| `theme` | `data-theme` | [`appearanceOptions.theme`](../../public-packages/ui/src/theme/variables/options.ts) | The attribute selects the [Platform or Studio palette](../../public-packages/ui/src/styles/tokens/color/themes.css) or a [named interface palette](../../public-packages/ui/src/styles/tokens/color/interface.css). ThemeScopeProvider and the personal editor apply the pack's other settings. |
| `mode` | `data-mode` | `light`, `dark` | The mode store resolves the `system` preference before paint. |
| `accent` | `data-accent` | `cyan`, `violet`, `emerald` | Platform accent selection for older settings. |
| `brand` | `data-brand` | `white`, `sand`, `gray`, `slate`, `red`, `orange`, `yellow`, `moss`, `green`, `emerald`, `aqua`, `cyan`, `blue`, `indigo`, `violet`, `magenta`, `pink`, `burgundy`, `graphite`, `copper`, `aurora` | An optional brand sets primary and focus colors on named themes. Published pages use `data-accent`. |
| `companion` | `data-companion` | `white`, `sand`, `gray`, `slate`, `red`, `orange`, `yellow`, `moss`, `green`, `emerald`, `aqua`, `cyan`, `blue`, `indigo`, `violet`, `magenta`, `pink` | `--companion-accent` |
| `portfolio-theme` | `data-portfolio-theme` | `studio`, `paper`, `graphite`, `bloom`, `gloom`, `ink`, `dune`, `harbor` | `--portfolio-*` in [portfolio themes](../../packages/types/src/portfolio/themes.ts) |
| `gradient` | `data-gradient` | `none`, `subtle`, `vivid` | `--gradient` |
| `font` | `data-font` | `sans`, `serif`, `mono`, `noto-sans-thai`, `sarabun` | `--font-family` and the Studio font override |
| `weight` | `data-weight` | `light`, `normal`, `medium`, `semibold`, `bold` | `--font-weight` |
| `tracking` | `data-tracking` | `normal`, `tight`, `wide` | `--tracking` |
| `font-size` | `data-font-size` | `xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `5xl`, `6xl` | Document root `font-size` |
| `line-height` | `data-line-height` | `none`, `tight`, `snug`, `normal`, `relaxed`, `loose` | Document root `line-height` |
| `scale` | `data-scale` | `small`, `base`, `large`, `90`, `95`, `100`, `105`, `110`, `120` | `--scale-factor`, which sets `--text-scale` |
| `spacing` | `data-spacing` | `compact`, `comfortable`, `spacious` | `--spacing-xs` through `--spacing-3xl` |
| `radius` | `data-radius` | `none`, `square`, `small`, `base`, `moderate`, `rounded`, `pill`, `circle` | `--radius-scale` and radius tokens |
| `container` | `data-container-size` | `small`, `medium`, `large` | `--container-*` |
| `border` | `data-border` | `none`, `thin`, `base`, `thick`, `moderate` | `--border-width` |
| `shadow` | `data-shadow` | `none`, `soft`, `medium`, `strong` | `--shadow-level` and [elevation](#elevation--depth) |
| `blur` | `data-blur` | `none`, `soft`, `medium`, `strong`, `extra`, `huge`, `gigantic` | `--blur-level` |
| `opacity` | `data-opacity` | `none`, `soft`, `medium`, `strong` | `--opacity-level` |
| `animation` | `data-animation` | `none`, `smooth`, `bouncy` after normalization. Older preferences also accept `base` and `elastic`. | `--anim-speed`, `--anim-ease`, `--motion-decor` |
| `transition` | `data-transition` | `none`, `base`, `smooth`, `bouncy` after normalization. Older preferences also accept `elastic`. | `--transition-duration`, `--transition-ease`, `--motion-scale` |
| `ease` | `data-ease` | `standard`, `emphasized` | `--ease-in-out` |
| `perspective` | `data-perspective` | `flat`, `normal`, `dramatic` | `--perspective` |
| `effect-intensity` | `data-effect-intensity` | `none`, `subtle`, `balanced`, `expressive` | [Effect presets](#effects-and-motion-variables). Balanced is the default. |

Use the theme, mode and brand props on [ThemeScopeProvider](../../public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.tsx). A nested named theme supplies its defaults and retains explicit parent appearance choices key by key. For example, an outer `appearance={{ radius: "pill" }}` also applies inside a nested Studio theme until that scope sets its own radius. Removing the local radius restores the inherited pill. An `isolated` scope starts with its own defaults and respects ancestor motion opt-outs. Spread the return value of `useThemeScope()` onto a detached portal surface to carry the resolved attributes and fallback variables.

Use `--blur-level` and `--opacity-level` for new components. The [appearance rules](../../public-packages/ui/src/styles/tokens/appearance/surface.css) define the blur steps (0, 4, 12, 16, 24, 40 and 64px) and the unitless opacity steps (0, 0.25, 0.5 and 0.75). Preserve the distinct legacy `--blur` and `--opacity` values for existing consumers.

[Preference normalization](../../public-packages/ui/src/theme/variables/preferences.ts) keeps older settings usable. Animation maps `base` to `smooth`. Animation and transition map `elastic` to `bouncy`. Border maps `moderate` to `base`. Radius maps `none`, `moderate` and `circle` to `square`, `base` and `pill` respectively. Shadow maps `subtle` to `soft` and `deep` to `strong`. Spacing maps `cozy`, `extra`, `relaxed` and `wide` to `spacious`.

The serif choice (`data-font="serif"`) is Georgia: `--font-serif: Georgia, "Times New Roman", serif` in `tokens/appearance/font.css`. Figma's `font-family` Serif mode shows Source Serif 4 as a stand-in because Georgia is not installed in Figma.

The [RGB defaults](../../public-packages/ui/src/styles/foundation/platform-rgb.css) supply channels for the [PageForge adapter](../../public-packages/ui/src/layout/portfolio/pages/portfolio.css). On Platform and portfolio roots with a resolved mode, the adapter maps them to semantic roles only when both `data-brand` and `data-theme` are absent. The [Tailwind mapping](../../public-packages/ui/src/styles/tokens/color/tailwind.css) exposes these roles as utilities.

#### Shared interface themes in Figma

In [Foundations](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-3723), select **Theme → More**, then choose **Winter** or **Royal Indigo** under **Theme / More**. Set **Mode** independently. Leave **Brand** at **Default** to inspect the theme’s primary, its foreground and the focus ring. A brand override must leave the theme’s surfaces intact.

Use `winter` and `royal-indigo` with [ThemeScopeProvider](../../public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.tsx) or the [shared appearance options](../../public-packages/ui/src/theme/variables/options.ts). Both use Platform’s non-color defaults. Keep the Indigo brand, legacy accent and portfolio themes independent. In the personal appearance dialog, the single reset beside Search restores Page default and follows the device’s color mode.

[extended palettes](../../public-packages/ui/src/styles/tokens/color/interface-roles.css) as supplied. Keep Footer on the page palette. Royal Indigo Light footer text on the dedicated dark footer surface measures only 1.08:1.

Use the [status colors](../../public-packages/ui/src/styles/tokens/color/tailwind.css) on StatusIndicator dots and on the info and success treatments in Tag (including `presentation="chip"`), Banner and Toast. Other themes fall back to their existing semantic colors. On tinted light tiles, the icon stroke mixes in foreground for contrast. Keep the text label visible. Interactive Tag and Chip actions and Carousel indicators need at least a 24 × 24 px target and a separate visible focus outline for each action.

| Figma theme  | Mode  | Background | Primary   | Primary foreground | Focus ring |
| ------------ | ----- | ---------- | --------- | ------------------ | ---------- |
| Winter       | Light | `#FBF9F4`  | `#103D34` | `#FFFFFF`          | `#103D34`  |
| Winter       | Dark  | `#092F29`  | `#E4C89A` | `#092F29`          | `#E4C89A`  |
| Royal Indigo | Light | `#FAF8F5`  | `#6336DD` | `#FFFFFF`          | `#6B47D1`  |
| Royal Indigo | Dark  | `#151023`  | `#B09AF7` | `#151023`          | `#BBA3FD`  |

Keep separate roles when their values happen to match. For example, Royal Indigo has distinct colors for the card and popover, muted and secondary surfaces, and primary and focus ring. Compare each foreground with its own surface.

| Binding | Use after the Figma cleanup |
| --- | --- |
| Accent and gradient end color | Bind to `Mode → controls/accent`. Preserve the CSS name `--accent`. |
| Small gaps and padding | Use `Spacing → spacing/sm` and `--spacing-sm`. At a 16px root, Compact is 8px, Comfortable is 12px and Spacious is 16px. |
| Extra-large corners | Use `Radius → radius/xl` and `--radius-xl`. Keep corner shape independent of spacing density. |
| Picker swatches | Keep the white, yellow, green and blue picker aliases linked to shared primitives. |
| Motion | Use `Motion / Timing scale` for fast, medium and slow durations and the two interaction curves. Compare curve control points before reusing a CSS easing. |

Retired Figma IDs do not authorize removing CSS properties. Keep archive-only swatches and private alias helpers out of the public picker. Check the resolved public role when a dependency is hidden.

#### Variable migration

Use the [Theme variables](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3861-21968) guide to locate roles. Verify the actual collection, ID, alias, WEB name and resolved value on a consumer. Keep surface, foreground, focus, density and radius roles independent even when values coincide. Preserve public CSS names and fallbacks.

Follow the [migration workflow](../../.agents/skills/design-review/workflows/variable-migration.md). Prove the mapping on a representative owner and customized consumer across affected themes and modes before expanding. Retirement requires explicit scope, verified migration and zero remaining dependencies, including archived, prototype and external use. Keep compatibility when coverage is incomplete.

#### Reference palette

Use the active brand for emphasis. For validation messages, `text-destructive-text` mixes 65% danger and 35% foreground. Reserve the raw danger role for accents such as invalid borders and tints.

Values are in the [design guide](../../DESIGN.md) YAML header, filled from the CSS by `pnpm generate:design-md`. A `portfolio` suffix means the default portfolio look, `data-portfolio-theme="studio"`.

| Token                              | Use                                          |
| ---------------------------------- | -------------------------------------------- |
| `{colors.background}`              | Page background                              |
| `{colors.foreground}`              | Primary text and primary buttons             |
| `{colors.card}`                    | Cards                                        |
| `{colors.muted-foreground}`        | Secondary text                               |
| `{colors.primary}`                 | Default button, badge, selection             |
| `{colors.primary-foreground}`      | Text on primary                              |
| `{colors.secondary}`               | Secondary button                             |
| `{colors.destructive}`             | Invalid borders and tints                    |
| `{colors.destructive-text}`        | Validation text                              |
| `{colors.border}`                  | Soft borders on cards, fields, and menus     |
| `{colors.ring}`                    | Focus ring                                   |
| `{colors.primary-portfolio}`       | Published-page accent on the dark canvas     |
| `{colors.primary-portfolio-light}` | Same accent when the published page is light |
| `{colors.background-portfolio}`    | Published page background                    |
| `{colors.card-portfolio}`          | Published cards and header surface           |
| `{colors.foreground-portfolio}`    | Published body text                          |

Sixteen brand ramps exist (sand, gray, slate, red, orange, yellow, moss, green, emerald, aqua, cyan, blue, indigo, violet, magenta, pink). Each ramp runs from step 100 (darkest) to 1200 (lightest), with 15%, 30%, and 50% mixes of step 600. Without an interface theme, switching `data-brand` retints the entire palette. It does not change radii, type, or spacing.

Each interface theme supplies Light and Dark colors. Published pages pair `data-mode` with `data-portfolio-theme` independently of the interface theme.

#### Platform palette

Platform pages use this palette, in Dark by default. The source is `public-packages/ui/src/styles/tokens`.

| Role                     | Dark      | Light     |
| ------------------------ | --------- | --------- |
| Background               | `#0b111b` | `#f6f8fb` |
| Text                     | `#edf3fa` | `#192a3d` |
| Card                     | `#0d1420` | `#ffffff` |
| Popover                  | `#121b29` | `#ffffff` |
| Primary                  | `#76e0eb` | `#0d6e84` |
| Text on primary          | `#0a212c` | `#f6f8fb` |
| Secondary and muted fill | `#121b29` | `#ecf2f8` |
| Muted text               | `#9aaabd` | `#536981` |
| Accent fill              | `#192a35` | `#ecf2f8` |
| Destructive              | `#ff9499` | `#a82438` |
| Focus ring               | `#7be5ef` | `#0d6e84` |
| Border                   | `#202d3b` | `#cfdce7` |

#### Roles that differ from the ramp default

These come from the Figma Palette Pilot reconciliation. The source is `public-packages/ui/src/styles/tokens/color/palettes.css`.

| Palette       | Roles                            | Value                          |
| ------------- | -------------------------------- | ------------------------------ |
| Emerald Light | primary, focus ring / muted text | step 400 `#0c6551` / `#0b765c` |
| Violet Light  | primary, focus ring, muted text  | step 400 `#7d04e4`             |
| Slate Light   | primary, focus ring, muted text  | step 400 `#52586f`             |
| White Light   | muted text, focus ring           | gray 400 `#595959`             |
| White Dark    | accent foreground                | gray 200 `#151515`             |

The 12 light palettes without a Figma mode (Aqua, Blue, Cyan, Gray, Green, Indigo, Magenta, Moss, Orange, Pink, Red, Yellow) use step 400 for primary, focus ring and muted text. Studio Light uses cyan 400 for muted text and focus ring. These values are in code only. `--info` fills take `--info-foreground`, which is black.

Filled danger buttons read `--button-danger-fill` and `--button-danger-text`. White and the other standard Light brand palettes use `#a82438` under white text, because white on red-600 is below 4.5:1.

| White palette role                     | Light     | Dark      |
| -------------------------------------- | --------- | --------- |
| `--destructive-text` (validation text) | `#a94139` | `#f15d5e` |
| `--destructive` (raw danger color)     | `#ff5f53` | `#e90507` |
| `--button-danger-fill`                 | `#a82438` | `#ff9499` |
| `--button-danger-text`                 | `#ffffff` | `#0b111b` |

The Figma White brand variables match the validation text and filled danger button colors above. **Known gap.** The destructive `Typography` variant and some legacy text styles still read the raw `--destructive` token, so they can render `#ff5f53` in White Light.

Gradients have two shared recipes in `tokens/appearance/surface.css`, set with `data-gradient` and matched by the Figma paint styles of the same name: **Subtle** runs 180° from primary to secondary, and **Vivid** runs 120° through accent, primary and secondary. Appearance thumbnails preview these recipes.

The [December comparison](december-2026-handoff.md#figma-and-chromium-results) covered nine palettes. Check [open gaps](december-2026-handoff.md#open-gaps) and the live Figma modes before treating another palette as approved.

#### Platform backdrop

MyStudio platform pages start with the Platform palette in dark mode. Saved viewer preferences take precedence. Published websites and app pages keep their existing appearance defaults.

Platform controls use a distinct focus ring and popover surface in Dark. Input borders use the Platform palette with more contrast than the decorative borders. Success and warning retain their green and orange fills across brands. Use the paired foreground on filled controls and the status text tokens on plain or tinted surfaces.

Use `gradient="platform"` on `Background` for the radial glow and add `effect="milky-way"` when a surface needs the static dot field and orbit artwork. See the [Background implementation](../../public-packages/ui/src/layout/background/Background.tsx).

For page lights use `Background` with `fill="transparent"` and `radius="none"`. Use `effect="halo"` for a soft glow, `fold` for two angled planes, `orbit` for three stationary rings or `orbit-beam` for rings crossed by a beam. Size the layer in the host. The beam aligns to the end of the page and follows the reading direction.

## Typography

Component and body type is Geist, loaded by the app root layout as `--font-geist-sans`. Eyebrows and code use `font-mono` (`--font-mono`). Storybook points it at Geist Mono; the Studio app uses the default monospace stack and loads Geist Mono as `--font-geist-mono` for monospace accents. Inter is not loaded.

See the [typography roles](../../DESIGN.md#typography) and the YAML header in the design guide for baseline metrics.

The type scale is multiplied by `--text-scale` (default 1): 12, 14, 15, 16, 18, 19, 20, 24, and 30px. The 11px eyebrow and 36px display sizes are fixed and are not multiplied. Section body copy uses `text-body` (`--text-body`, 15px); item titles use `text-item` (`--text-item`, 19px). Both follow the existing Small/Base/Large scale.

`SectionHeading` separates semantic `level` (1/2/3) from visual `size`. Use `sm` (18–24px) for compact headings, `md` (27–42px, the default) for sections and `lg` (32–52px) for prominent titles. Use [`<SectionHeading sticky />`](http://localhost:6006/?path=/story/ui-typography-section-heading--sticky) to pin the heading and actions beside longer content from 48rem up. In [SectionWithHeading](http://localhost:6006/?path=/story/ui-section-section-with-heading--sticky), pass `headingProps={{ title, sticky: true }}` to keep the heading above the scrolling content. Set `--section-sticky-top` to override the page banner offset. Published portfolio hero titles have their own `clamp(54px, 7vw, 110px)`, weight 600, and tracking `-0.07em` (other portfolio types use smaller clamps; see [PortfolioLayout](../../packages/pageforge/src/editor/portfolio/PortfolioLayout.tsx)).

Use `layout="responsive"` to scale the title to its column. With `layout="split"`, the description sits beside the title when space allows. The optional `accent` line fades from the text colour into the primary colour, as it does on `PageHeading`. Add a `stat` at any size. Place `actions` below the heading by default, beside it when space allows with `actionLayout="inline"`, or in a full-width column with `actionLayout="compact"`.

[PageHeading](http://localhost:6006/?path=/story/ui-typography-page-heading--default) uses the homepage style with a small mono eyebrow, responsive title at weight 550 and an optional gradient second line. Use `heading.accent` for static copy or `phrases` for a typed line with pause and resume controls. The first phrase stays visible with reduced motion. Use `SectionHeading` for smaller titles, including `level={1}` on app pages.

Marketing pages use `Section layout="landing"` (1200px by default, set `--landing-width` to change it; 5rem bottom padding, replaceable through `className`), `SectionHeading size="lg"` and `Button size="landing"` (48px minimum height). These have no Figma masters yet.

The shared Figma masters are [SectionHeading](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=117-332) and [Button](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=118-1103). Figma button labels use Geist with linked `Code/Button/Medium` or `Code/Button/SemiBold` styles and `font/sans` + `text/sm` bindings. Portfolio display font overrides remain separate.

## Layout

### Spacing

Comfortable is the default. The appearance controls offer Compact, Comfortable, and Spacious. These presets adjust semantic padding and gaps. The 4px Tailwind unit stays fixed so controls and icons keep their intended dimensions.

| Token           | Compact | Comfortable | Spacious |
| --------------- | ------- | ----------- | -------- |
| `{spacing.xs}`  | 2px     | 4px         | 6px      |
| `{spacing.s}`   | 4px     | 8px         | 10px     |
| `{spacing.sm}`  | 8px     | 12px        | 16px     |
| `{spacing.md}`  | 12px    | 16px        | 20px     |
| `{spacing.lg}`  | 16px    | 24px        | 28px     |
| `{spacing.xl}`  | 24px    | 32px        | 40px     |
| `{spacing.2xl}` | 32px    | 48px        | 56px     |
| `{spacing.3xl}` | 48px    | 64px        | 72px     |

The Figma binding `spacing/section-gutter-compact` maps to `--spacing-section-gutter-compact` at 1rem, 1.25rem and 1.5rem (16/20/24px at the default root size). Keep `spacing/lg` on the [Compact Section](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2540-1414).

Saved Relaxed, Cozy, Wide, and Extra preferences resolve to Spacious.

Fixed 40px spacing uses Tailwind's existing ten-unit step (`spacing/10` in Figma, `--spacing-10 = 10 × --spacing` in code). It remains 40px across density modes. Use `spacing/xl` for density-aware 24/32/40px spacing; do not bind a fixed Comfortable 40px padding to its 32px default. Invariant pill rounding uses the existing `--radius-full: 9999px`, mapped to `radius/full` in every Figma radius mode.

Published portfolios ([PortfolioLayout](../../packages/pageforge/src/editor/portfolio/PortfolioLayout.tsx)) are at most 1440px wide with 56px side padding (28px below 900px, 20px below 600px). Standard published `.folio-section` blocks use 56px vertical padding (38px below 600px). See [Published page chrome](component-recipes.md#published-page-chrome) for heading and layout variants.

Disclosure indicators stay 44px and carousel controls 48px at every density.

#### Spacing conversions

Match the comfortable value at a 16px root before converting fixed utilities to density-aware spacing. For example, use `px-sm py-xs mt-md` for responsive 12px, 4px and 16px spacing. Keep intentional offsets, zero, auto and fixed geometry. A named utility must exist in the [utility sheet](../../public-packages/ui/src/styles/tokens/sizing/spacing-utilities.css).

| Prefix           | Available suffixes                              |
| ---------------- | ----------------------------------------------- |
| `gap`, `p`       | `xs`, `s`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl` |
| `px`, `py`       | `xs`, `s`, `sm`, `md`, `lg`, `xl`               |
| `pt`, `mt`, `mb` | `xs`, `s`, `sm`, `md`, `lg`                     |
| `pb`, `mx`, `my` | `xs`, `sm`, `md`, `lg`                          |
| `m`              | `xs`, `sm`, `md`, `lg`, `xl`                    |

For other combinations use `gap-x-(--spacing-lg)`, `gap-y-(--spacing-sm)`, `pb-(--spacing-s)` or `ml-(--spacing-md)`. Check the [class merger](../../public-packages/ui/src/styles/cn.ts) with `gap-0`, `p-0` and axis overrides at every density.

## Elevation & Depth

Surfaces are mostly flat. `lg` is the usual maximum; only floating navigation and the lightbox use `xl`.

| Token | Offset Y | Blur | Light | Dark | Use |
| --- | --- | --- | --- | --- | --- |
| `xs` | 0.5px | 1px | 6% | 25% | Small chrome |
| `sm` | 1px | 3px | 7.5% | 31.25% | Tags, chips, logo tiles, table frames |
| `md` | 2px | 4px | 8% | 33.3% | Cards, folder tabs, carousel items, avatar, alert, select, inline toast |
| `lg` | 5px | 10px | 12% | 50% | Dialogs, elevated and glass cards, media, menus, tooltips, pickers, floating toast |
| `xl` | 8px | 16px | 16% | 66.7% | Floating navigation panels, lightbox |
| `2xl` | 16px | 32px | 20% | 83.3% | Not used |

The percentages are Soft opacity. Values live in the [shadow recipes](../../public-packages/ui/src/styles/tokens/appearance/shadow.css).

| Setting | Values | Sets |
| --- | --- | --- |
| `data-shadow` | none, soft (default), medium, strong | `--shadow-level` (0, 1, 2, 3), which multiplies opacity |
| `--elevation-color` | Light: black. Dark: 32% brand, 68% black | Shadow tint |

Put one shadow on the outer surface and keep nested frames flat.

### Surfaces and states

| Element | Treatment |
| --- | --- |
| Default card | `shadow-md`, 1px inside border at 75% |
| Glass card | `shadow-lg`, 24px backdrop blur |
| Published card | `0 6px 26px rgb(0 0 0 / 0.05)` |
| Site header | Floating glass: 65% card fill, `backdrop-blur-2xl`, hairline, soft shadow |
| Dialog | Card fill, 145° primary-to-card gradient, hairline, `{rounded.2xl}`, `p-lg`, `shadow-lg` |
| Field | Single-line and multiline Input use card fill, `shadow-md` and `{rounded.2xl}`. |
| Focus | Buttons use a 2px outline. Fields use `ring-2 ring-ring` and `border-ring`. Both use the `ring` color. |
| Published focus | 2px `{colors.primary-portfolio}` outline, 4px offset |
| Disabled | Muted fill and text. Published pages fade to 48% |

### Which components need a shadow

Give the visible surface one elevation treatment. Leave ordinary layout wrappers, inline content, artwork and nested media flat. Check the [shared surface rules](../../public-packages/ui/src/styles/foundation/surfaces.css) and the component together. The foundation enforces a resting minimum of `sm` on eligible controls, even for some `shadow-xs` and `shadow-none` classes. Verify the computed shadow in the host and respect the user’s None setting.

| Surface | Resting elevation and exceptions |
| --- | --- |
| Fields and pickers | Input and its multiline variant use `md`. Select triggers, OTP digits and date dropdowns have the shared control minimum. Unstyled fields inside ChatInput leave elevation to the frame. |
| Search and filters | Check the field, filter frame and chips separately. Keep focus rings visible. |
| Agent and assistant | AgentAvatar uses `md` while thinking or writing and `sm` otherwise. AgentCompanion’s notice owns `md`. Check the small AssistantFeedbackItem control in context. |
| Editor | LookPicker uses `md`, PreviewFrame `lg` and AppearanceCustomizer `sm`. SortableList raises the dragged row from its `sm` panel to `lg` until drop or cancellation. Check slider and switch thumbs and resize handles separately. |
| Calendar | [DatePicker](../../public-packages/ui/src/forms/calendar/DatePicker.tsx) uses `lg` and the [schedule](../../public-packages/ui/src/planning/event-calendar/EventCalendar.tsx) uses `md`. The reviewed Figma treatment used `sm`. |
| Cards and collections | Standalone cards use `md`. Elevated, glass, lifted and direct Masonry cards use `lg`. Check keyboard focus, fine-pointer hover and clipping. FolderStack uses `md` on tabs, `lg` on its active sheet and `sm` on reset. |
| Media | Standalone Media, VideoPlayer and a valid IFramePreview use `lg`. CodeBlock and the LocationMap viewport use `sm`. Lightbox uses a borderless `xl` panel. |
| Navigation and menus | [Floating navigation](../../public-packages/ui/src/navigation/menu-styles.ts) and its context menus use `xl`. Other floating menus, popovers, tooltips, hover cards and standalone Command use `lg`. Keep menu rows borderless and avoid a second command surface inside dialogs. |
| Overlays | Dialogs use `lg`. Sheet and Drawer use [directional panel shadows](../../public-packages/ui/src/overlays/panel.css) with a 50% black backdrop. Select lists and default or enhanced Paper use `md`. Glass Paper uses `lg` and backdrop blur. |
| Feedback | Floating and compact Toast use `lg`. Inline Toast, Alert and Avatar use `md`. Tags, chips and the ViewState icon tile in `stack` use `sm`. |

Preserve Button variants, the floating Header’s composite effects and Paper’s highlight. Check one axis at a time. `shadow-md` follows shadow strength, while `data-elevation="ambient"` follows effect intensity.

### Scrollbars

Every scrolling area gets a thin, trackless scrollbar tinted from `--foreground` ([base styles](../../public-packages/ui/src/styles/tokens/base.css)). Hide one with `[scrollbar-width:none]`.

## Shapes

Figma `radius/lg` and `radius/xl` map to `var(--radius-lg)` and `var(--radius-xl)`. In Base mode they are 8px and 12px, the same as `rounded-lg` and `rounded-xl`, and `data-radius` scales both. Published portfolios set them to the owner's portfolio radius. The following utility scale is multiplied by `--radius-scale` (default 1). Controls stay small. Cards are the roundest component surface.

| Token | Value | Use |
| --- | --- | --- |
| `{rounded.xs}` | 2px | Smallest chrome |
| `{rounded.sm}` | 4px | Tight chrome |
| `{rounded.md}` | 6px | Compact `sm`/`xs` and `icon-sm`/`icon-xs` |
| `{rounded.lg}` | 8px | Buttons in `md`, `lg`, `xl`, `icon-md`, `icon-lg` and `icon-xl` sizes. Studio buttons use this token too. |
| `{rounded.xl}` | 12px | Cards |
| `{rounded.2xl}` | 16px | Dialogs, portfolio fields, large shells |
| `{rounded.full}` | 9999px | Badges, dialog close, theme toggle, status dot |

Published chrome includes fixed 10px navigation and language triggers. Studio buttons use `rounded-lg`, which follows the active radius token, including portfolio theme overrides.

## Motion

Use `{motion.state-change}` for local feedback and `{motion.surface-enter}` for panels. These values describe the baseline. Respect the active scope and reduced motion before applying them.

| Motion | Timing | Detail |
| --- | --- | --- |
| Card hover | 150ms card transition | Static cards have no interaction-driven lift. `interaction="lift"` adds a theme-controlled lift, stronger hover border and `shadow-lg`. |
| Card hover glow | 150ms | Primary at 20%, 16px blur. Off with reduced motion or None shadows |
| Dialog open | 200ms | Fade and scale from 95% |
| Tabs indicator | 150ms | `--transition-fast` |
| Button lift and sweep | 200–400ms | `--transition-base`, `--transition-smooth` |
| Media crop | 200ms ease-out | Scale to 1.06 |
| Card entrance | 300–400ms | 8px reveal |
| Card float and pulse | 2s loop | −12px, or 0.55 opacity |
| Animated background | 3s | `--primary` at 18% and 10% |

Ambient artwork reads `--motion-decor` and functional motion reads `--motion-scale`. Reduced motion sets both to zero.

| Token                 | Value                          |
| --------------------- | ------------------------------ |
| `--transition-fast`   | 150ms                          |
| `--transition-base`   | 200ms                          |
| `--transition-medium` | 300ms                          |
| `--transition-smooth` | 400ms                          |
| `--transition-slow`   | 500ms                          |
| `--ease-in-out`       | `cubic-bezier(0.4, 0, 0.2, 1)` |

| Attribute | Values | Sets |
| --- | --- | --- |
| `data-transition` | none, base, smooth, bouncy | `--transition-duration`, `--transition-ease`, `--motion-scale` |
| `data-animation` | none, smooth, bouncy (after [normalization](../../public-packages/ui/src/theme/variables/preferences.ts)) | `--anim-speed`, `--anim-ease`, `--motion-decor` |
| `data-ease` | standard, emphasized | `--ease-in-out` |
| `data-perspective` | flat (300px), normal (800px), dramatic (1200px) | `--perspective` |

### Effects and motion variables

Check the [effect presets and recipes](../../public-packages/ui/src/styles/tokens/effects/index.css) and [motion inputs](../../public-packages/ui/src/styles/tokens/motion.css). Compare live values in [Storybook Effects](http://localhost:6006/?path=/story/storybook-effects--default).

Use the existing public types to group settings. Effect duration choices read the shared `motionDurations` constants, and transition presets reference the corresponding CSS timing tokens. Standard easing reads `--easing-standard`. Legacy spellings still normalize when stored settings are read.

```ts
import type { AppearancePatch, EffectPreference } from "@mystudio/ui/theme/appearance";
import { useAppearance } from "@mystudio/ui/theme/providers";

function useQuickGlow() {
  const { setAppearanceVariables } = useAppearance();
  const effects = {
    "effect-glow-blur": "8px",
    "effect-intensity": "subtle",
    "effect-motion-duration": "150ms",
  } satisfies Pick<AppearancePatch, EffectPreference>;

  return {
    apply: () => setAppearanceVariables(effects),
    clearDuration: () => setAppearanceVariables({ "effect-motion-duration": undefined }),
  };
}
```

| To set | Write |
| --- | --- |
| A preset for a scope | `data-effect-intensity`: none, subtle, balanced (default), expressive |
| One value | `data-effect-glow-blur="14px"`; it wins over the preset and is inherited |
| A recipe | An attribute from the table below, on the element |
| Card and Background | `fill`, `surface`, `borderEffect`, `lighting`, `effect`, `composition` and the other [background options](../../public-packages/ui/src/theme/variables/background.ts) |
| Headings | `textEffect="gradient"` on `SectionHeading` and `PageHeading` |
| Scrolling | Use `scrollVariant` for motion. Group `scrollProgress`, `scrollToTop` and `scrollButton` in `foreground` on `Background`, `SectionBackground`, `PageLayout` or `PageFrame`. |
| Between sections | Place [Marquee](http://localhost:6006/?path=/story/ui-effects-marquee--default) from `@mystudio/ui/marquee` between two section frames. Use `plain` for inherited styling, `tinted` for a subtle break or `ribbon` for a brand band. Choose `direction`, `duration` in seconds and `fadeEdges`. Keep the pause control and use children without IDs because the loop repeats them. |
| A saved preference | [Lists](../../public-packages/ui/src/theme/variables/options.ts), editor in `@mystudio/ui/appearance` |

| Recipe attribute | Values |
| --- | --- |
| `data-material` | glass, frosted, translucent, metallic, iridescent, floating |
| `data-border-effect` | gradient, beam, shine, luminous |
| `data-effect-border` | shimmer, on a positioned surface. Set `--motion-border-outset` to its border width to align the shimmer with the outside edge. |
| `data-elevation` | ambient, directional, inset, glow |
| `data-lighting` | ambient, directional, accent, edge |
| `data-fill` | gradient |
| `data-mask` | fade-right, fade-bottom, feathered, clip, diagonal, radial-reveal |
| `data-background-effect` | aurora, mesh, orbs, grid, spotlight, waves, grain, milky-way, platform, login-orbit, eclipse, folded-light, portfolio-halo |
| `data-background-image` | topo, constellation, triangles, circuit, rings, blobs |
| `data-text-effect` | gradient, word-in |
| `data-hover` | lift |
| `data-pointer` | magnetic, tilt |

The tables below list each preset. Swap the leading `data-` for `--` to get the CSS variable. Durations take `ms` or `s`; unitless numbers stay unitless.

#### Glow

| Attribute | None | Subtle | Balanced | Expressive |
| --- | --- | --- | --- | --- |
| `data-effect-glow-color` | `var(--primary)` | `var(--primary)` | `var(--primary)` | `var(--primary)` |
| `data-effect-glow-opacity` | `0%` | `15%` | `40%` | `75%` |
| `data-effect-glow-blur` | `0px` | `8px` | `20px` | `38px` |
| `data-effect-glow-spread` | `0px` | `0px` | `0px` | `2px` |

#### Ambient shadow

| Attribute                            | None  | Subtle | Balanced | Expressive |
| ------------------------------------ | ----- | ------ | -------- | ---------- |
| `data-effect-ambient-shadow-opacity` | `0%`  | `8%`   | `13%`    | `20%`      |
| `data-effect-ambient-shadow-blur`    | `0px` | `18px` | `45px`   | `60px`     |
| `data-effect-ambient-shadow-y`       | `0px` | `6px`  | `20px`   | `28px`     |
| `data-effect-ambient-shadow-spread`  | `0px` | `-3px` | `-8px`   | `-12px`    |

The color is `--foreground` mixed with transparent at the shadow opacity.

#### Materials

| Attribute                          | None  | Subtle | Balanced | Expressive |
| ---------------------------------- | ----- | ------ | -------- | ---------- |
| `data-effect-glass-opacity`        | `0%`  | `20%`  | `30%`    | `45%`      |
| `data-effect-frosted-opacity`      | `0%`  | `45%`  | `68%`    | `82%`      |
| `data-effect-translucent-opacity`  | `0%`  | `25%`  | `40%`    | `55%`      |
| `data-effect-glass-blur`           | `0px` | `4px`  | `12px`   | `24px`     |
| `data-effect-frosted-blur`         | `0px` | `12px` | `16px`   | `40px`     |
| `data-effect-glass-border-opacity` | `0%`  | `20%`  | `40%`    | `60%`      |

#### Gradient, border and pattern

| Attribute                      | None     | Subtle   | Balanced | Expressive |
| ------------------------------ | -------- | -------- | -------- | ---------- |
| `data-effect-gradient-angle`   | `135deg` | `135deg` | `135deg` | `135deg`   |
| `data-effect-gradient-opacity` | `0%`     | `55%`    | `100%`   | `100%`     |
| `data-effect-border-width`     | `0px`    | `1px`    | `2px`    | `3px`      |
| `data-effect-beam-width`       | `0px`    | `2px`    | `3px`    | `3px`      |
| `data-effect-beam-intensity`   | `0%`     | `55%`    | `100%`   | `100%`     |
| `data-effect-shine-opacity`    | `0%`     | `55%`    | `100%`   | `100%`     |
| `data-effect-pattern-size`     | `24px`   | `16px`   | `24px`   | `32px`     |
| `data-effect-pattern-gap`      | `22px`   | `32px`   | `22px`   | `16px`     |
| `data-effect-pattern-opacity`  | `0%`     | `15%`    | `32%`    | `50%`      |
| `data-effect-mask-size`        | `100%`   | `85%`    | `65%`    | `55%`      |
| `data-effect-mask-position`    | `50%`    | `50%`    | `50%`    | `50%`      |
| `data-effect-mask-feather`     | `0%`     | `20%`    | `35%`    | `55%`      |

#### Motion settings

| Attribute | None | Subtle | Balanced | Expressive |
| --- | --- | --- | --- | --- |
| `data-effect-motion-duration` | `0ms` | `150ms` | `300ms` | `500ms` |
| `data-effect-motion-easing` | `linear` | `cubic-bezier(0.4, 0, 0.2, 1)` | `cubic-bezier(0.4, 0, 0.2, 1)` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `data-effect-motion-delay` | `0ms` | `0ms` | `60ms` | `100ms` |
| `data-effect-motion-stagger` | `0ms` | `40ms` | `80ms` | `120ms` |
| `data-effect-motion-translate` | `0px` | `2px` | `6px` | `12px` |
| `data-effect-motion-scale` | `1` | `1.01` | `1.03` | `1.06` |
| `data-effect-motion-rotate` | `0deg` | `1deg` | `3deg` | `6deg` |
| `data-effect-motion-tilt` | `0deg` | `3deg` | `8deg` | `12deg` |
| `data-effect-motion-perspective` | `800px` | `800px` | `800px` | `800px` |
| `data-effect-parallax-speed` | `0` | `0.12` | `0.25` | `0.4` |
| `data-effect-reveal-distance` | `0px` | `12px` | `24px` | `40px` |
| `data-effect-spring-stiffness` | `180` | `220` | `180` | `140` |
| `data-effect-spring-damping` | `22` | `28` | `22` | `14` |
| `data-effect-spring-mass` | `1` | `1` | `1` | `1` |

#### Motion accessibility

| Attribute                           | Full motion | Reduced motion | Touch |
| ----------------------------------- | ----------- | -------------- | ----- |
| `data-effect-allow-motion`          | `1`         | `0`            | `1`   |
| `data-effect-allow-parallax`        | `1`         | `0`            | `1`   |
| `data-effect-allow-pointer-effects` | `1`         | `0`            | `0`   |
| `data-effect-allow-continuous`      | `0`         | `0`            | `0`   |
| `data-effect-duration-multiplier`   | `1`         | `0`            | `1`   |
| `data-effect-distance-multiplier`   | `1`         | `0`            | `1`   |

Reduced motion, `data-transition="none"` or `data-animation="none"` stops motion, including nested opt-ins. Continuous effects need `data-effect-allow-continuous="1"` and a pause control.

#### Shared recipe values

These come from the preset and have no saved setting.

| CSS variable                  | None                        | Subtle | Balanced | Expressive |
| ----------------------------- | --------------------------- | ------ | -------- | ---------- |
| `--effect-glass-color`        | `var(--card)`               | same   | same     | same       |
| `--effect-glass-border-color` | `var(--border)`             | same   | same     | same       |
| `--effect-gradient-start`     | `var(--primary)`            | same   | same     | same       |
| `--effect-gradient-end`       | `var(--accent)`             | same   | same     | same       |
| `--effect-beam-duration`      | 4s                          | 6s     | 4s       | 3s         |
| `--effect-beam-track-opacity` | 0%                          | 10%    | 18%      | 24%        |
| `--effect-beam-rest-angle`    | 220deg                      | 220deg | 220deg   | 220deg     |
| `--effect-shine-color`        | `var(--primary-foreground)` | same   | same     | same       |
| `--effect-shine-angle`        | 105deg                      | 105deg | 105deg   | 105deg     |
| `--effect-shine-strength`     | 0%                          | 36%    | 36%      | 36%        |
| `--effect-shine-duration`     | 1.1s                        | 1.1s   | 1.1s     | 1.1s       |
| `--effect-shine-easing`       | `var(--ease-out-expo)`      | same   | same     | same       |
| `--effect-iridescent-angle`   | 120deg                      | 120deg | 120deg   | 120deg     |
