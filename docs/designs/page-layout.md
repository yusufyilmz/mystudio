# One page structure: `PageLayout`

Original design approved 2026-12-24. Updated for route layouts in DevStudio.

## Why

Every app should be built the same way: MyStudio's public pages, Studio, published sites, MyDevPortfolio, and later apps such as Mezatonline and a fitness app. The model is [magic-portfolio's root layout](https://github.com/once-ui-system/magic-portfolio/blob/main/src/app/layout.tsx): one place draws the document, providers, background, header, `<main>` and footer. Pages return content only.

## Goals

- One document per app and one shared page frame per route.
- Exactly one `<main>` on every page. No page or renderer draws its own.
- Header and footer are props. Leave one out and it is not drawn.

## Not goals

- No `variant="platform" | "studio"`.
- No new header or footer design.
- Mezatonline and the fitness app are not built here.

## Must never happen

- MyStudio's header or footer on a user's published site or custom domain.
- A Studio header showing stale account or site data after navigation.
- Two `<main>` elements on one page.

## Constraints

- `@mystudio/ui` is published and never imports `@internal/*`.
- A Next root layout does not re-render on client navigation.
- Page metadata stays in `page.tsx` and `layout.tsx`. Only JSON-LD can be a component.
- Removing the old layouts is a major release of `@mystudio/ui`, which is accepted.

## Layout ownership

Use `PageLayout` when the whole app has one layout. When routes need different navigation, keep `PageShell` at the root and use `PageFrame` in the route layouts. Both use the same landmarks and effects. Reserve parallel routes for independent navigation such as sign-in and chat dialogs.

## The component

```tsx
<PageProviders {...theme}>
  <PageLayout
    lang="en"                        // optional, defaults to "en"
    header={header}                  // optional
    footer={footer}                  // optional
    background={{ effect: "orbit", surface: "glass" }}
    foreground={{ scrollProgress: true, scrollToTop: true, pointerCircle: true, celebration: { burst } }}
    navigator={navigatorProps}       // or true
    companion={companion}            // optional
    structuredData={structuredData}
    className={htmlClasses}          // <html>
    bodyClassName={bodyClasses}      // <body>
    attributes={{ "data-accent": "cyan" }}
    mode="light"
    bootScript={themeScript}         // runs before first paint
    skipLabel="Skip to content"
  >
    {children}                       // inside the only <main id="page-content">
  </PageLayout>
</PageProviders>
```

`PageProviders` wraps `PageLayout`. Its `ToastProvider` renders open notifications into `document.body` through a portal so no element appears outside `<html>`.

`PageLayout` uses `PageShell` to render the document. They share the document settings, including the language, colour mode, boot script and structured data. `PageLayout` defaults to English. Pass `lang` explicitly when using `PageShell` directly.

`PageLayout`, `PageFrame`, `PageShell` and `PageMain` take `background?: BackgroundOptions` for the fixed backdrop. Put the base colour in `background.fill`, the finish in `background.surface` and any lighting, artwork or border in that same object.

`PageLayout` and `PageFrame` accept `foreground?: ForegroundOptions` from `@mystudio/ui/page-shell`. Group `pointerCircle`, `celebration`, `scrollProgress`, `scrollToTop` and `scrollButton` there. Keep `navigator` and `scrollVariant` on the frame. Pass section IDs to `scrollButton`. With `scrollToTop` the same button returns to the top at the last section.

For a panel, pass the same `foreground` object to `Background` or `SectionBackground`. Import `ForegroundOptions` from `@mystudio/ui/background` or `@mystudio/ui/page-shell`. Pointer rings and confetti stay inside the panel. Scroll controls track the nearest scrolling container, falling back to the page. Avoid adding the same controls twice for one container.

`scrollVariant` accepts `"reveal"`, `"sweep"`, `"staggered"`, `"parallax"` or an array such as `["staggered", "sweep"]`. The layout animates direct children of `main` and leaves the header and footer still. For individual sections, use `ScrollMotion` with `variant`. Read-only `Steps`, direct `TimelineItem` children of `Timeline` and the matching `ItemCollections` renderers stagger by default. Numbered markers and navigation buttons stay still. Pass `scrollVariant={false}` to disable their motion.

`main` is full width with no padding. Each page sets its own width. Studio's look is the default.

A single-surface app passes its header and footer directly. It needs no parallel routes.

## devstudio

```text
app/
  layout.tsx                                    PageProviders and PageShell
  (platform)/layout.tsx                         home, sign-in, legal pages and examples
    @auth/(.)login/page.tsx                     sign-in dialog
  (studio-internal)/studio/layout.tsx            Studio navigation, form styles and drafts
    @chat/(.)chat/page.tsx                      assistant sheet
    sites/[siteId]/layout.tsx                   active site navigation
  (studio-bare)/studio/layout.tsx                standalone chat and previews
  (studio)/[username]/layout.tsx                 public pages, with Studio layouts for edit and review
```

The Studio companion opens `/studio/chat` in the `@chat` slot. Direct visits, refreshes and native links from editors open the standalone chat. Both use the same authenticated profile loader. Back closes the panel. Unsent text and applied profile edits stay in the Studio layout until a full load.

The platform frame follows the active page segment. Published sites, portfolios and full-screen previews have no app navigation. The editor has a Studio header only. Review and workspace pages have both controls.

`StudioPage` keeps its title, back button and actions inside the frame.

## Verification

- Unit: one `<main>`, optional header and footer, skip link reaches `main`.
- Browser: home, to Studio, to a published site, checking the header at each step.
- Custom domain: no MyStudio header or footer.
- Build both apps, and run `pnpm verify` at the end.
