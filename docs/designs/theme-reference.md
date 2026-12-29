# Theme reference

Use these mappings when implementing a theme or comparing computed CSS with Figma. The [design guide](../../DESIGN.md) explains when to use each role. The [styling guide](../../public-packages/ui/docs/styling.md) covers setup and inheritance.

Run `pnpm generate:design-md` after changing the UI sources. Keep manual guidance outside the marked blocks. The CSS tables preserve aliases so scoped themes can resolve them at runtime.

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

For a persisted choice, [synchronize the packaged model](../reference/shared-packages.md#synchronize-persisted-choices). Use `appearanceOptions[key]` for the allowed list and `AppearanceValue<typeof key>` for its type. The [effect presets](#effects-and-motion-variables) describe the CSS values for each intensity. Saved choices below come from the UI model. The mode store resolves `system` before paint. Brand overrides affect primary and focus colors. Published pages can also select a portfolio theme independently.

<!-- mystudio:theme-reference.md:begin id=options -->

| Setting | Attribute | Saved choices |
| --- | --- | --- |
| `accent` | `data-accent` | `cyan`, `violet`, `emerald` |
| `brand` | `data-brand` | `white`, `sand`, `gray`, `slate`, `red`, `orange`, `yellow`, `moss`, `green`, `emerald`, `aqua`, `cyan`, `blue`, `indigo`, `violet`, `magenta`, `pink`, `burgundy`, `graphite`, `copper`, `aurora` |
| `companion` | `data-companion` | `white`, `sand`, `gray`, `slate`, `red`, `orange`, `yellow`, `moss`, `green`, `emerald`, `aqua`, `cyan`, `blue`, `indigo`, `violet`, `magenta`, `pink` |
| `gradient` | `data-gradient` | `none`, `subtle`, `vivid` |
| `icon-color` | `data-icon-color` | `inherit`, `primary`, `foreground`, `muted` |
| `mode` | `data-mode` | `light`, `dark`, `system` |
| `portfolio-theme` | `data-portfolio-theme` | `studio`, `paper`, `graphite`, `bloom`, `gloom`, `ink`, `dune`, `harbor` |
| `theme` | `data-theme` | `platform`, `studio`, `paper`, `graphite`, `bloom`, `gloom`, `ink`, `dune`, `harbor`, `minimal`, `business`, `ecommerce`, `restaurant`, `saas`, `fitness`, `editorial`, `winter`, `royal-indigo`, `amarena`, `riviera`, `canopy`, `kiln` |
| `font` | `data-font` | `sans`, `serif`, `mono`, `noto-sans-thai`, `sarabun` |
| `tracking` | `data-tracking` | `normal`, `tight`, `wide` |
| `weight` | `data-weight` | `light`, `normal`, `medium`, `semibold`, `bold` |
| `container` | `data-container-size` | `small`, `medium`, `large` |
| `font-size` | `data-font-size` | `xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `5xl`, `6xl` |
| `line-height` | `data-line-height` | `none`, `tight`, `snug`, `normal`, `relaxed`, `loose` |
| `radius` | `data-radius` | `square`, `small`, `base`, `rounded`, `pill` |
| `scale` | `data-scale` | `small`, `base`, `large`, `90`, `95`, `100`, `105`, `110`, `120` |
| `spacing` | `data-spacing` | `compact`, `comfortable`, `spacious` |
| `blur` | `data-blur` | `none`, `soft`, `medium`, `strong`, `extra`, `huge`, `gigantic` |
| `border` | `data-border` | `none`, `thin`, `base`, `thick` |
| `opacity` | `data-opacity` | `none`, `soft`, `medium`, `strong` |
| `shadow` | `data-shadow` | `none`, `soft`, `medium`, `strong` |
| `surface` | `data-surface` | `filled`, `translucent` |
| `animation` | `data-animation` | `none`, `smooth`, `bouncy` |
| `ease` | `data-ease` | `standard`, `emphasized` |
| `perspective` | `data-perspective` | `flat`, `normal`, `dramatic` |
| `transition` | `data-transition` | `none`, `base`, `smooth`, `bouncy` |
| `effect-intensity` | `data-effect-intensity` | `none`, `subtle`, `balanced`, `expressive` |
| `effect-allow-continuous` | `data-effect-allow-continuous` | `0`, `1` |
| `effect-allow-motion` | `data-effect-allow-motion` | `0`, `1` |
| `effect-allow-parallax` | `data-effect-allow-parallax` | `0`, `1` |
| `effect-allow-pointer-effects` | `data-effect-allow-pointer-effects` | `0`, `1` |
| `effect-ambient-shadow-blur` | `data-effect-ambient-shadow-blur` | `0px`, `18px`, `45px`, `60px` |
| `effect-ambient-shadow-opacity` | `data-effect-ambient-shadow-opacity` | `0%`, `8%`, `13%`, `20%` |
| `effect-ambient-shadow-spread` | `data-effect-ambient-shadow-spread` | `-12px`, `-8px`, `-3px`, `0px` |
| `effect-ambient-shadow-y` | `data-effect-ambient-shadow-y` | `0px`, `6px`, `20px`, `28px` |
| `effect-beam-intensity` | `data-effect-beam-intensity` | `0%`, `55%`, `100%` |
| `effect-beam-width` | `data-effect-beam-width` | `0px`, `2px`, `3px` |
| `effect-border-width` | `data-effect-border-width` | `0px`, `1px`, `2px`, `3px` |
| `effect-distance-multiplier` | `data-effect-distance-multiplier` | `0`, `0.5`, `1`, `1.5` |
| `effect-duration-multiplier` | `data-effect-duration-multiplier` | `0`, `0.5`, `1`, `1.5` |
| `effect-frosted-blur` | `data-effect-frosted-blur` | `0px`, `12px`, `16px`, `40px` |
| `effect-frosted-opacity` | `data-effect-frosted-opacity` | `0%`, `45%`, `68%`, `82%` |
| `effect-glass-blur` | `data-effect-glass-blur` | `0px`, `4px`, `12px`, `24px` |
| `effect-glass-border-opacity` | `data-effect-glass-border-opacity` | `0%`, `20%`, `40%`, `60%` |
| `effect-glass-opacity` | `data-effect-glass-opacity` | `0%`, `20%`, `30%`, `45%` |
| `effect-glow-blur` | `data-effect-glow-blur` | `0px`, `8px`, `20px`, `38px` |
| `effect-glow-color` | `data-effect-glow-color` | `currentColor`, `transparent` |
| `effect-glow-opacity` | `data-effect-glow-opacity` | `0%`, `15%`, `40%`, `75%` |
| `effect-glow-spread` | `data-effect-glow-spread` | `0px`, `2px` |
| `effect-gradient-angle` | `data-effect-gradient-angle` | `90deg`, `135deg`, `180deg` |
| `effect-gradient-opacity` | `data-effect-gradient-opacity` | `0%`, `55%`, `100%` |
| `effect-mask-feather` | `data-effect-mask-feather` | `0%`, `20%`, `35%`, `55%` |
| `effect-mask-position` | `data-effect-mask-position` | `0%`, `25%`, `50%`, `75%`, `100%` |
| `effect-mask-size` | `data-effect-mask-size` | `55%`, `65%`, `85%`, `100%` |
| `effect-motion-delay` | `data-effect-motion-delay` | `0ms`, `60ms`, `100ms` |
| `effect-motion-duration` | `data-effect-motion-duration` | `0ms`, `150ms`, `300ms`, `500ms` |
| `effect-motion-easing` | `data-effect-motion-easing` | `linear`, `cubic-bezier(0.4, 0, 0.2, 1)`, `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `effect-motion-perspective` | `data-effect-motion-perspective` | `300px`, `800px`, `1200px` |
| `effect-motion-rotate` | `data-effect-motion-rotate` | `0deg`, `1deg`, `3deg`, `6deg` |
| `effect-motion-scale` | `data-effect-motion-scale` | `1`, `1.01`, `1.03`, `1.06` |
| `effect-motion-stagger` | `data-effect-motion-stagger` | `0ms`, `40ms`, `80ms`, `120ms` |
| `effect-motion-tilt` | `data-effect-motion-tilt` | `0deg`, `3deg`, `8deg`, `12deg` |
| `effect-motion-translate` | `data-effect-motion-translate` | `0px`, `2px`, `6px`, `12px` |
| `effect-parallax-speed` | `data-effect-parallax-speed` | `0`, `0.12`, `0.25`, `0.4` |
| `effect-pattern-gap` | `data-effect-pattern-gap` | `16px`, `22px`, `32px` |
| `effect-pattern-opacity` | `data-effect-pattern-opacity` | `0%`, `15%`, `32%`, `50%` |
| `effect-pattern-size` | `data-effect-pattern-size` | `16px`, `24px`, `32px` |
| `effect-reveal-distance` | `data-effect-reveal-distance` | `0px`, `12px`, `24px`, `40px` |
| `effect-shine-opacity` | `data-effect-shine-opacity` | `0%`, `55%`, `100%` |
| `effect-spring-damping` | `data-effect-spring-damping` | `14`, `22`, `28` |
| `effect-spring-mass` | `data-effect-spring-mass` | `0.5`, `1`, `1.5` |
| `effect-spring-stiffness` | `data-effect-spring-stiffness` | `140`, `180`, `220` |
| `effect-translucent-opacity` | `data-effect-translucent-opacity` | `0%`, `25%`, `40%`, `55%` |

#### Interface theme defaults

These are the settings each preset supplies before local overrides.

| Theme | Settings |
| --- | --- |
| `platform` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=cyan`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=normal`, `opacity=soft`, `perspective=normal`, `radius=base`, `scale=base`, `shadow=soft`, `spacing=comfortable`, `tracking=normal`, `transition=base`, `weight=normal` |
| `studio` | `animation=smooth`, `blur=medium`, `border=thin`, `companion=aqua`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=subtle`, `icon-color=primary`, `line-height=normal`, `opacity=medium`, `perspective=normal`, `radius=rounded`, `scale=base`, `shadow=medium`, `spacing=comfortable`, `tracking=tight`, `transition=smooth`, `weight=normal` |
| `paper` | `animation=smooth`, `blur=none`, `border=thin`, `companion=sand`, `container=small`, `ease=standard`, `effect-intensity=subtle`, `font=serif`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=relaxed`, `opacity=soft`, `perspective=flat`, `radius=small`, `scale=105`, `shadow=none`, `spacing=spacious`, `tracking=normal`, `transition=smooth`, `weight=normal` |
| `graphite` | `animation=smooth`, `blur=none`, `border=base`, `companion=slate`, `container=medium`, `ease=standard`, `effect-intensity=subtle`, `font=mono`, `font-size=base`, `gradient=none`, `icon-color=foreground`, `line-height=snug`, `opacity=soft`, `perspective=flat`, `radius=square`, `scale=95`, `shadow=none`, `spacing=compact`, `tracking=normal`, `transition=base`, `weight=normal`, `surface=filled` |
| `bloom` | `animation=bouncy`, `blur=medium`, `border=none`, `companion=pink`, `container=medium`, `ease=emphasized`, `effect-intensity=expressive`, `font=sans`, `font-size=base`, `gradient=vivid`, `icon-color=primary`, `line-height=relaxed`, `opacity=medium`, `perspective=normal`, `radius=rounded`, `scale=105`, `shadow=soft`, `spacing=spacious`, `tracking=tight`, `transition=bouncy`, `weight=medium` |
| `gloom` | `animation=smooth`, `blur=strong`, `border=thin`, `companion=violet`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=subtle`, `icon-color=primary`, `line-height=snug`, `opacity=strong`, `perspective=dramatic`, `radius=small`, `scale=base`, `shadow=strong`, `spacing=compact`, `tracking=tight`, `transition=smooth`, `weight=normal`, `surface=translucent` |
| `ink` | `animation=smooth`, `blur=none`, `border=base`, `companion=gray`, `container=small`, `ease=standard`, `effect-intensity=subtle`, `font=serif`, `font-size=base`, `gradient=none`, `icon-color=foreground`, `line-height=normal`, `opacity=soft`, `perspective=flat`, `radius=square`, `scale=100`, `shadow=none`, `spacing=compact`, `tracking=tight`, `transition=base`, `weight=medium` |
| `dune` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=orange`, `container=medium`, `ease=standard`, `effect-intensity=subtle`, `font=serif`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=relaxed`, `opacity=medium`, `perspective=flat`, `radius=rounded`, `scale=105`, `shadow=soft`, `spacing=spacious`, `tracking=normal`, `transition=smooth`, `weight=normal`, `surface=filled` |
| `harbor` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=blue`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=primary`, `line-height=relaxed`, `opacity=soft`, `perspective=normal`, `radius=small`, `scale=base`, `shadow=medium`, `spacing=comfortable`, `tracking=normal`, `transition=smooth`, `weight=normal` |
| `minimal` | `animation=smooth`, `blur=none`, `border=thin`, `companion=gray`, `container=medium`, `ease=standard`, `effect-intensity=subtle`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=muted`, `line-height=normal`, `opacity=soft`, `perspective=flat`, `radius=square`, `scale=base`, `shadow=none`, `spacing=spacious`, `tracking=normal`, `transition=base`, `weight=normal` |
| `business` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=indigo`, `container=large`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=foreground`, `line-height=normal`, `opacity=soft`, `perspective=normal`, `radius=small`, `scale=base`, `shadow=soft`, `spacing=comfortable`, `tracking=normal`, `transition=base`, `weight=medium`, `surface=filled` |
| `ecommerce` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=emerald`, `container=large`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=primary`, `line-height=snug`, `opacity=soft`, `perspective=normal`, `radius=base`, `scale=base`, `shadow=medium`, `spacing=compact`, `tracking=normal`, `transition=base`, `weight=medium` |
| `restaurant` | `animation=smooth`, `blur=none`, `border=thin`, `companion=red`, `container=medium`, `ease=standard`, `effect-intensity=subtle`, `font=serif`, `font-size=base`, `gradient=none`, `icon-color=primary`, `line-height=relaxed`, `opacity=medium`, `perspective=flat`, `radius=base`, `scale=105`, `shadow=soft`, `spacing=spacious`, `tracking=wide`, `transition=smooth`, `weight=normal` |
| `saas` | `animation=smooth`, `blur=medium`, `border=thin`, `companion=indigo`, `container=large`, `ease=emphasized`, `effect-intensity=expressive`, `font=sans`, `font-size=base`, `gradient=subtle`, `icon-color=primary`, `line-height=normal`, `opacity=medium`, `perspective=normal`, `radius=base`, `scale=base`, `shadow=medium`, `spacing=compact`, `tracking=tight`, `transition=smooth`, `weight=normal`, `surface=translucent` |
| `fitness` | `animation=bouncy`, `blur=soft`, `border=base`, `companion=green`, `container=large`, `ease=emphasized`, `effect-intensity=expressive`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=primary`, `line-height=snug`, `opacity=strong`, `perspective=dramatic`, `radius=small`, `scale=105`, `shadow=medium`, `spacing=comfortable`, `tracking=tight`, `transition=bouncy`, `weight=medium` |
| `editorial` | `animation=smooth`, `blur=none`, `border=thin`, `companion=moss`, `container=small`, `ease=standard`, `effect-intensity=subtle`, `font=serif`, `font-size=lg`, `gradient=none`, `icon-color=inherit`, `line-height=loose`, `opacity=soft`, `perspective=flat`, `radius=square`, `scale=110`, `shadow=none`, `spacing=spacious`, `tracking=tight`, `transition=smooth`, `weight=normal` |
| `winter` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=cyan`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=normal`, `opacity=soft`, `perspective=normal`, `radius=base`, `scale=base`, `shadow=soft`, `spacing=comfortable`, `tracking=normal`, `transition=base`, `weight=normal` |
| `royal-indigo` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=cyan`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=normal`, `opacity=soft`, `perspective=normal`, `radius=base`, `scale=base`, `shadow=soft`, `spacing=comfortable`, `tracking=normal`, `transition=base`, `weight=normal` |
| `amarena` | `animation=smooth`, `blur=none`, `border=thin`, `companion=pink`, `container=small`, `ease=standard`, `effect-intensity=subtle`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=relaxed`, `opacity=soft`, `perspective=flat`, `radius=square`, `scale=105`, `shadow=none`, `spacing=spacious`, `tracking=normal`, `transition=smooth`, `weight=normal` |
| `riviera` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=yellow`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=normal`, `opacity=soft`, `perspective=normal`, `radius=rounded`, `scale=base`, `shadow=soft`, `spacing=comfortable`, `tracking=tight`, `transition=smooth`, `weight=normal` |
| `canopy` | `animation=smooth`, `blur=none`, `border=thin`, `companion=moss`, `container=small`, `ease=standard`, `effect-intensity=subtle`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=relaxed`, `opacity=soft`, `perspective=flat`, `radius=base`, `scale=105`, `shadow=none`, `spacing=spacious`, `tracking=normal`, `transition=smooth`, `weight=normal` |
| `kiln` | `animation=smooth`, `blur=soft`, `border=thin`, `companion=orange`, `container=medium`, `ease=standard`, `effect-intensity=balanced`, `font=sans`, `font-size=base`, `gradient=none`, `icon-color=inherit`, `line-height=normal`, `opacity=soft`, `perspective=normal`, `radius=square`, `scale=base`, `shadow=none`, `spacing=compact`, `tracking=tight`, `transition=base`, `weight=normal` |

<!-- mystudio:theme-reference.md:end id=options -->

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

### Elevation and appearance tokens

Use `xs` for small chrome, `sm` for tags, chips and table frames, `md` for cards and fields, and `lg` for menus and dialogs. Reserve `xl` for floating navigation and lightboxes. The [shadow recipes](../../public-packages/ui/src/styles/tokens/appearance/shadow.css) scale with the active mode and strength.

<!-- mystudio:theme-reference.md:begin id=appearance -->

#### Shadow recipes

The default `--shadow-level` is 1. It scales the opacity of theme shadows. Fixed drop shadows keep their own opacity.

| Token | CSS recipe |
| --- | --- |
| `--shadow-xs` | `0 0.5px 1px rgb( from var(--elevation-color) r g b / calc(0.06 * var(--shadow-level) * var(--elevation-contrast)) )` |
| `--shadow-sm` | `0 1px 3px rgb( from var(--elevation-color) r g b / calc(0.075 * var(--shadow-level) * var(--elevation-contrast)) )` |
| `--shadow-md` | `0 2px 4px rgb( from var(--elevation-color) r g b / calc(0.08 * var(--shadow-level) * var(--elevation-contrast)) )` |
| `--shadow-lg` | `0 5px 10px rgb( from var(--elevation-color) r g b / calc(0.12 * var(--shadow-level) * var(--elevation-contrast)) )` |
| `--shadow-xl` | `0 8px 16px rgb( from var(--elevation-color) r g b / calc(0.16 * var(--shadow-level) * var(--elevation-contrast)) )` |
| `--shadow-2xl` | `0 16px 32px rgb( from var(--elevation-color) r g b / calc(0.2 * var(--shadow-level) * var(--elevation-contrast)) )` |
| `--drop-shadow-sm` | `0 1px 2px rgb(0 0 0 / 0.15)` |

| Mode    | `--elevation-color`                                        | `--elevation-contrast` |
| ------- | ---------------------------------------------------------- | ---------------------- |
| `light` | `var(--clr-black)`                                         | `1`                    |
| `dark`  | `color-mix(in srgb, var(--primary) 32%, var(--clr-black))` | `calc(0.5 / 0.12)`     |

#### Appearance settings

| Attribute | CSS choice | Declarations |
| --- | --- | --- |
| `data-animation` | `none` | `--anim-speed: 0s`, `--anim-ease: linear` |
| `data-animation` | `smooth` | `--anim-speed: var(--transition-smooth)`, `--anim-ease: var(--easing-standard)` |
| `data-animation` | `bouncy` | `--anim-speed: 0.6s`, `--anim-ease: var(--easing-bouncy)` |
| `data-blur` | `none` | `--blur-level: 0` |
| `data-blur` | `soft` | `--blur-level: 4px` |
| `data-blur` | `medium` | `--blur-level: 12px` |
| `data-blur` | `strong` | `--blur-level: 16px` |
| `data-blur` | `extra` | `--blur-level: 24px` |
| `data-blur` | `huge` | `--blur-level: 40px` |
| `data-blur` | `gigantic` | `--blur-level: 64px` |
| `data-border` | `thin` | `--border-width: 1px` |
| `data-border` | `base` | `--border-width: 2px` |
| `data-border` | `thick` | `--border-width: 3px` |
| `data-border` | `none` | `--border-width: 0` |
| `data-ease` | `standard` | `--ease-in-out: var(--easing-standard)` |
| `data-ease` | `emphasized` | `--ease-in-out: var(--easing-bouncy)` |
| `data-gradient` | `none` | `--gradient: none` |
| `data-gradient` | `subtle` | `--gradient: linear-gradient(180deg, var(--primary) 0%, var(--secondary) 100%)` |
| `data-gradient` | `vivid` | `--gradient: linear-gradient(120deg, var(--accent) 0%, var(--primary) 50%, var(--secondary) 100%)` |
| `data-opacity` | `none` | `--opacity-level: 0` |
| `data-opacity` | `soft` | `--opacity-level: 0.25` |
| `data-opacity` | `medium` | `--opacity-level: 0.5` |
| `data-opacity` | `strong` | `--opacity-level: 0.75` |
| `data-perspective` | `flat` | `--perspective: 300px` |
| `data-perspective` | `normal` | `--perspective: 800px` |
| `data-perspective` | `dramatic` | `--perspective: 1200px` |
| `data-shadow` | `none` | `--shadow-level: 0` |
| `data-shadow` | `soft` | `--shadow-level: 1` |
| `data-shadow` | `medium` | `--shadow-level: 2` |
| `data-shadow` | `strong` | `--shadow-level: 3` |
| `data-surface` | `filled` | `--card: color-mix(in srgb, var(--background) 94%, var(--foreground))`, `--card-foreground: var(--foreground)` |
| `data-surface` | `translucent` | `--card: color-mix(in srgb, var(--background) 65%, transparent)`, `--card-foreground: var(--foreground)` |
| `data-transition` | `none` | `--transition-duration: 0s`, `--transition-ease: linear` |
| `data-transition` | `base` | `--transition-duration: var(--transition-base)`, `--transition-ease: var(--ease-in-out)` |
| `data-transition` | `smooth` | `--transition-duration: var(--transition-smooth)`, `--transition-ease: var(--ease-in-out)` |
| `data-transition` | `bouncy` | `--transition-duration: var(--transition-slow)`, `--transition-ease: var(--easing-bouncy)` |

#### Timing scale

| Token                 | Default                             |
| --------------------- | ----------------------------------- |
| `--ease-in-out`       | `var(--easing-standard)`            |
| `--ease-out-expo`     | `cubic-bezier(0.22, 1, 0.36, 1)`    |
| `--easing-bouncy`     | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `--easing-emphasized` | `cubic-bezier(0.4, 0, 0.6, 1)`      |
| `--easing-standard`   | `cubic-bezier(0.4, 0, 0.2, 1)`      |
| `--transition-base`   | `200ms`                             |
| `--transition-fast`   | `150ms`                             |
| `--transition-medium` | `300ms`                             |
| `--transition-slow`   | `500ms`                             |
| `--transition-smooth` | `400ms`                             |

<!-- mystudio:theme-reference.md:end id=appearance -->

Put one shadow on the outer surface and keep nested frames flat.

### Surfaces and states

| Element | Treatment |
| --- | --- |
| Default card | `shadow-md`, 1px inside border at 75% |
| Glass card | `shadow-lg`, flat tint and 24px backdrop blur at balanced intensity |
| Liquid glass card | `shadow-lg`, inset rim and a refractive lens with a saturated blur fallback |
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
| Cards and collections | Standalone cards use `md`. Elevated, glass, liquid glass, lifted and direct Masonry cards use `lg`. Check keyboard focus, fine-pointer hover and clipping. FolderStack uses `md` on tabs, `lg` on its active sheet and `sm` on reset. |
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

See the [timing scale](#timing-scale), [appearance settings](#appearance-settings) and [preference normalization](../../public-packages/ui/src/theme/variables/preferences.ts).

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

For `data-effect-border="shimmer"`, use a positioned surface. Set `--motion-border-outset` to the border width to align the shimmer with the outside edge.

<!-- mystudio:theme-reference.md:begin id=animations -->

These values appear in CSS selectors. Check the component API before passing a value as a prop.

| Recipe attribute | Values |
| --- | --- |
| `data-material` | `floating`, `frosted`, `glass`, `iridescent`, `metallic`, `translucent` |
| `data-border-effect` | `beam`, `gradient`, `luminous`, `shine` |
| `data-effect-border` | `shimmer` |
| `data-elevation` | `ambient`, `directional`, `glow`, `inset` |
| `data-lighting` | `accent`, `ambient`, `directional`, `edge` |
| `data-fill` | `gradient` |
| `data-mask` | `clip`, `diagonal`, `fade-bottom`, `fade-right`, `feathered`, `radial-reveal` |
| `data-background-effect` | `aurora`, `eclipse`, `folded-light`, `grain`, `grid`, `home-orbit`, `login-orbit`, `mesh`, `milky-way`, `orbit`, `orbs`, `platform`, `portfolio-halo`, `spotlight`, `waves` |
| `data-background-image` | `blobs`, `circuit`, `constellation`, `rings`, `topo`, `triangles` |
| `data-background-animation` | `spin` |
| `data-text-effect` | `glint`, `gradient`, `word-in` |
| `data-hover` | `lift` |
| `data-hover-effect` | `glow`, `glow-and-tilt`, `tilt` |
| `data-interaction` | `lift` |
| `data-pointer` | `magnetic`, `tilt` |
| `data-reveal` | `rise`, `sweep` |
| `data-transition-effect` | `crossfade`, `morph` |
| `data-sheen` | `foil`, `glare` |

#### Shared animations

| Keyframes | Animation steps |
| --- | --- |
| `background-bounce` | `16.667%, 50%, 83.333% { translate: 0 calc(-24px * var(--effect-distance-multiplier)) }` `33.333%, 66.667% { translate: 0 0 }` |
| `background-effect-wash-in` | `from { opacity: 0.3; scale: 1.09; translate: 2% -4% }` `to { opacity: 1; scale: 1; translate: 0 0 }` |
| `background-glow` | `0%, 100% { opacity: var(--artwork-pulse-opacity) }` `50% { opacity: 1; scale: 1.04 }` |
| `background-image-breathe` | `from { opacity: 0.6; transform: scale(0.92) }` `to { opacity: 1; transform: scale(1.06) }` |
| `background-image-circuit` | `to { -webkit-mask-position: 240px 240px; mask-position: 240px 240px }` |
| `background-image-morph` | `from { -webkit-mask-size: 80% 80%; mask-size: 80% 80% }` `to { -webkit-mask-size: 115% 115%; mask-size: 115% 115% }` |
| `background-image-spin` | `to { transform: rotate(360deg) }` |
| `background-image-topo` | `to { -webkit-mask-position: 400px 0; mask-position: 400px 0 }` |
| `background-image-twinkle` | `from { opacity: 0.35 }` `to { opacity: 1 }` |
| `background-ping` | `0%, 50%, 100% { opacity: 1; scale: 1 }` `48.333%, 98.333% { opacity: 0; scale: 1.2; animation-timing-function: step-end }` |
| `background-wiggle` | `4.667%, 14% { rotate: 1.5deg }` `9.333%, 18.667% { rotate: -1.5deg }` `23.333%, 100% { rotate: 0deg }` |
| `effect-border-beam` | `to { --effect-beam-angle: 360deg }` |
| `effect-border-shine-again` | `to { background-position: 0 0 }` |
| `effect-border-shine` | `to { background-position: 0 0 }` |
| `effect-marquee` | `to { translate: -50% 0 }` |
| `effect-sweep` | `from { opacity: 0; filter: blur(calc(var(--recipe-distance) / 3)); mask-image: linear-gradient(90deg, black 40%, transparent 60%); mask-repeat: no-repeat; mask-position: 100% 0; mask-size: 250% 100% }` `to { filter: blur(0); mask-image: linear-gradient(90deg, black 40%, transparent 60%); mask-repeat: no-repeat; mask-position: 0 0; mask-size: 250% 100% }` |
| `effect-text-glint` | `from { background-position: 100% 0 }` `45%, to { background-position: 0 0 }` |
| `effect-text-gradient` | `to { background-position: 200% 0 }` |
| `effect-word-in` | `from { opacity: 0; translate: 0 calc(var(--effect-motion-translate) * 2 * var(--effect-distance-multiplier)) }` |
| `hero-orbit-spin` | `to { rotate: 360deg }` |
| `motion-anchored-in` | `from { opacity: 0; scale: 0.95; translate: var(--motion-anchor-x) var(--motion-anchor-y) }` |
| `motion-anchored-out` | `to { opacity: 0; scale: 0.95; translate: var(--motion-anchor-x) var(--motion-anchor-y) }` |
| `motion-border-shimmer` | `to { --motion-border-angle: 360deg }` |
| `motion-bounce` | `50% { translate: 0 -25% }` |
| `motion-button-progress` | `from { translate: -75% 0 }` `to { translate: 75% 0 }` |
| `motion-card-float` | `75% { translate: 0 calc(var(--artwork-float-distance) * var(--effect-distance-multiplier)) }` |
| `motion-card-pulse` | `75% { opacity: var(--artwork-pulse-opacity) }` |
| `motion-chart-reveal` | `from { transform: scaleY(0) }` `to { transform: scaleY(1) }` |
| `motion-expand` | `from { grid-template-rows: 0fr }` `to { grid-template-rows: 1fr }` |
| `motion-fade` | `from { opacity: 0 }` |
| `motion-float` | `50% { translate: 0 var(--motion-float-distance, -5px) }` |
| `motion-glow` | `50% { box-shadow: 0 0 22px color-mix(in srgb, var(--primary) 25%, transparent) }` |
| `motion-modal-panel-in` | `from { opacity: 0; scale: 0.95 }` |
| `motion-modal-panel-out` | `to { opacity: 0; scale: 0.95 }` |
| `motion-modal-scrim-in` | `from { opacity: 0 }` |
| `motion-modal-scrim-out` | `to { opacity: 0 }` |
| `motion-ping` | `75%, to { opacity: 0; scale: 2 }` |
| `motion-progress-stripes` | `to { background-position: -15px 0 }` |
| `motion-pulse` | `50% { opacity: var(--motion-pulse-opacity, 0.5) }` |
| `motion-reveal` | `from { opacity: 0; translate: 0 0.5rem }` |
| `motion-shimmer` | `to { translate: 100% 0 }` |
| `motion-shine` | `from { background-position: 100% 0; opacity: 1 }` `to { background-position: 0 0; opacity: 1 }` |
| `motion-slide` | `from { opacity: 0; translate: var(--motion-x, 0) var(--motion-y, 1rem) }` |
| `motion-spin` | `to { rotate: 360deg }` |
| `motion-tool-wave` | `50% { transform: translateY(-4px) scale(1.1) }` |
| `motion-wash-in` | `from { opacity: 0.3; scale: 1.09; translate: 2% -4% }` |
| `motion-wiggle` | `25% { rotate: -6deg }` `75% { rotate: 6deg }` |

#### Playback and interaction states

Read nested selectors from left to right. Each `&` refers to its parent selector or utility.

| Scope and trigger | CSS declarations |
| --- | --- |
| `@media (prefers-reduced-motion: no-preference) :is( [data-background-effect="aurora"], [data-background-effect="home-orbit"], [data-background-effect="mesh"], [data-background-effect="orbs"], [data-background-effect="spotlight"] )::before` | `animation: background-effect-wash-in calc( var(--background-effect-wash-duration) * var(--effect-duration-multiplier) * var(--motion-decor, 1) ) var(--ease-out-expo) both` |
| `@media (prefers-reduced-motion: no-preference) [data-background-image="topo"]::before` | `animation: background-image-topo var(--recipe-image-duration) linear infinite` |
| `@media (prefers-reduced-motion: no-preference) [data-background-image="constellation"]::before` | `animation: background-image-twinkle var(--recipe-image-duration) ease-in-out infinite alternate` |
| `@media (prefers-reduced-motion: no-preference) [data-background-image="triangles"]::before` | `animation: background-image-spin var(--recipe-image-duration) linear infinite` |
| `@media (prefers-reduced-motion: no-preference) [data-background-image="circuit"]::before` | `animation: background-image-circuit var(--recipe-image-duration) linear infinite` |
| `@media (prefers-reduced-motion: no-preference) [data-background-image="rings"]::before` | `animation: background-image-breathe var(--recipe-image-duration) ease-in-out infinite alternate` |
| `@media (prefers-reduced-motion: no-preference) [data-background-image="blobs"]::before` | `animation: background-image-morph var(--recipe-image-duration) ease-in-out infinite alternate` |
| `[data-effect-allow-continuous="0"] [data-background-image]::before, [data-effect-allow-continuous="0"][data-background-image]::before` | `animation: none` |
| `@media (prefers-reduced-motion: no-preference) [data-border-effect="beam"]::before` | `animation: effect-border-beam calc(var(--effect-beam-duration) * var(--recipe-loop)) linear infinite` |
| `@media (prefers-reduced-motion: no-preference) [data-border-effect="luminous"]::before` | `animation: effect-border-beam calc(3.2s * var(--recipe-loop)) linear infinite` |
| `@media (prefers-reduced-motion: no-preference) [data-border-effect="shine"]::before` | `animation: effect-border-shine calc(var(--effect-shine-duration) * var(--effect-duration-multiplier)) var(--effect-shine-easing) both` |
| `@media (prefers-reduced-motion: no-preference) [data-border-effect="shine"]:is(:hover, :focus-within)::before, :is(:hover, :focus-within) > [data-border-effect="shine"]:not([data-slot="button"], .navigation-menu-item)::before` | `animation-name: effect-border-shine-again` |
| `:is([data-transition="none"], [data-animation="none"]) [data-border-effect]::before` | `animation: none` |
| `[data-hover="lift"]:is(:hover, :focus-visible)` | `scale: calc(1 + var(--recipe-scale)); translate: 0 calc(var(--recipe-translate) * -1 * var(--effect-allow-motion))` |
| `[data-hover="lift"]:active` | `scale: calc(1 - var(--recipe-scale))` |
| `[data-pointer="magnetic"]` | `translate: calc(var(--pointer-x, 0) * var(--effect-motion-translate) * var(--recipe-pointer)) calc(var(--pointer-y, 0) * var(--effect-motion-translate) * var(--recipe-pointer))` |
| `[data-reveal="sweep"]` | `animation: effect-sweep var(--recipe-duration) var(--effect-motion-easing) var(--recipe-delay) backwards` |
| `[data-reveal="sweep"][data-seen="false"]` | `animation: none` |
| `[data-text-effect="word-in"]` | `animation: effect-word-in var(--recipe-duration) var(--effect-motion-easing) both; animation-delay: var(--recipe-delay)` |
| `[data-text-effect="gradient"]` | `animation: effect-text-gradient calc(var(--text-gradient-duration) * var(--recipe-loop)) linear infinite` |
| `[data-text-effect="glint"]` | `animation: effect-text-glint calc(var(--text-gradient-duration) * var(--recipe-loop)) ease-in-out infinite` |
| `[data-marquee]` | `animation: effect-marquee calc(var(--marquee-duration) * var(--recipe-loop)) linear infinite` |
| `[data-marquee][data-paused="true"]` | `animation-play-state: paused` |
| `@media (prefers-reduced-motion: reduce) :is([data-text-effect="gradient"], [data-text-effect="glint"], [data-marquee])` | `animation: none` |
| `:is([data-transition="none"], [data-animation="none"]) :is([data-text-effect="gradient"], [data-text-effect="glint"]), [data-animation="none"] :is([data-marquee], [data-reveal="sweep"])` | `animation: none` |
| `:root, [data-transition]:not([data-transition="none"])` | `--motion-scale: 1` |
| `[data-transition="none"]` | `--motion-scale: 0` |
| `:root, [data-animation]:not([data-animation="none"])` | `--motion-decor: 1; --motion-loading: 1` |
| `[data-animation="none"]` | `--motion-loading: 0` |
| `[data-animation="none"], :disabled, [aria-disabled="true"]` | `--motion-decor: 0` |
| `@media (prefers-reduced-motion: reduce) *, ::before, ::after` | `--motion-scale: 0 !important; --motion-decor: 0 !important` |
| `:root` | `--motion-loop: 1` |
| `[data-effect-allow-continuous="0"]` | `--motion-loop: 0` |
| `@utility motion-fade` | `animation: motion-fade calc(var(--motion-fade-duration, var(--transition-fast)) * var(--motion-scale, 1)) var(--ease-in-out) both` |
| `@utility motion-reveal` | `animation: motion-reveal calc(var(--motion-reveal-duration, var(--transition-smooth)) * var(--motion-scale, 1)) var(--ease-in-out) both` |
| `@utility motion-wash-in` | `animation: motion-wash-in calc(1.35s * var(--motion-scale, 1)) var(--ease-out-expo) both` |
| `@utility motion-modal-panel` | `animation: calc(var(--transition-base) * var(--motion-scale, 1)) var(--ease-in-out) both; animation-name: motion-modal-panel-in` |
| `@utility motion-modal-panel &[data-state="closed"]` | `animation-name: motion-modal-panel-out` |
| `@utility motion-modal-panel @media (prefers-reduced-motion: reduce)` | `animation: none` |
| `@utility motion-modal-panel @media (prefers-reduced-motion: reduce) &[data-state="closed"]` | `animation: none` |
| `@utility motion-modal-scrim` | `animation: calc(var(--transition-base) * var(--motion-scale, 1)) var(--ease-in-out) both; animation-name: motion-modal-scrim-in` |
| `@utility motion-modal-scrim &[data-state="closed"]` | `animation-name: motion-modal-scrim-out` |
| `@utility motion-modal-scrim @media (prefers-reduced-motion: reduce)` | `animation: none` |
| `@utility motion-modal-scrim @media (prefers-reduced-motion: reduce) &[data-state="closed"]` | `animation: none` |
| `@utility motion-anchored` | `animation: calc(var(--transition-fast) * var(--motion-scale, 1)) var(--ease-in-out) both; animation-name: motion-anchored-in` |
| `@utility motion-anchored &[data-state="closed"]` | `animation-name: motion-anchored-out` |
| `@utility motion-anchored @media (prefers-reduced-motion: reduce)` | `animation: none` |
| `@utility motion-anchored @media (prefers-reduced-motion: reduce) &[data-state="closed"]` | `animation: none` |
| `@utility motion-lightbox-exit` | `animation: motion-fade calc(var(--transition-fast) * var(--motion-scale, 1)) var(--ease-in-out) reverse both` |
| `@utility motion-drawer` | `animation-duration: calc(var(--transition-slow) * var(--motion-scale, 1)) !important` |
| `@utility motion-slide` | `animation: motion-slide calc(var(--transition-medium) * var(--motion-scale, 1)) var(--ease-in-out) both` |
| `@utility motion-expand` | `animation: motion-expand calc(var(--transition-medium) * var(--motion-scale, 1)) var(--ease-in-out) both` |
| `@utility motion-border-shimmer &::before` | `animation: motion-border-shimmer calc( 12s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) linear infinite` |
| `@utility motion-stagger & > *` | `animation: motion-reveal calc(var(--motion-stagger-duration, var(--transition-slow)) * var(--motion-scale, 1)) var(--ease-in-out) both; animation-delay: calc( var(--motion-index, 0) * var(--motion-stagger-step, 40ms) * var(--motion-scale, 1) )` |
| `@utility motion-chart-reveal & > *` | `animation: motion-chart-reveal calc(var(--transition-smooth) * var(--motion-scale, 1)) var(--ease-in-out) both; animation-delay: calc(var(--motion-index, 0) * 40ms * var(--motion-scale, 1))` |
| `@utility motion-press &:active:not(:disabled, [aria-disabled="true"])` | `scale: calc(1 - 0.03 * var(--motion-scale, 1))` |
| `@utility motion-lift &:focus-visible:not(:active)` | `translate: 0 calc(-2px * var(--motion-scale, 1))` |
| `@utility motion-lift @media (hover: hover) &:hover:not(:active, :disabled, [aria-disabled="true"])` | `translate: 0 calc(-2px * var(--motion-scale, 1))` |
| `@utility motion-shimmer &::after` | `animation: motion-shimmer calc(1.1s * var(--motion-decor, 1)) var(--ease-in-out)` |
| `@utility motion-shine &:has(:focus-visible)::after` | `animation: motion-shine calc(800ms * var(--motion-decor, 1)) linear` |
| `@utility motion-shine @media (hover: hover) &:hover::after` | `animation: motion-shine calc(800ms * var(--motion-decor, 1)) linear` |
| `@utility motion-float` | `animation: motion-float calc(3s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1)) ease-in-out infinite` |
| `@utility motion-pulse` | `animation: motion-pulse calc( var(--motion-pulse-duration, 2s) * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) ease-in-out infinite` |
| `@utility motion-card-float` | `animation: motion-card-float calc( var(--surface-loop-duration) * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) var(--ease-in-out) infinite` |
| `@utility motion-tool-wave` | `animation: motion-tool-wave calc( 800ms * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) ease-in-out infinite` |
| `@utility motion-tool-wave @media (prefers-reduced-motion: reduce)` | `animation: none` |
| `@utility motion-card-pulse` | `animation: motion-card-pulse calc( var(--surface-loop-duration) * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) var(--ease-in-out) infinite` |
| `@utility motion-button-progress` | `animation: motion-button-progress calc(850ms * var(--motion-loading, 1)) ease-in-out infinite alternate` |
| `@utility motion-button-progress @media (prefers-reduced-motion: reduce)` | `animation: none` |
| `@utility motion-progress-stripes` | `animation: motion-progress-stripes calc( 1.2s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) linear infinite` |
| `@utility motion-glow` | `animation: motion-glow calc(3s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1)) ease-in-out infinite` |
| `@utility motion-spin` | `animation: motion-spin calc( var(--motion-spin-duration, 1s) * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1) ) linear infinite` |
| `@utility motion-bounce` | `animation: motion-bounce calc(1s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1)) ease-in-out infinite` |
| `@utility motion-ping` | `animation: motion-ping calc(1s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1)) cubic-bezier(0, 0, 0.2, 1) infinite` |
| `@utility motion-wiggle` | `animation: motion-wiggle calc(1s * var(--motion-decor, 1) * var(--motion-loop, 1) * var(--effect-duration-multiplier, 1)) ease-in-out infinite` |
| `.background-artwork` | `animation-duration: calc( var(--artwork-duration) * var(--motion-decor, 1) * var(--effect-duration-multiplier) * var(--artwork-enabled) )` |
| `[data-effect-allow-continuous="0"] .background-artwork` | `animation: none` |
| `.background-bounce, .background-glow, .background-ping, .background-wiggle` | `animation-timing-function: ease-in-out; animation-iteration-count: infinite` |
| `.background-bounce` | `animation-name: background-bounce` |
| `.background-glow` | `animation-name: background-glow` |
| `.background-ping` | `animation-name: background-ping` |
| `.background-wiggle` | `animation-name: background-wiggle` |
| `.hero-orbit-ring` | `animation: hero-orbit-spin calc( var(--orbit-duration) * var(--motion-decor, 1) * var(--effect-duration-multiplier, 1) * var(--artwork-enabled) ) linear infinite` |
| `.hero-orbit-ring-inner` | `animation-direction: reverse` |
| `[data-effect-allow-continuous="0"] .hero-orbit-ring` | `animation: none` |
| `@media (prefers-reduced-motion: reduce) .hero-orbit-ring` | `animation: none` |
| `@media (prefers-reduced-motion: no-preference) [data-slot="marquee"]:not( [data-animation="none"], [data-transition="none"], [data-effect-allow-motion="0"], [data-effect-allow-continuous="0"], [data-effect-duration-multiplier="0"], :is( [data-animation="none"], [data-transition="none"], [data-effect-allow-motion="0"], [data-effect-allow-continuous="0"], [data-effect-duration-multiplier="0"] ) * ) &[data-direction="right"] [data-marquee]` | `animation-direction: reverse` |
| `[data-slot="marquee-viewport"]:has(:focus-visible) [data-marquee]` | `animation: none` |
| `@media (hover: hover) [data-slot="marquee-viewport"]:is(:hover, :focus-within) [data-marquee]` | `animation-play-state: paused` |

<!-- mystudio:theme-reference.md:end id=animations -->

#### Effect intensity presets

Swap the leading `data-` for `--` to get the CSS variable. Durations take `ms` or `s`. Unitless numbers stay unitless.

<!-- mystudio:theme-reference.md:begin id=presets -->

#### Glow

| Attribute | None | Subtle | Balanced | Expressive |
| --- | --- | --- | --- | --- |
| `data-effect-glow-opacity` | `0%` | `15%` | `40%` | `75%` |
| `data-effect-glow-blur` | `0px` | `8px` | `20px` | `38px` |
| `data-effect-glow-spread` | `0px` | `0px` | `0px` | `2px` |
| `data-effect-glow-color` | `var(--primary)` | `var(--primary)` | `var(--primary)` | `var(--primary)` |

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
| `data-effect-gradient-opacity` | `0%`     | `55%`    | `100%`   | `100%`     |
| `data-effect-border-width`     | `0px`    | `1px`    | `2px`    | `3px`      |
| `data-effect-beam-width`       | `0px`    | `2px`    | `3px`    | `3px`      |
| `data-effect-beam-intensity`   | `0%`     | `55%`    | `100%`   | `100%`     |
| `data-effect-shine-opacity`    | `0%`     | `55%`    | `100%`   | `100%`     |
| `data-effect-pattern-size`     | `24px`   | `16px`   | `24px`   | `32px`     |
| `data-effect-pattern-gap`      | `22px`   | `32px`   | `22px`   | `16px`     |
| `data-effect-pattern-opacity`  | `0%`     | `15%`    | `32%`    | `50%`      |
| `data-effect-gradient-angle`   | `135deg` | `135deg` | `135deg` | `135deg`   |
| `data-effect-mask-size`        | `100%`   | `85%`    | `65%`    | `55%`      |
| `data-effect-mask-position`    | `50%`    | `50%`    | `50%`    | `50%`      |
| `data-effect-mask-feather`     | `0%`     | `20%`    | `35%`    | `55%`      |

#### Motion settings

| Attribute | None | Subtle | Balanced | Expressive |
| --- | --- | --- | --- | --- |
| `data-effect-motion-duration` | `0ms` | `var(--transition-fast)` | `var(--transition-medium)` | `var(--transition-slow)` |
| `data-effect-motion-easing` | `linear` | `var(--ease-in-out)` | `var(--ease-in-out)` | `var(--easing-bouncy)` |
| `data-effect-motion-delay` | `0ms` | `0ms` | `60ms` | `100ms` |
| `data-effect-motion-stagger` | `0ms` | `40ms` | `80ms` | `120ms` |
| `data-effect-motion-translate` | `0px` | `2px` | `6px` | `12px` |
| `data-effect-motion-scale` | `1` | `1.01` | `1.03` | `1.06` |
| `data-effect-motion-rotate` | `0deg` | `1deg` | `3deg` | `6deg` |
| `data-effect-motion-tilt` | `0deg` | `3deg` | `8deg` | `12deg` |
| `data-effect-motion-perspective` | `var(--perspective, 800px)` | `var(--perspective, 800px)` | `var(--perspective, 800px)` | `var(--perspective, 800px)` |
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

| CSS variable or attribute | None | Subtle | Balanced | Expressive |
| --- | --- | --- | --- | --- |
| `--effect-beam-duration` | `4s` | `6s` | `4s` | `3s` |
| `--effect-beam-track-opacity` | `0%` | `10%` | `18%` | `24%` |
| `--effect-beam-rest-angle` | `220deg` | `220deg` | `220deg` | `220deg` |
| `--effect-shine-angle` | `105deg` | `105deg` | `105deg` | `105deg` |
| `--effect-shine-strength` | `0%` | `36%` | `36%` | `36%` |
| `--effect-shine-duration` | `1.1s` | `1.1s` | `1.1s` | `1.1s` |
| `--effect-shine-easing` | `var(--ease-out-expo)` | `var(--ease-out-expo)` | `var(--ease-out-expo)` | `var(--ease-out-expo)` |
| `--effect-iridescent-angle` | `120deg` | `120deg` | `120deg` | `120deg` |
| `--effect-glass-color` | `var(--card)` | `var(--card)` | `var(--card)` | `var(--card)` |
| `--effect-gradient-start` | `var(--primary)` | `var(--primary)` | `var(--primary)` | `var(--primary)` |
| `--effect-gradient-end` | `var(--accent)` | `var(--accent)` | `var(--accent)` | `var(--accent)` |
| `--effect-shine-color` | `var(--primary-foreground)` | `var(--primary-foreground)` | `var(--primary-foreground)` | `var(--primary-foreground)` |
| `--effect-glass-border-color` | `var(--border)` | `var(--border)` | `var(--border)` | `var(--border)` |

<!-- mystudio:theme-reference.md:end id=presets -->
