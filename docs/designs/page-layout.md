# One page structure: `PageLayout`

Original design approved 2026-12-24. Updated for route layouts in DevStudio.

## Layout ownership

Choose the frame based on whether navigation changes between routes. In both cases the frame owns the skip link and the only `<main>`. Pages supply content and set its width.

| App structure | Root layout | Route layout | Example |
| --- | --- | --- | --- |
| The same navigation across the app | Wrap `PageLayout` in `PageProviders`. Pass the header and footer once. | Return the page content inside the existing frame. | [DevPortfolio root](../../apps/devportfolio/src/app/layout.tsx) |
| Different navigation for public pages, the editor and published sites | Keep the document and providers in [AppLayout](../../apps/devstudio/src/components/layout/AppLayout.tsx) with `PageShell`. | Use [RouteFrame](../../apps/devstudio/src/components/layout/RouteFrame.tsx) to supply `PageFrame` with the current header and footer. | [DevStudio route map](#devstudio) |

### Check a new route

- Follow the route from the root to the page. A [PageLayout](../../public-packages/ui/src/layout/page-shell/PageLayout.tsx) already includes a shell and frame. Nesting another frame duplicates landmarks.
- Omit the platform header and footer on published sites, custom domains and full-screen previews. Keep host-specific navigation and account data in the app. The public package cannot depend on `@internal/*`.
- Navigate between accounts or sites without a full reload and check the active title and navigation. The root layout persists across client navigation.
- Reserve parallel routes for independent navigation such as sign-in and chat dialogs. Keep metadata in `page.tsx` or `layout.tsx`. JSON-LD may live in a component.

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
