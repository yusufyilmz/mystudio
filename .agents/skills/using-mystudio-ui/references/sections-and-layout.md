# Sections, layout and typography

Read this to compose a page band, arrange content or set text. Defaults are in **bold**. Paths are subpaths of `@mystudio/ui`. For the page frame, its header, width and effects use the `developing-page` skill.

## Contents

- [Build a section](#build-a-section)
- [Section parts](#section-parts)
- [Where to pass background options](#where-to-pass-background-options)
- [Page effects and structured data](#page-effects-and-structured-data)
- [Layout components](#layout-components)
- [Typography](#typography)
- [Rules](#rules)

## Build a section

`Section` renders its slots in this order: `background` (behind), `header`, `cover`, children, `footer`.

```tsx
import { Button } from "@mystudio/ui/button";
import { Card } from "@mystudio/ui/card";
import { CollectionGrid } from "@mystudio/ui/collection-grid";
import { Section } from "@mystudio/ui/section";
import { SectionBackground } from "@mystudio/ui/section-background";
import { SectionFooter } from "@mystudio/ui/section-footer";
import { SectionHeading } from "@mystudio/ui/section-heading";

export function Services() {
  return (
    <Section
      aria-labelledby="services-title"
      background={<SectionBackground className="absolute inset-0" preset="mesh" />}
      footer={
        <SectionFooter
          actions={<Button href="/contact">Get in touch</Button>}
          supportingText="Not sure where to start?"
        />
      }
      header={
        <SectionHeading
          description="Three ways to work together."
          eyebrow="Services"
          id="services-title"
          level={2}
          title="What we do"
        />
      }
    >
      <CollectionGrid>
        <Card description="Pages that load fast." title="Websites" />
        <Card description="One clear identity." title="Branding" />
        <Card description="Help after launch." title="Support" />
      </CollectionGrid>
    </Section>
  );
}
```

| `Section` `layout` | Width                                  | Use for                           |
| ------------------ | -------------------------------------- | --------------------------------- |
| **contained**      | 75rem, centered, padded                | Most sections                     |
| `compact`          | Full, less padding                     | Dense app screens                 |
| `reading`          | 47.5rem                                | Articles and long text            |
| `bleed`            | Full, most padding                     | Color bands and wide media        |
| `landing`          | `--landing-width` (1200px), 5rem below | Marketing pages                   |
| `custom`           | None                                   | The caller sets width and spacing |

`landing` sets no gap or top padding, so space its children yourself. Set `--landing-width` on an ancestor to change its width.

## Section parts

| Component | Import | Use | Main props |
| --- | --- | --- | --- |
| `SectionHeading` | `/section-heading` | A heading with optional supporting content and actions | `id`, `title` and `level` (1 to 3) are required. `eyebrow`, `description`, `accent`, `size`, `textEffect`, `stat`, `layout`, `actions`, `actionLayout` |
| `SectionContent` | `/section-content` | A column of blocks in reading order | Standard `div` props |
| `SectionFooter` | `/section-footer` | The next step | `supportingText`, `actions`, `links`, `showDivider` (on), `layout` **inline**, stacked |
| `SectionBackground` | `/section-background` | Decoration behind a section | `preset` aurora, editorial, grid, mesh, spotlight, **transparent** |
| `SectionCard` | `/section-card` | A `Card` in its own `<section>` | `Card` props except `layout` |
| `CollectionGrid` | `/collection-grid` | Equal columns | `columns` 1, 2, **3**, 4. Always one column on phones |
| `ContentGroup` | `/content-group` | Related blocks | `layout` **stack**, row, grid, split (1:2), masonry |
| `SectionSplitLayout` | `/split-layout` | Heading beside or above item cards | `label`, `items`, optional `sectionId` and `layout` **aside-left**, aside-right, stacked. The heading comes first on phones. Empty collections render nothing. |

Use `SectionHeading size="sm"` in compact spaces, `md` (default) for sections and `lg` for prominent titles. Choose `level` for the document outline. Set `layout="responsive"` to size the heading to its column or `layout="split"` to place the description beside the title when space allows. Add `accent` for a gradient second line and `stat` for a metric at any size.

Pass buttons or links in `actions`. The default `actionLayout="stacked"` places them below the heading. Use `inline` to place them beside the heading when space allows or `compact` for a full-width column of actions.

The package has more section views, such as `SectionFrame`, `SectionTabs`, `SectionAccordion`, `SectionCarousel` and `SectionCollection`. They have no public path, so an app cannot import them. Use these instead:

| Need | Use |
| --- | --- |
| Tabs, accordion or carousel from data | `ContentTabs` `/content-tabs`, `AccordionCollection` `/accordion-collection`, `ContentCarousel` `/content-carousel` |
| One list that can switch between views | `ItemCollections` `/item-collections` |
| A finished section for one subject | `/sections/…`. Search the [catalog](CATALOG.md) |

## Where to pass background options

Pick the component that owns the artwork. All fields in `BackgroundOptions` are optional.

| Owner | How to pass the settings |
| --- | --- |
| `Card`, `Background` or `SectionBackground` | Pass the options as individual props or spread the object. |
| `PageLayout`, `PageFrame`, `PageShell`, `PageMain` or `StudioPage` | Pass the object to `background`. The page draws a fixed, non-interactive layer. |
| `Section` | Pass an element such as `background={<SectionBackground effect="mesh" />}`. |
| `PageProviders`, `ThemeProvider` or `ThemeScopeProvider` | Supply [named defaults](theme.md#background-defaults) for nested backgrounds. |

```tsx
import { Background, type BackgroundOptions } from "@mystudio/ui/background";
import { Card } from "@mystudio/ui/card";
import { PageMain } from "@mystudio/ui/page-shell";

const artwork = { effect: "mesh", lighting: "ambient" } satisfies BackgroundOptions;

// Choose one placement for the artwork.
const panel = (
  <Background {...artwork} fill="muted">
    Overview
  </Background>
);
const card = <Card {...artwork} surface="glass" title="Overview" />;
const page = <PageMain background={artwork}>Overview</PageMain>;
```

Use `fill` for the base color, `surface` for a finish and `effect` for artwork. A `composition` supplies artwork, lighting, finish and border. For example, `composition="studio-glass" effect="none"` keeps the glass, lighting and border while removing the mesh. Omit a setting to keep its preset value. Use `gradient` for either a name or an object such as `{ type: "linear", from: "accent", to: "primary" }`.

## Page effects and structured data

Use `foreground` on `Background`, `SectionBackground`, `PageFrame` or `PageLayout` for `pointerCircle`, `celebration`, `scrollProgress`, `scrollButton` and `scrollToTop`. Import `ForegroundOptions` from `@mystudio/ui/background` or `@mystudio/ui/page-shell`. Keep `scrollVariant` separate. Only the page frame and layout accept `navigator`.

For a local panel, use `<Background effect="aurora" foreground={{ pointerCircle: true, scrollProgress: true }} scrollVariant="parallax">…</Background>`. The ring and confetti stay inside the panel. Scroll controls follow the nearest scrolling container. Keep `foreground` separate from `BackgroundOptions`. [Card](cards-and-buttons.md#card-props) accepts only `pointerCircle` and `celebration` in its `foreground`.

```tsx
import type { ReactNode } from "react";
import { type ForegroundOptions, PageFrame } from "@mystudio/ui/page-shell";

const controls = { scrollProgress: true, scrollToTop: true } satisfies ForegroundOptions;

export function GuideFrame({ children }: { children: ReactNode }) {
  return (
    <PageFrame foreground={controls} navigator scrollVariant="reveal">
      {children}
    </PageFrame>
  );
}
```

Pass a complete JSON-LD object or array to `structuredData` on `PageLayout` or `PageShell`. The document preserves it and omits the script in `embed` mode. For a separate schema, `JsonLd` from `@mystudio/ui/seo` adds a default `https://schema.org` context to an object. Use `<JsonLd data={data} preserveContext />` to skip that default. Arrays keep their entries unchanged. Emit each schema once.

## Layout components

| Component | Import | Use | Main props |
| --- | --- | --- | --- |
| `Flex` | `/flex` | A row or column with theme gaps | `direction`, `gap` and `padding` none to xl, `align`, `justify`, `center`, `wrap`, `background`, `border`, `radius`, `shadow`, `as` |
| `Paper` | `/paper` | A titled panel | `title`, `titleLevel` 2 to 6, `showAccent` (on), `enhancedSurface`, `glass`, `highlight` |
| `AspectRatio` | `/aspect-ratio` | Media that must not shift the page | `ratio` 16:9, 4:3, 1:1 |
| `ScrollArea` | `/scroll-area` | A region that scrolls vertically | `viewportLabel`. Set a height with `className` |
| `Separator` | `/separator` | A line between groups | `orientation`, `decorative` (on). Set `false` when it separates distinct content |
| `Resizable` | `/resizable` | Two panels with a draggable divider | `first`, `second` and `handleLabel` are required. `orientation`, `split`, `onLayoutChange` |
| `Background` | `/background` | Decoration around local content | `BackgroundOptions`, `foreground`, `radius`, `shadow`, `scrollVariant` |
| `PageLayout` | `/page-shell` | One document and frame | `lang` defaults to `en`, `header`, `footer`, `background`, `foreground`, `structuredData` |
| `PageShell`, `PageFrame` | `/page-shell` | One root document with different route layouts | `lang` and `structuredData` on the shell, `header`, `footer`, `skipLabel` and `foreground` on the frame |
| `PageMain` | `/page-shell` | A content column inside the existing `main` | `width`, `background` |
| `StudioPage` | `/studio` | One app screen with its heading | `title`, `description`, `back`, `actions`, `width`, `background` |
| `PageHeader`, `PageFooter` | `/header`, `/footer` | The site's header and footer | See the `developing-page` skill |
| `ViewState` | `/view-state` | A custom message in a static Card with a SectionHeading | `title`, `description`, `eyebrow`, `icon`, `layout`, `level`, `headingSize`, `type`, `effect`, `actions` |
| `PageState` | `/page-state` | A localized preset built on ViewState | `variant` is required. Override any ViewState default. |
| `Toolbar` | `/toolbar` | Icon actions, page editing or preview settings | Use `label` and/or `icon` with `actions`, or supply custom children. Use `variant="editor"` with `pageName`, or `variant="preview"` with `device`, `appearance` and their change handlers. |

Use `<PageState variant="not-found" />` directly in the frame. `loading`, `load-error`, `no-access`, `session-expired` and `unavailable` also fill the page. `offline` and `no-results` default to `inline`. Use `standalone` for a full viewport or `panel` in a column. Local layouts default to h3, full pages to h1. Override the rank with `level` and the size with `headingSize`.

Use `<PageState variant="loading" />` for localized loading or `<ViewState loading title={labels.loading} />` for custom copy. Both use Card’s skeleton and keep the heading visible. Actions return when loading ends. Omit additional skeletons and live regions.

For a collection with no items, use `<ViewState layout="stack" type="ghost" title={labels.empty} actions={addButton} />` directly. The optional icon, text and actions stay in a column at every width. For a filtered list with no matches, use `<PageState variant="no-results" actions={clearFiltersButton} />`.

Set `messages.ui.pageState` on the locale provider using keys such as `notFoundTitle`, `notFoundDescription` and `notFoundEyebrow`. Explicit copy overrides translations. Supply app-owned links and buttons in `actions`. For a custom state use `<ViewState title={labels.sent} type="glass" effect="aurora" />`.

`Paper` renders its title as plain text until you set `titleLevel`.

For the default toolbar, supply each action with an `id`, a `label` for the tooltip, an `icon` and an `onClick` handler. Pass `tabs` with `id`, `label`, `current` and `onClick` for centered navigation below the actions. Name the row with `tabsLabel`. Set `separator` to draw a line between rows. The editor variant also accepts `separator` above its pages.

Use `ToolbarItem` for navigation and choices inside `Toolbar`. Use `Button` for commands. Choose `Flex` for a plain row, `CollectionGrid` for equal items, `ContentGroup` for blocks in a section and `SectionSplitLayout` for a heading beside a list of cards. Plain Tailwind classes are fine for a one-off arrangement.

## Typography

| Component | Import | Use |
| --- | --- | --- |
| `PageHeading` | `/page-heading` | A large homepage heading with optional breadcrumb and actions |
| `SectionHeading` | `/section-heading` | An app page or section heading |
| `Typography` | `/typography` | Any other text |
| `Heading1` to `Heading6`, `Body1`, `Body2`, `Lead`, `Caption`, `Muted` | `/typography` | Short names for one `Typography` variant |
| `Eyebrow` | `/eyebrow` | The small label above a title. `as` **p**, span |
| `ContentText` | `/content-text` | A plain title, body and closing line. All strings |

**PageHeading.** Use this for a large homepage title. Set `heading.level` to 1 for the page’s h1. The default is 2. Add `heading.eyebrow` and `heading.description` for supporting copy. Omit `heading` to show only breadcrumbs, custom content and actions. For an app page, use `SectionHeading` with `level={1}` and a unique `id`.

Use `heading.accent` for a static second line or pass `phrases` to type a list in its place. With multiple phrases a pause button sits beside the actions. Supply `phraseLabels` for localized play and pause labels. Reduced motion keeps the first phrase visible.

`textEffect` on both headings is **none**, gradient or glint. It paints the `accent` line, or the title when there is none.

**Typography.** `variant` sets the look and the element: `h1` to `h6` and `code` render their own tag, the rest render `p`. Use `as` when the look and the element differ.

| Prop | Values |
| --- | --- |
| `variant` | h1 to h6, lead, large, subtitle1, subtitle2, **body1**, body2, small, caption, overline, muted, code, success, info, warning, destructive, inherit |
| `color` | default, muted, primary, secondary, accent, card, popover, success, info, warning, destructive |
| `weight` | thin to black |
| `align`, `transform`, `decoration` | The CSS values |
| `truncate` | **none**, truncate (one line), truncate-2 to truncate-5 (lines) |

`inherit` adds no size, color or weight, so use it when the parent sets them.

```tsx
import { PageHeading } from "@mystudio/ui/page-heading";
import { Typography } from "@mystudio/ui/typography";

export function Intro() {
  return (
    <>
      <PageHeading heading={{ accent: "Make it yours.", level: 1, title: "Build your site" }} />
      <Typography as="h2" variant="h4">
        Recent projects
      </Typography>
      <Typography color="muted" truncate="truncate-2" variant="body2">
        A short summary that stops after two lines.
      </Typography>
    </>
  );
}
```

## Rules

- Pass the heading's `id` to `aria-labelledby` on `Section`. Without it, the section is not a named landmark.
- Do not nest a `Section` in a `Section`. Group blocks with `SectionContent` or `ContentGroup`.
- Follow the heading order. Change the size with `variant`, not with the level.
- Set spacing with the `gap-*` and `p-*` token names (`xs`, `s`, `sm`, `md`, `lg`, `xl`), so the spacing setting of the theme applies.
