---
version: alpha
name: MyStudio
description: MyStudio uses a shared React library and semantic themes for Platform pages, the Studio workspace and sites created in PageForge. Each site keeps its own visual identity.

colors:
  # mystudio:design.md:begin id=colors
  background: "#ededed"
  foreground: "#0a0a0a"
  card: "#f9f9f9"
  popover: "#ffffff"
  primary: "#0a0a0a"
  primary-foreground: "#ffffff"
  secondary: "#151515"
  secondary-foreground: "#ededed"
  muted-foreground: "#757575"
  destructive: "#ff5f53"
  destructive-text: "color-mix(in srgb, #ff5f53 65%, #0a0a0a)"
  border: "color-mix(in srgb, #0a0a0a 14%, transparent)"
  ring: "#959595"
  background-dark: "#0a0a0a"
  foreground-dark: "#f3f3f3"
  card-dark: "#151515"
  popover-dark: "#151515"
  primary-dark: "#033cf8"
  primary-foreground-dark: "#151515"
  secondary-dark: "#595959"
  secondary-foreground-dark: "#ffffff"
  muted-foreground-dark: "#d2d2d2"
  destructive-dark: "#e90507"
  destructive-text-dark: "color-mix(in srgb, #e90507 65%, #f3f3f3)"
  border-dark: "color-mix(in srgb, #f3f3f3 18%, transparent)"
  ring-dark: "#b2b2b2"
  background-platform: "#0b111b"
  foreground-platform: "#edf3fa"
  card-platform: "#0d1420"
  popover-platform: "#121b29"
  primary-platform: "#76e0eb"
  primary-foreground-platform: "#0a212c"
  secondary-platform: "#121b29"
  secondary-foreground-platform: "#d5e2eb"
  muted-foreground-platform: "#9aaabd"
  destructive-platform: "#ff9499"
  destructive-text-platform: "color-mix(in srgb, rgb(255 148 153) 65%, rgb(237 243 250))"
  border-platform: "#202d3b"
  ring-platform: "#7be5ef"
  background-platform-light: "#f6f8fb"
  foreground-platform-light: "#192a3d"
  card-platform-light: "#ffffff"
  popover-platform-light: "#ffffff"
  primary-platform-light: "#0d6e84"
  primary-foreground-platform-light: "#f6f8fb"
  secondary-platform-light: "#ecf2f8"
  secondary-foreground-platform-light: "#192a3d"
  muted-foreground-platform-light: "#536981"
  destructive-platform-light: "#a82438"
  destructive-text-platform-light: "color-mix(in srgb, rgb(168 36 56) 65%, rgb(25 42 61))"
  border-platform-light: "#cfdce7"
  ring-platform-light: "#0d6e84"
  background-portfolio: "#090f1a"
  foreground-portfolio: "#eaf1f9"
  card-portfolio: "#101929"
  popover-portfolio: "#101929"
  primary-portfolio: "#67d8e7"
  primary-foreground-portfolio: "#090f1a"
  secondary-portfolio: "#162234"
  secondary-foreground-portfolio: "#eaf1f9"
  muted-foreground-portfolio: "#a0b1c6"
  destructive-portfolio: "#ff9499"
  destructive-text-portfolio: "color-mix(in srgb, rgb(255 148 153) 65%, rgb(234 241 249))"
  border-portfolio: "#2b3c51"
  ring-portfolio: "#67d8e7"
  background-portfolio-light: "#f6f8fb"
  foreground-portfolio-light: "#192a3d"
  card-portfolio-light: "#ffffff"
  popover-portfolio-light: "#ffffff"
  primary-portfolio-light: "#0d6e84"
  primary-foreground-portfolio-light: "#f6f8fb"
  secondary-portfolio-light: "#ecf2f8"
  secondary-foreground-portfolio-light: "#192a3d"
  muted-foreground-portfolio-light: "#536981"
  destructive-portfolio-light: "#a82438"
  destructive-text-portfolio-light: "color-mix(in srgb, rgb(168 36 56) 65%, rgb(25 42 61))"
  border-portfolio-light: "#cfdce7"
  ring-portfolio-light: "#0d6e84"
  # mystudio:design.md:end id=colors
typography:
  # mystudio:design.md:begin id=typography
  body:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    letterSpacing: 0
    lineHeight: 1.625
  body-sm:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    letterSpacing: 0
    lineHeight: 1.625
  button:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 500
    letterSpacing: 0
    lineHeight: 1.25
  caption:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 12px
    fontWeight: 400
    letterSpacing: 0
    lineHeight: 1.5
  code:
    fontFamily: var(--font-mono, ui-monospace), monospace
    fontSize: 14px
    fontWeight: 400
    letterSpacing: 0
    lineHeight: 1.5
  h2:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 30px
    fontWeight: 700
    letterSpacing: -0.025em
    lineHeight: 1.25
  h3:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 24px
    fontWeight: 600
    letterSpacing: -0.025em
    lineHeight: 1.25
  h4:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 20px
    fontWeight: 600
    letterSpacing: -0.025em
    lineHeight: 1.25
  lead:
    fontFamily: var(--font-geist-sans), Geist, system-ui, sans-serif
    fontSize: 18px
    fontWeight: 500
    letterSpacing: 0
    lineHeight: 1.625
  # mystudio:design.md:end id=typography
  display:
    fontFamily: "var(--font-geist-sans), Geist, system-ui, sans-serif"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.025em
  eyebrow:
    fontFamily: "var(--font-mono, ui-monospace), monospace"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.6
    letterSpacing: 0.15em

motion:
  # mystudio:design.md:begin id=motion
  effect-motion:
    delay: 60ms
    duration: 300ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  state-change:
    duration: 150ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  surface-enter:
    duration: 200ms
    timingFunction: cubic-bezier(0.4, 0, 0.2, 1)
  # mystudio:design.md:end id=motion
rounded:
  # mystudio:design.md:begin id=rounded
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  2xl: 16px
  full: 9999px
  # mystudio:design.md:end id=rounded
spacing:
  # mystudio:design.md:begin id=spacing
  unit: 4px
  xs: 4px
  s: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  # mystudio:design.md:end id=spacing
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    height: 32px
    padding: 0 10px
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    height: 32px
    padding: 0 10px
  button-outline:
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    height: 32px
    padding: 0 10px
  button-ghost:
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.lg}"
    height: 32px
    padding: 0 10px
  button-destructive:
    backgroundColor: "{colors.destructive-platform-light}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    height: 32px
    padding: 0 10px
  icon-button:
    # A 36px ghost icon button inherits the surrounding text color.
    backgroundColor: "transparent"
    textColor: "inherit"
    rounded: "{rounded.lg}"
    size: 36px
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    height: 22px
    padding: 0 8px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: 16px
  input:
    # Input and its multiline variant use shadow-md and a 2px focus ring.
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
    height: 36px
    padding: 0 12px
  textarea:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: 64px
    padding: 8px 12px
  card-ghost:
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
  card-outline:
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
  header-floating:
    # 62% tint with 16px blur. Light mode uses card and dark mode uses #080c16.
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.button}"
    rounded: "{rounded.2xl}"
    height: 56px
  dialog:
    # 145deg gradient from 8.5% primary mixed into card to card at 75%.
    # shadow-lg, max-w-lg by default (sm: max-w-sm, lg: max-w-2xl).
    # The close control is inset by spacing.md from the top and right.
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.2xl}"
    padding: 24px
  section-card:
    backgroundColor: "{colors.card-portfolio}"
    textColor: "{colors.foreground-portfolio}"
    rounded: 14px
    padding: 24px
  studio-primary:
    backgroundColor: "{colors.primary-portfolio}"
    textColor: "{colors.background-portfolio}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    height: 32px
    padding: 0 12px
  platform-page:
    backgroundColor: "{colors.background-platform}"
    textColor: "{colors.foreground-platform}"
  platform-card:
    backgroundColor: "{colors.card-platform}"
    textColor: "{colors.foreground-platform}"
  platform-button:
    backgroundColor: "{colors.primary-platform}"
    textColor: "{colors.primary-foreground-platform}"
  platform-page-light:
    backgroundColor: "{colors.background-platform-light}"
    textColor: "{colors.foreground-platform-light}"
  platform-card-light:
    backgroundColor: "{colors.card-platform-light}"
    textColor: "{colors.foreground-platform-light}"
  platform-button-light:
    backgroundColor: "{colors.primary-platform-light}"
    textColor: "{colors.primary-foreground-platform-light}"
---

# MyStudio

## Overview

MyStudio has three surfaces. Start with the task the person came to complete. Give the screen a clear heading, an obvious next action and enough space to scan related items without drawing a box around each one.

### Product surfaces

| Surface | Lead with | Keep visible |
| --- | --- | --- |
| Platform | A concrete example of what someone can build | One path to explore or sign in |
| Studio | The current workspace and selected item | Navigation, unsaved work and save status |
| Published site | The creator's work, voice and identity | The site's own navigation and actions |

On a portfolio, let the work set the pace. A large image and a short introduction can carry the first screen. In a workspace, use that space for the current selection, editing controls and preview. Keep the page stable when a panel opens, the theme changes or a save fails.

### Using this guide

The YAML describes the White brand in light mode at Comfortable density and Base radius. Named Platform and portfolio values illustrate their own surfaces. Use the active theme's roles in code. Changing the appearance should never require a new copy of a component.

| Task | Read next |
| --- | --- |
| Build a screen | [Page layout](docs/designs/page-layout.md#layout-ownership) and [component index](.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index) |
| Choose a variant or compose sections | [Component recipes](docs/designs/component-recipes.md) |
| Change a token, theme or effect | [Theme reference](docs/designs/theme-reference.md) and [UI maintainer guide](public-packages/ui/docs/README.md#change-a-token-or-effect) |
| Review a design | [Figma and Storybook review](docs/designs/ui-review.md) and [design registers](docs/designs/README.md) |

Keep the decisions here. Put implementation details in the relevant guide and record comparisons in the [audit plan](docs/designs/ui-theme-audit-plan.md#phase-register). For generated values, change the CSS or role mapping and follow the [generator workflow](public-packages/devtools/README.md#designmd-values). Keep manual guidance outside generated blocks.

### Theme controls

<!-- mystudio:design.md:begin id=theme -->

- Choose from 22 interface themes with `data-theme`. Resolve system mode to light or dark before setting `data-mode`.
- `data-shadow` controls elevation (none, soft, medium, strong). `data-border` sets `--border-width` (thin 1px, base 2px, thick 3px, none 0). Use `--transition-fast` (150ms) or `--transition-base` (200ms).
- `data-effect-intensity` supports none, subtle, balanced, expressive. Balanced uses `20px` glow blur, `12px` glass blur and `var(--transition-medium)` motion duration.
- Reserve `data-hover` (`lift`) for actionable surfaces. The reference lists 47 shared keyframe definitions. Respect reduced motion and provide a pause control for loops.

<!-- mystudio:design.md:end id=theme -->

## Colors

Start with the canvas and its matching foreground. Separate a new surface only when it groups a task, changes context or floats above the page. A selected item should remain recognizable when the brand or mode changes.

| Intent | Role | Decision |
| --- | --- | --- |
| Page | `background` and `foreground` | Use for the canvas and ordinary reading. |
| Grouped content | `card` | Keep related rows on the same surface. |
| Floating content | `popover` | Check the overlay against its actual host, including portals. |
| Main action | `primary` and `primary-foreground` | Reserve the strongest treatment for the next action. |
| Alternative action | `secondary` and `secondary-foreground` | Keep it distinct from the main action. |
| Supporting text | `muted-foreground` | Check contrast on the actual background. Use the main foreground when necessary. |
| Error | `destructive-text` | Pair a readable explanation with the affected control. Keep raw danger color for accents and tints. |
| Keyboard focus | `ring` | Keep focus visible against the control and the adjacent surface. |

Use semantic roles across brand changes. On a colored action, use the matching label role even if the default theme happens to use white. Distinguish success, warning and failure with text or an icon as well as color.

For normal text, require at least 4.5:1 contrast. Large text and essential non-text boundaries need at least 3:1. Check the weakest point under the content after compositing artwork, gradients and glass. A transparent control inherits its backdrop, so its contrast depends on placement.

Keep previews scoped. Switching an editor preview must leave the surrounding workspace unchanged. Check dialogs, pickers and menus opened from the preview in both modes. See [theme inheritance](docs/designs/theme-reference.md#theming-pipeline).

## Typography

Use Geist for the interface. Reserve monospace for code and short, tracked labels. Published pages can use a creator's chosen type pairing. Preserve the difference between titles, reading text, labels and supporting information when the family changes.

- Use the display style for a short introduction. In dense workspaces, keep the heading compact enough to leave the current task visible.
- Use `SectionHeading` to choose visual size independently of heading level. Keep heading order meaningful for assistive technology.
- Use body styles for instructions and paragraphs, the button role for actions and caption for brief supporting detail. Let labels wrap before reducing the type size.
- Use tabular numerals where values change or line up in a column. Check wider values, Turkish characters and translated labels.

The app supplies fonts. Respect the user's text scale and verify the result at 200% zoom. See the [type scale](docs/designs/theme-reference.md#typography) for fixed roles and responsive headings.

## Layout

Use the shared page shell once. Keep persistent navigation and the main landmark in the frame. Let the active page own its heading and content width. Apply horizontal gutters once so the title, toolbar, list and empty state share an edge.

Start with one column. Add columns when they make comparisons easier or keep a selected item beside its controls. Bound reading width on larger displays. Preserve the current selection and scroll position when switching between stacked and split layouts.

| Width | Starting gutter | Typical arrangement |
| --- | --- | --- |
| 320–639px | 16px | Stack content, scroll long tab rows locally and use a drawer for navigation. |
| 640–1023px | 24px | Place cards side by side where labels fit. Let editors switch between form and preview. |
| 1024–1279px | 32px | Keep navigation beside the workspace. |
| 1280px and wider | 40px | Center the content and limit long reading lines. |

Use the [spacing scale](docs/designs/theme-reference.md#spacing) for padding and gaps. Comfortable is the baseline. Compact and Spacious change semantic spacing while the underlying 4px step stays fixed. Use smaller gaps inside a control and a larger gap between groups.

Prefer 44px touch targets for primary actions on mobile. Enlarge the hit area of compact toolbar controls on touch screens. Keep required actions reachable without hover. Test long content and dialogs at the narrowest supported width.

## Elevation & Depth

Use spacing and typography to establish hierarchy first. A raised surface should explain what belongs together or what sits above the current task.

- Keep ordinary rows and nested content flat. A card can provide the shared boundary for a group.
- Use the component's resting shadow for controls and cards. Give overlays enough separation to be readable over busy content.
- Reserve the strongest elevation for floating navigation and lightboxes. Avoid combining a wrapper shadow with a child's existing elevation.
- Use `Card type="glass"` for a flat blur and `type="liquid-glass"` for a refractive rim. Both work with `asChild`. Provide a legible fallback when blur or lens effects are unavailable.

A static card stays still. Give an actionable card a visible focus treatment and keep its nested controls independently reachable. See the [shadow rules](docs/designs/theme-reference.md#which-components-need-a-shadow).

## Shapes

Follow the active radius preset. Use related corner shapes for the control, its surface and the surrounding panel. Reserve pills for deliberate shapes such as tags and status chips. A theme change should preserve both the control's hit area and the clipping of its artwork.

Keep the focus ring outside the clipping layer. Check images and gradients at square and rounded extremes. Use the [radius mapping](docs/designs/theme-reference.md#shapes) when comparing a Figma frame with CSS.

## Motion

Use `{motion.state-change}` for local feedback and `{motion.surface-enter}` for a panel or dialog. A transition should make the change easier to follow without delaying input. Use `{motion.effect-motion}` for the default effect timing. Prefer opacity and transforms, and avoid moving an entire page of controls in sequence.

- Keep functional feedback visible when motion is disabled. A completed save, failed request or changed selection needs a readable state.
- Respect reduced motion and disabled transition or animation settings, including in nested previews. Remove decorative movement, parallax and autoplay when motion is disallowed.
- Enable continuous effects only where the experience calls for them and provide a pause control. Storybook's Effects showcase has its own playback control.
- On touch screens, omit pointer-dependent effects. Keyboard users must receive a visible focus state without moving a pointer.

Use the [effect recipes](docs/designs/theme-reference.md#effects-and-motion-variables) for timing, intensity and materials. Keep runtime coordinates and playback state in the renderer.

## Voice & Content Strategy

Write labels in sentence case. Name the action and its object when the context is ambiguous. Use “Save changes” for an edit and “Publish site” for an action that makes a site visible. Keep creator-authored content in the creator's voice.

Explain failures in terms of what happened, what was preserved and what the person can do next. For example, “Changes couldn't be saved. Your edits are still here. Try again.” Use that message only when the edits really are preserved.

## Components

Start with a shared component and its supported variants. Confirm its [public export](public-packages/ui/package.json), story and behavior at the same width and theme as the target. Keep routes, translations, permissions and persistence in the app. Add reusable behavior to the shared package.

| Need | Choose | Check |
| --- | --- | --- |
| Perform an action | [Button](docs/designs/component-recipes.md#button) | One clear primary action, visible pending state and no duplicate submission. |
| Navigate | [Text link](docs/designs/component-recipes.md#link) | A real destination and visible focus. |
| Offer a compact action | [Icon button](docs/designs/component-recipes.md#icon-button) | Accessible name, adequate hit area and contrast against each host. |
| Group related content | [Card](docs/designs/component-recipes.md#card) | One boundary, intentional interaction and independently usable nested actions. |
| Collect input | [Input or textarea](docs/designs/component-recipes.md#input-and-textarea) | Persistent label, associated help or error text and preserved values on failure. |
| Interrupt a task | [Dialog](docs/designs/component-recipes.md#dialog) | Initial focus, keyboard dismissal where allowed and focus restoration. |
| Build a creator page | [Section library](docs/designs/component-recipes.md#section-library) | Consistent rhythm, creator theme and responsive content order. |

### Figma UI handoff

For a Figma node, follow the [CLI workflow](.agents/skills/design-implementation/workflows/build-from-figma.md#inspect-and-generate). Use `figma inspect` for the baseline and review `figma tsx --explain` as a draft before coding. Verify [token mappings](.agents/skills/repo-ui-theme-audit/references/token-workflow.md#compare-figma-variables) separately. For published releases start with `pnpm figma:diff --ai`.

Match the master, variant, width, theme and state before judging a difference. Compare the story with a real consumer. Follow the [review workflow](docs/designs/ui-review.md#figma-ui-handoff) and record open differences and evidence with the owning task.

## Do's and Don'ts

- Do give each screen one clear heading and primary action.
- Do pair text with the foreground role for its surface.
- Do use [shared icons](public-packages/ui/src/icons) and public component variants.
- Do preserve visible focus, recovery actions and usable touch targets.
- Do keep navigation, translations and account decisions in the host.
- Don't hard-code palette values in screens.
- Don't stack shadows on ordinary rows or nested cards.
- Don't hide required actions behind hover.
- Don't let decorative motion override a user's preferences.
- Don't treat a token match as proof of rendered contrast.
