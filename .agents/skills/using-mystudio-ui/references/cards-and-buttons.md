# Cards and buttons

Read this to pick a card or button and its variants. Defaults are in **bold**. The installed package can be older than this file, so confirm a prop in its types.

## Choose a card

| Need | Use | Import |
| --- | --- | --- |
| A surface for any content | `Card` | `/card` |
| An article or media teaser, where the whole card can be a link | `CardContent` | `/card` |
| A project with images, a team and links | `CardProject` | `/card` |
| A saved item with artwork, status and actions | `CollectionCard` | `/card` |
| An even grid, a set that dims the others, or rows that open | `CardGroup` | `/card` |
| One number with a trend and a small chart | `MetricCard` | `/metric-card` |
| Details that open on hover, focus or tap | `RevealCard` | `/reveal-card` |
| Body text behind one button | `CardTextReveal` | `/card-text-reveal` |
| A title with a row of tool icons | `CardTools` | `/card-tools` |
| A template, page or app to pick | `CatalogItemCard` | `/catalog-card` |
| A card that is one section of a page | `SectionCard` | `/section-card` |
| A titled panel with an accent line on top | `Paper` | `/paper` |

## Card props

`Card` renders an `<article>` with an optional `h3` title. For another heading level, leave `title` out and supply the heading as a child. `CardOptions` includes [BackgroundOptions](sections-and-layout.md#where-to-pass-background-options). Pass those options directly to the card. It draws its own layers and does not inherit page artwork.

| Prop | Values | Use |
| --- | --- | --- |
| `type` | **default**, elevated, subtle, outline, ghost, glass, gradient | The surface. See the table below |
| `layout` | **stack**, plain, custom | `stack` adds padding and gap. `plain` and `custom` stay flush without a built-in heading. With a heading, plain has compact spacing and custom uses stack spacing. Custom keeps children directly on the surface |
| `title`, `description` | node | The heading and the line below it |
| `showDescription`, `showBody` | boolean | Set `false` to hide that part |
| `interaction` | **static**, lift | `lift` adds hover and focus styling. Use it only when the card can be activated |
| `appearance` | **default**, header, muted, subtle, none | Replaces the color and border that `type` set |
| `borderAccent` | top, right, bottom, left or an object | Use `{ position: "top", size: 4, gradient: "var(--primary)" }` to customize one edge |
| `pattern` | noise, dots, grid, diagonal, stripes, waves | Omit for no texture. Use `dots`, `grid` or `lines` for adjustable spacing |
| `gradient` | Named or custom gradient | Use `accent-glow` for a tinted wash from the top corner |
| `borderEffect` | **none**, gradient, beam, shine, luminous | `beam` moves one light along the edge |
| `hoverEffect` | **none**, glow, tilt, glow-and-tilt, spotlight | `spotlight` follows the pointer. Use hover feedback on actionable cards |
| `motion` | **none**, entrance, fade-in, float, pulse | Moves the whole card or background. Use `{ type: "entrance", delay: 200 }` for a delay in milliseconds. Use `animation` for artwork alone |
| `composition` | **none**, editorial, studio-glass, premium-beam, ambient-spotlight, iridescent-accent | Sets `effect`, `lighting`, `surface` and `borderEffect` together. Override any one independently |
| `asChild` | boolean | Applies styles and decorative layers to one child. Write the title and description inside that child |
| `foreground` | `{ pointerCircle?: boolean, celebration?: { burst: number, count?: number } }` | Keeps the ring and confetti inside the card, including an `asChild` link. Scroll controls belong on a background or page frame. |
| `allowOverflow` | boolean | Lets a popover pass the edge of a decorated card. Foreground effects remain clipped. |
| `fullWidth` | boolean | Fills the container |

| `type`         | Looks like                        | Use for                          |
| -------------- | --------------------------------- | -------------------------------- |
| `default`      | Card color, border, medium shadow | Most cards                       |
| `elevated`     | Larger shadow                     | The one card that leads          |
| `subtle`       | Muted fill                        | Secondary cards                  |
| `outline`      | Border, transparent fill          | Cards on a tinted background     |
| `ghost`        | No border, fill or shadow         | Grouping without a surface       |
| `glass`        | Tint and background blur          | Over an image or background only |
| `liquid-glass` | Refractive lens and lit rim       | Detailed artwork                 |
| `gradient`     | Primary to accent tint            | One promoted card                |

Cards use a top stroke except for ghost. Choose `type="glass"` for flat blur or `type="liquid-glass"` for the lens. Using `asChild` preserves the finish.

If the actions are buttons inside a card, keep the card static. For two cards side by side, use a grid and set each composition directly.

```tsx
import { Button } from "@mystudio/ui/button";
import { Card } from "@mystudio/ui/card";
import { CollectionGrid } from "@mystudio/ui/collection-grid";

export function Plans() {
  return (
    <CollectionGrid columns={2}>
      <Card composition="studio-glass" description="For one site." title="Starter">
        <Button href="/start" variant="outline">
          Start free
        </Button>
      </Card>
      <Card composition="premium-beam" description="For a whole studio." title="Studio">
        <Button href="/studio">Choose Studio</Button>
      </Card>
    </CollectionGrid>
  );
}
```

For confetti, set `foreground={{ celebration: { burst } }}` and increment `burst` after a successful action. Start at zero and show the result in text, including when motion is reduced. Foreground effects leave the card’s interaction unchanged.

When the whole card opens one destination, use a single link with a visible focus state. `interaction="lift"` adds feedback. The link supplies keyboard access and navigation. Keep other buttons and links outside it.

```tsx
import { Card } from "@mystudio/ui/card";
import { Link } from "@mystudio/ui/link";

export function GuideCard() {
  return (
    <Card asChild borderEffect="beam" foreground={{ pointerCircle: true }} interaction="lift">
      <Link href="/guides/publish">Publish your first site</Link>
    </Card>
  );
}
```

## Props of the other cards

| Component | Main props |
| --- | --- |
| `CardContent` | `layout` **stacked**, split, overlay; `embedded`; `size` sm, **md**, lg, xl; `tone` **semantic**, media; `treatment`; `overlay` **none**, light, medium, heavy, gradient; `media`, `hoverMedia`, `zoomMedia`, `title`, `description`, `author`, `metadata`, `href` |
| `CardProject` | `title`, `headingLevel` 2 or **3**, `media` **none**, single, carousel; `images`, `caseStudyHref`, `projectHref`, `team` with `showTeam`, `avatars` |
| `CollectionCard` | `title`, `media`, `content`, `metadata`, `status`, `actions`, `elevated`, `flush` |
| `CardGroup` | `group` **metrics**, focus (both take cards as children) or expandable (takes `items`); `defaultOpenId`, `reveal` |
| `MetricCard` | `label`, `value`, `change`, `trend` up, down, **flat**; `view` **regular**, compact; `series`, `revealChart` |
| `RevealCard` | `heading`, `subtitle`, `brief`, `details`, `media`; `mode` **standard**, rich, quiet; `expanded` with `onExpandedChange`, or `defaultExpanded`; `hints`, `shimmer` (on) |
| `CardTextReveal` | `title`, `children`, `defaultOpen` |
| `CardTools` | `title`, `description`, `tools` as `{ icon, label, href? }` |
| `CatalogItemCard` | `kind` app, content, page, template; `state` **default**, selected, unavailable; `title`, `summary`, `media`, `hoverMedia`, `zoomMedia`, `primaryAction`, `secondaryAction` |

Use `<CardContent embedded>` inside a Card that provides spacing and a surface. `CatalogItemCard` uses that option and shares `media`, `hoverMedia` and `zoomMedia` with CardContent. An alternate image takes precedence over zoom. A selected card uses a gradient edge. The primary action uses glass and shows its label by default. Preview uses an eye icon. Pass an action `icon` for an icon-only control and supply its `label` for the tooltip and accessible name.

Give `CardContent` a `media` image and optional `hoverMedia` to swap on pointer hover or keyboard focus. Use `href` to make the entire card a link. Keep essential information visible without hovering.

`CardContent` shows a scrim only with `layout="overlay"`. When copy sits on an image, set `overlay` and `tone="media"`, or the text can be unreadable. `RevealCard` shows `media` only in `rich` mode.

## Button

`Button` from `/button` renders a native button with `type="button"`, so a submit button needs `type="submit"`. With `href` it renders a link.

Actions and links share `ButtonOptions`. Import it, `ButtonSize` and `ButtonVariant` from `@mystudio/ui/button` when typing a wrapper. Square buttons and links default to `ghost` with a fill only on hover. They require `tooltip` or `aria-label`. An explicit `aria-label` takes precedence.

| Prop | Values | Use |
| --- | --- | --- |
| `variant` | **primary**, secondary, outline, glass, ghost, link, destructive | See the table below |
| `size` | xs 24px, sm 28px, **md** 32px, lg 36px, xl 40px, landing 48px or more | Use `landing` only on marketing pages |
| `size` for icons | icon-xs 24px, icon-sm 28px, icon-md 32px, icon-lg 36px, icon-xl 40px | Square controls with a label for screen readers |
| `startIcon`, `endIcon` | node | Icons beside the label |
| `tooltip` | string | Short hint on hover or keyboard focus for enabled buttons and links. Also supplies the accessible name for icon sizes. |
| `loading`, `loadingLabel` | boolean, text | Native actions only. Shows a progress bar and blocks clicks. Translate `loadingLabel` |
| `hoverEffect` | **none**, lift, glow, sweep | Hover and focus feedback |
| `effect` | **none**, aurora, shimmer, spotlight | A multicolored fill, single sweep or pointer spotlight |
| `borderEffect` | **none**, gradient, beam, shine, luminous | Decorate the edge independently of the face |
| `linkAs` | component | Your router's link. `href` can then be a URL object |

| `variant`              | Use for                                           |
| ---------------------- | ------------------------------------------------- |
| `primary`              | Main action with Signature shading                |
| `secondary`, `outline` | Soft fill or a frosted outline                    |
| `glass`                | Translucent buttons over images or gradients      |
| `ghost`                | Toolbars, icon controls and repeated row actions  |
| `link`                 | Text actions with a single gradient underline     |
| `destructive`          | Confirm deletion with `<Dialog variant="alert">`. |

For a custom layout, use `<Button unstyled>` and supply the styles. Add `href` for navigation.

```tsx
import { ActionGroup } from "@mystudio/ui/action-group";
import { Button } from "@mystudio/ui/button";
import { Trash2 } from "lucide-react";

export function EditorActions({ saving }: { saving: boolean }) {
  return (
    <ActionGroup>
      <Button loading={saving} loadingLabel="Saving" type="submit">
        Save
      </Button>
      <Button href="/preview" variant="outline">
        Preview
      </Button>
      <Button size="icon-md" tooltip="Delete page" variant="ghost">
        <Trash2 aria-hidden="true" />
      </Button>
    </ActionGroup>
  );
}
```

## Rules

- Use one primary button per view. Two compete, and neither leads.
- Pick a variant before adding classes. A class that sets color breaks in some themes.
- Decorate one card, not a grid of them. Keep one shadow level per surface.
- Do not nest a button or link inside a card that is itself a link.
- Give a card no click handler. Put a real link or button in it, so the keyboard reaches it.
