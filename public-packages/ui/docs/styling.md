# Styling and themes

## Load the foundation

Use the Tailwind CSS 4 integration for your build tool. In Next.js, configure `@tailwindcss/postcss`. In Vite, use `@tailwindcss/vite`. Import the UI foundation once in the stylesheet loaded by your root layout.

```css
@import "@mystudio/ui/foundation.css";
```

The [foundation](../src/styles/foundation.css) loads Tailwind, tokens, surfaces and utilities. Its `@source` includes the package’s own components. If a folder of app code is outside Tailwind’s scan, add a separate `@source` path relative to your stylesheet. For example, use `@source "..";` in `src/styles/globals.css` to include `src`.

| Optional import | When to use it |
| --- | --- |
| `@mystudio/ui/browser-base.css` | Adopt the library’s browser defaults. |
| `@mystudio/ui/document.css` | Adopt the library’s document layout and scrolling rules. |
| `cn` from `@mystudio/ui/cn` | Merge classes so a caller can override density and text utilities. This helper loads no CSS. |

Components import their own custom styles. Keep their CSS imports in the consuming build. If the component renders without its custom classes, check the stylesheet import. If a utility is missing, check source discovery and the class spelling.

## Choose a theme

Set `data-theme` and `data-mode` on the document root for global defaults. For example, `<html data-theme="platform" data-mode="light">` selects the light platform palette. Resolve a system preference to light or dark in the app. Add `data-brand` for a color override.

Use `ThemeScopeProvider` from `@mystudio/ui/theme/providers` when a preview needs a different appearance. It writes attributes on its own element. Omitted values inherit from the surrounding scope. A child scope can change density without changing the document or a neighboring preview.

```tsx
import type { ReactNode } from "react";

import { ThemeScopeProvider } from "@mystudio/ui/theme/providers";

export function PaperPreview({ children }: { children: ReactNode }) {
  return (
    <ThemeScopeProvider theme="paper" mode="light" appearance={{ spacing: "compact" }}>
      <div className="grid gap-md rounded-lg bg-card p-md text-card-foreground">{children}</div>
    </ThemeScopeProvider>
  );
}
```

For available choices, see the [scope props](../src/theme/providers/theme-scope/types.ts) and [appearance options](../src/theme/variables/options.ts). Use semantic pairs such as `bg-primary text-primary-foreground`. Use `text-destructive-text` for readable validation messages and `text-destructive` for accents.

## Background defaults

Pass `background` to `ThemeProvider` for document defaults or to `ThemeScopeProvider` for a region. A `Background` inside the provider draws the layers. Its own props take priority. Use `isolated` to start a preview without inherited defaults.

```tsx
import { Background } from "@mystudio/ui/background";
import { ThemeScopeProvider } from "@mystudio/ui/theme/providers";

export function BackgroundPreview() {
  return (
    <ThemeScopeProvider background={{ effect: "aurora", fill: "card", gradient: "ocean" }}>
      <Background>With aurora</Background>
      <Background effect="none">Same fill and gradient without aurora</Background>
    </ThemeScopeProvider>
  );
}
```

The provider writes `data-effect`, `data-fill` and `data-bg-gradient` in this example. Animation, blur, border, gradient, lighting and surface use `data-bg-*` to keep existing theme controls and CSS recipes independent. Use the [setting names](../src/theme/variables/background-settings.ts) with `appearance` or `setAppearanceVariables`. Saved choices override document defaults. Pass custom gradients and layer measurements directly to `Background`.

## Token ownership and precedence

| Decision | Owner | Example |
| --- | --- | --- |
| Palette or measurement | [Foundation token sources](../tokens/README.md#edit-authored-values) and CSS recipes | Named palette colors, density and timing steps |
| Purpose and contrast | Semantic pair or Tailwind mapping | Use `bg-primary text-primary-foreground` together. Give optional palette roles a fallback in the mapping. |
| User preference | Typed appearance options | Use `effect-pattern-opacity` or `effect-motion-tilt`. Clear the key to inherit. Keep motion permissions out of inline styles. |
| Component default | [Artwork tokens](../tokens/source/artwork.tokens.json) and [CSS presets](../src/styles/tokens/effects/presets.css) | A card grid starts at 35% and a background grid at 9%. Both use a 20px tile. |
| Instance state | Component | Keep measured coordinates, artwork geometry, keyframes and pause state local. |

Use the narrowest owner that can express the decision. Set a recipe default on a containing element to customize one subtree. Explicit appearance choices map to recipes at their scope. Inline instance options such as a positive Marquee `duration` in seconds win over inherited defaults. A zero duration multiplier, blocked motion or reduced motion still takes priority.

```tsx
import { Background } from "@mystudio/ui/background";
import { Marquee } from "@mystudio/ui/marquee";
import { ThemeScopeProvider } from "@mystudio/ui/theme/providers";

export function Services() {
  return (
    <ThemeScopeProvider
      appearance={{ "effect-pattern-size": "32px", "effect-pattern-opacity": "15%" }}
      className="[--marquee-duration:27s] [--marquee-fade-size:6%]"
    >
      <Background pattern="grid">
        <Marquee label="Services" fadeEdges>
          <span>Design</span>
          <span>Development</span>
        </Marquee>
      </Background>
    </ThemeScopeProvider>
  );
}
```

Use the typed settings for values that must travel to a detached portal. Custom CSS on an ancestor follows DOM inheritance. Set bespoke variables on the portal container too if it mounts elsewhere. A local duration of zero is an invalid Marquee prop. Choose `effect-allow-continuous="0"` in appearance to show a wrapped, static list.

## Check a host integration

- Switch between light and dark, then try another brand. Check text, disabled controls and keyboard focus.
- Change density and verify spacing. The named utilities include `gap-md`. For an axis-specific gap, use `gap-x-(--spacing-lg)`.
- Put a light preview inside a dark page and check that sibling colors stay unchanged.
- Test reduced motion, narrow screens and long translated labels. Verify the app restores preferences on reload if it promises persistence.
