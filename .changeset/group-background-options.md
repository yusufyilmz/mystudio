---
"@mystudio/ui": major
---

Use `BackgroundFill` for solid colour names and `BackgroundSurface` for finishes such as glass or metallic. The card and background entries export `Effect`, `BorderEffect`, `BackgroundLighting` and `BackgroundSurface` in place of `EffectComposition`, `SurfaceBorderEffect`, `SurfaceLighting` and `SurfaceMaterial`.

For `Background` and `SectionBackground`, rename the colour prop from `surface` to `fill` and the finish from `material` to `surface`. Pass either a name or an object to `gradient`. The fill now uses `data-fill` and `data-layer="fill"`.

Replace `<Card material="glass">` with `<Card surface="glass">` and omit `pattern` to remove a texture instead of passing `pattern="off"`. Card and Background share `BackgroundOptions`, including custom gradients, masks, artwork animation and `borderEffect`. A border or composition can be used on its own. Use `motion="float"` or `motion={{ type: "entrance", delay: 200 }}` on Card and Background. The delay replaces the separate Card `motionDelay` prop. Artwork still uses `animation`. With `asChild`, a decorated card applies the layers to the child element.

Use `foreground={{ pointerCircle: true, celebration: { burst } }}` on `Card` to show a local ring and confetti. Both stay inside the card even with `allowOverflow`. Keep scroll controls on the background or page frame.

In `CatalogItemCard`, rename `preview` to `media` and `zoomPreview` to `zoomMedia`. The embedded `CardContent` accepts `hoverMedia` to show another image on hover or keyboard focus. Selected cards use a gradient edge. The primary action uses glass and Preview uses an eye icon. Supply an action `icon` to show a compact button with its label in a tooltip.

Replace `HoverOverlayCard` with `CardContent` from `@mystudio/ui/card`. Pass the images as `media` and `hoverMedia` with `layout="overlay"`, `tone="media"`, `overlay="gradient"` and the existing `href`.

Replace Card’s `accent`, `accentSize` and `accentGradient` with `borderAccent="left"` or `borderAccent={{ position: "top", size: 3, gradient: "var(--primary)" }}`. Omit the prop to turn the stripe off. Card and Background can combine it with `borderEffect`.

Replace `backdrop="accent"` on Card and RevealCard with `gradient="accent-glow"`. Omit the gradient for the former `backdrop="none"`. Background supports the same gradient.

Use `borderEffect="beam"` and `hoverEffect="spotlight"` on Card or Background. Replace the former Card `shimmer` switch and both `spotlight` colours with these choices.

Remove the `orbitIcon` prop from background settings. The `orbit-beam` effect draws the rings and beam without a centre icon.

On `PageLayout` and `PageFrame`, replace `pointer={{ circle: true }}` with `foreground={{ pointerCircle: true }}`. Put `celebration` in the same `ForegroundOptions` object. Move the old top-level `surface` settings into `background`, renaming `material` to `surface`. For example, use `background={{ surface: "glass", lighting: "ambient" }}`. Fixed page backgrounds on these components, `PageShell` and `PageMain` take `BackgroundOptions`. Keep scroll controls in `foreground` and HTML props on the content.

Set named defaults with `background={{ effect: "aurora", fill: "card" }}` on `ThemeProvider` or `ThemeScopeProvider`. Nested backgrounds inherit these choices and can override them individually.

Folded Light now scales to the height of short cards and backgrounds so both planes stay visible.

Card and Background restore the fading gradient edge on Gradient, Editorial and Studio Glass. Iridescent Accent keeps its silver edge unless you override `borderEffect`.
