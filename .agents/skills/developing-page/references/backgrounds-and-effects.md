# Backgrounds and effects

Read this to add a background, light, scroll, pointer, navigator, celebration or marquee effect to a page or to the whole app.

## Pass settings or an element

Choose the owner first. Page settings draw a fixed layer, provider settings supply defaults, and a section takes an element.

| Where | `background` takes | Example |
| --- | --- | --- |
| `PageLayout`, `PageShell`, `PageFrame`, `PageMain`, `StudioPage` | `BackgroundOptions` | `background={{ effect: "orbit", dots: "fine" }}` |
| `PageProviders`, `ThemeProvider`, `ThemeScopeProvider` | Named `ThemeBackground` defaults | `background={{ preset: "studio-glass", border: "shine" }}` |
| `Section` | An element | `background={<SectionBackground className="h-full" effect="mesh" />}` |

`Card`, `Background` and `SectionBackground` take the fields of `BackgroundOptions` directly. `Background` inherits named provider defaults. `Card` draws its own decoration. `SectionBackground` also has a section-specific `preset`, such as `mesh`, and starts with a transparent fill.

Choose artwork such as orbit, halo and fold by name with `effect`. The `orbit-beam` effect draws three rings crossed by a beam.

```tsx
import { Background, type BackgroundOptions } from "@mystudio/ui/background";
import { Card } from "@mystudio/ui/card";
import { PageMain } from "@mystudio/ui/page-shell";

const backdrop = { effect: "orbit-beam", fill: "muted" } satisfies BackgroundOptions;

export function Overview() {
  return (
    <PageMain background={backdrop}>
      <Background effect="aurora" radius="lg">
        <h1>Overview</h1>
      </Background>
      <Card composition="studio-glass" surface="frosted" title="Recent work" />
    </PageMain>
  );
}
```

Keep content and HTML attributes outside `background`. The fixed layer accepts only the visual settings in `BackgroundOptions`.

## Choose the place

| It should appear | Put it in                                                                  |
| ---------------- | -------------------------------------------------------------------------- |
| On every page    | `background` on `PageLayout` or `PageShell`                                |
| By route         | `background` on the shared `PageFrame`                                     |
| On one page      | `PageMain` or `StudioPage` `background`, or the component inside that page |
| In one section   | `Section` `background`, or the component inside the section                |

Choose one fixed layer unless you intend to stack them. A `PageMain` background paints over the layout's backdrop. Set `fill: "transparent"` on the inner layer to let the outer one show through.

## Background settings

Every layer is optional and they combine. Start with one `effect` or one `gradient`.

| Setting | Values |
| --- | --- |
| `fill` | `default`, `primary`, `secondary`, `accent`, `card`, `muted`, `destructive`, `success`, `warning`, `info`, `popover`, `transparent` |
| `effect` | `aurora`, `mesh`, `orbs`, `grid`, `spotlight`, `waves`, `grain`, `milky-way`, `platform`, `login-orbit`, `eclipse`, `folded-light`, `portfolio-halo`, `home-orbit`, `orbit`, `orbit-beam`, `fold`, `halo` |
| `gradient` | `cosmic`, `primary`, `secondary`, `accent`, `rainbow`, `sunset`, `ocean`, `forest`, `fire`, `ice`, `earth`, `sky`, `platform` or an object such as `{ type: "linear", from: "accent", angle: 45 }` |
| `surface` | `none`, `glass`, `frosted`, `translucent`, `metallic`, `iridescent`, `floating`. A finish replaces the solid fill. |
| `pattern` | `noise`, `dots`, `grid`, `diagonal`, `stripes`, `waves` |
| `image` | `blobs`, `topo`, `constellation`, `triangles`, `circuit`, `rings` |
| `dots` | `fine`, `wide` or `{ size, radius, color, opacity }` |
| `grid` | `regular`, `wide` or `{ width, height, thickness, color, opacity }` |
| `lines` | `regular`, `wide` or `{ angle, size, thickness, color, opacity }` |
| `mask` | `fixed-spotlight`, `cursor-spotlight` or `{ cursor, x, y, radius }` |
| `animation` | `float`, `pulse`, `glow`, `spin`, `bounce`, `ping`, `wiggle` on the artwork. Use `motion` on a card to move the whole card. |
| `overlay` | `gradient`, `subtle`, `medium`, `strong`, `primary`, `accent`. It sits in front of the other layers, so use it to calm a busy background. |
| `blur` | `sm` to `3xl` |

The fixed backdrop ignores the pointer, so `cursor-spotlight` stays in the center. Apply `hoverEffect` only to a local interactive surface. For pointer tracking, rounded corners, shadows or scroll motion on a layer, render `Background` or `SectionBackground` in the content.

On `Background` and `SectionBackground`, move the three scroll controls into `foreground`. For example, use `<Background foreground={{ scrollToTop: true }} scrollVariant="reveal">…</Background>`. The pointer ring and confetti stay inside the background. Controls follow the nearest scrolling container. Keep `foreground` and `scrollVariant` outside `BackgroundOptions`.

## Surface effects

Keep the following options inside `background`, for example `background={{ composition: "studio-glass", lighting: "ambient" }}`. Pass them directly as props on `Card` or `Background`.

| Key | Values |
| --- | --- |
| `composition` | A ready mix: `editorial`, `studio-glass`, `premium-beam`, `ambient-spotlight`, `iridescent-accent` |
| `lighting` | `ambient`, `directional`, `accent`, `edge` |
| `surface` | The finish names above, such as `glass` or `frosted`. |
| `borderEffect` | `gradient`, `beam`, `reflective`, `shine`, `shimmer`. Most visible on a card or panel. |
| `hoverEffect` | `glow`, `tilt`, `glow-and-tilt`, `spotlight`. A spotlight follows the pointer, while `effect="spotlight"` draws fixed artwork. |
| `effect` | The same names as above |

Each of these keys accepts `none`. A composition sets artwork, lighting, finish and border. For example, `{ composition: "editorial", borderEffect: "none" }` keeps the aurora, ambient light and translucent finish. Omit `pattern` on a plain card to leave it untextured.

When moving older code, put the former layout `surface` fields inside `background`. Map `material` to `surface`, the old base color to `fill` and `customGradient` to `gradient`. Move a top-level `pointerCircle` or `pointer={{ circle: true }}` to `foreground={{ pointerCircle: true }}`.

## Scroll, pointer, navigator and celebration

Use `foreground` on `PageLayout` or `PageFrame` for page-wide effects. `Background` accepts the same `ForegroundOptions` locally. For one card, use `foreground={{ pointerCircle: true }}` or `foreground={{ celebration: { burst } }}` on `Card`. Cards accept these two effects only. Keep `navigator` on the frame for the section rail and pass `scrollVariant` directly for content motion.

| Effect | Layout, frame or background | Standalone component |
| --- | --- | --- |
| Reading progress bar | `foreground.scrollProgress` | `ScrollProgress` from `@mystudio/ui/scroll-progress` |
| Back to top | `foreground.scrollToTop` | `ScrollToTop` from `@mystudio/ui/scroll-to-top` |
| Next section button | `foreground.scrollButton` with an array of section IDs | `ScrollButton` from `@mystudio/ui/scroll-button` |
| Circle that follows the mouse | `foreground.pointerCircle` | `MouseCircle` from `@mystudio/ui/mouse-circle` |
| Rail of page sections | `navigator` or `navigator={{ items, label }}` on the layout or frame only | `Navigator` from `@mystudio/ui/navigator` |
| Confetti | `foreground.celebration` with `{ burst }` | `PaperBurst` from `@mystudio/ui/paper-burst` |

- Section ids belong to one page, so `ScrollButton` normally goes in the page.
- Use `foreground={{ scrollButton: sectionIds, scrollToTop: true }}` to turn the next button into a return arrow on the last section. Use a standalone control to customize its label, offset or bounce.
- Without `items`, the navigator lists each `section` or `[data-page-section]` in `main` that has its own `h1` or `h2`. It draws nothing for fewer than two. `getFallbackId` and `getItemLabel` are functions, so only a client component can pass them.
- Confetti runs each time `burst` changes, and `0` throws nothing. `PaperBurst` fills its parent, which must be positioned. Also say in text what happened.

```tsx
"use client";

import { useState } from "react";

import { Button } from "@mystudio/ui/button";
import { PaperBurst } from "@mystudio/ui/paper-burst";

export function PublishButton({ label }: { label: string }) {
  const [burst, setBurst] = useState(0);
  return (
    <div className="relative">
      <Button onClick={() => setBurst((count) => count + 1)}>{label}</Button>
      <PaperBurst burst={burst} />
    </div>
  );
}
```

## Effects that wrap content

`PageLayout` and `PageFrame` accept `scrollVariant` for direct children of `main`. On `Background`, parallax moves only the decorative layers. A staggered entrance animates its direct children. A plain reveal or sweep animates the whole surface. Use the same choices with `ScrollMotion` on a single element.

`Timeline` staggers direct `TimelineItem` children and `Steps` staggers read-only content by default. The timeline and numbered steps renderers in `ItemCollections` follow the same defaults. Markers and navigation buttons stay still. Override with `scrollVariant="sweep"`, combine with `scrollVariant={["staggered", "sweep"]}` or opt out with `scrollVariant={false}`.

| Component | Import | Use |
| --- | --- | --- |
| `Marquee` | `@mystudio/ui/marquee` | A looping strip of logos or words. Needs `label`. Items are drawn twice, so give them no ids. Takes `variant`, `direction`, `duration`, `fadeEdges`. |
| `ScrollMotion` | `@mystudio/ui/scroll-motion` | Use `variant="reveal"` for a rise, `"sweep"` for a wipe, `"staggered"` for direct children or `"parallax"` for movement. Combine with `variant={["sweep", "parallax"]}`. Sweep takes precedence over reveal. |
| `PointerDepth` | `@mystudio/ui/pointer-depth` | Tilts or pulls a card toward the mouse. `mode` is `tilt` or `magnetic`; `sheen` is `glare` or `foil`. |
| `ScrollProcess` | `@mystudio/ui/scroll-process` | Steps that advance while scrolling |
| `StatCounter`, `TypedPhrases` | `@mystudio/ui/stat-counter`, `@mystudio/ui/typed-phrases` | Numbers that count up, phrases that type themselves |

## Restraint and checks

- Use one leading effect per screen. Keep forms, tables and other working screens plain unless asked.
- The components handle reduced motion and the visitor's own effect settings. Do not add CSS animation of your own beside them.
- Check text contrast over the background in light and dark, then check with reduced motion and at a narrow width.
