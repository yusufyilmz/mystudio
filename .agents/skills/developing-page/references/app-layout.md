# Set up the app layout

Read this to create or change an app's root layout: `PageProviders`, `PageLayout`, header, footer and page effects. For what goes into `background` and the effect props, read [backgrounds and effects](backgrounds-and-effects.md).

Confirm that the installed `@mystudio/ui` has these props. A skill can be newer than the package.

## Contents

- [The layers](#the-layers)
- [PageProviders](#pageproviders)
- [PageLayout props](#pagelayout-props)
- [Page states](#page-states)
- [Header and footer](#header-and-footer)
- [A complete example](#a-complete-example)
- [Traps](#traps)

## The layers

```text
app/layout.tsx        server: reads cookies, locale and account
  PageProviders       the app passes locale, messages and the theme store to the shared provider
    PageLayout        html, body, skip link, header, main, footer, effects
      page.tsx        StudioPage or PageMain with the content
```

Render `PageLayout` directly in `app/layout.tsx` when its props come from the server. Add an `AppLayout` client component between them only when the frame needs a hook, such as `usePathname`, or passes a function, such as the navigator's `getFallbackId`.

When only the active link or background changes, keep the same frame and update its props. For route-specific navigation, render `PageProviders` around a root `PageShell` and put one `PageFrame` in the active route layout. Import all three from `@mystudio/ui/page-shell`. `PageShell` owns `html` and `body`. Give `PageFrame` the header, footer, skip label and any controls for that route. `PageMain` sits inside the frame's `main`. Never nest `PageLayout` or `PageFrame` in that landmark. Even `PageLayout embed` renders a frame with `main#page-content`. Use it for an isolated preview. For a themed panel use `ThemeScopeProvider`.

## PageProviders

`PageProviders` supplies the theme, locale, translations and notifications. It can also set icon defaults and provide storage for the companion. Its `ToastProvider` shows notifications automatically. Do not add a separate `ToastViewport`.

| Prop | Use |
| --- | --- |
| `store` | Required. The app's one store from `createThemeStore({ storageKey, version })`. |
| `defaultMode` | Required. `light`, `dark` or `system`, until the visitor chooses. |
| `defaultTheme` | Theme until the visitor chooses. `null` removes `data-theme`; leaving it out keeps what the document has. |
| `accent`, `defaultIconColor` | Defaults for those two settings. |
| `brandReplacesTheme` | A chosen brand without a chosen theme removes `data-theme`, so the brand's colors apply. |
| `background` | Named defaults for descendant backgrounds. Use `preset` and `border` here. Set `background` on the layout to draw the fixed layer. |
| `defaultPointerEffects` | `false` hides pointer effects, such as the mouse circle, until the visitor allows them. |
| `resetMode` | The mode that resetting the appearance returns to. |
| `portfolioTheme` | A portfolio theme for this route. |
| `locale`, `messages` | Interface language and its catalog. Omit both to inherit them. Changing the language without a catalog uses English labels. |
| `icons` | Default `size` and `strokeWidth` of every Lucide icon. |
| `companionLayout` | Supply storage for companion position and size only when the app needs it. Omit to inherit host storage. |

Wrap it once per app in a `"use client"` file, because the store cannot cross from the server. Pass `locale` and `messages` directly to `PageProviders`. It includes `LocaleProvider`. Shared controls read `messages.appearance` with English defaults. Put app data such as a request around `children` inside `PageProviders`. Do not add a second `ToastProvider` or `ThemeProvider`.

## PageLayout props

Only `children` is required. `PageLayout` uses `PageShell` to render the document and `PageFrame` to render its contents. `PageShell` requires `lang` when used directly. The document settings below are shared except for `theme`, `brand` and `appearance`, which `PageLayout` resolves into document attributes. `embed` keeps the host document and scopes the layout theme to a `div`.

**Document**

| Prop | Use |
| --- | --- |
| `lang` | Language of the page's words. Default `en`. |
| `mode` | `light` or `dark` for the first paint. Default `light`. Resolve `system` before passing it. |
| `theme` | Interface theme, with the font, corners and spacing it brings. |
| `brand` | A brand palette over the theme. |
| `appearance` | Single choices over the theme, such as `{ font: "serif", radius: "pill" }`. |
| `attributes` | The app's own `data-*` selectors on `html`. `undefined` values are left out. |
| `className` | Classes on `html`. |
| `bodyClassName` | Classes on `body`, such as font variables. Replaces the default `bg-background text-foreground`. |
| `style` | Inline styles and `--*` variables on `html`. |
| `bootScript` | Trusted script that runs before first paint to restore a saved theme. Build it with `themeBootstrapScript` and escape `<`. |
| `structuredData` | A complete JSON-LD object or array. Include any required `@context`. Pass data directly, without calling `JSON.stringify`. |
| `embed` | Draws a `div` instead of `html` and `body`, for Storybook and other hosts. `bootScript` and `structuredData` are then not drawn. |

`PageShell` renders `structuredData` once through `JsonLd` with `preserveContext`. It escapes `<` and keeps the supplied context and array structure. For a route that owns its own schema, use `SiteSchema`, `ArticleSchema` or `JsonLd` from `@mystudio/ui/seo` there. Avoid emitting the same data in both places. `PageProviders` handles context for React components and emits no schema.

**Frame**

| Prop | Use |
| --- | --- |
| `children` | The page. It goes in the one `main`. |
| `header` | Any node above `main`, usually `PageHeader`. |
| `footer` | Any node below `main`, usually `PageFooter`. It also makes `main` at least one screen tall. |
| `companion` | A floating helper outside `main`, such as an assistant launcher. |
| `skipLabel` | Translated words of the skip link. |

**Frame effects**

Pass `foreground` as one `ForegroundOptions` object from `@mystudio/ui/page-shell` on `PageLayout` or `PageFrame`. Keep `navigator` and `scrollVariant` alongside it. `PageShell` and `PageMain` also accept `background`.

| Prop | Takes |
| --- | --- |
| `background` | `BackgroundOptions` for the fixed backdrop, such as `{ effect: "orbit", surface: "glass", lighting: "ambient" }` |
| `foreground.scrollProgress` | Show the reading progress bar |
| `foreground.scrollButton` | An array of section IDs |
| `foreground.scrollToTop` | Show a return button, or reuse the next button on the last section |
| `scrollVariant` | Animate direct children of main with `"reveal"`, `"sweep"`, `"staggered"`, `"parallax"` or an array of these |
| `foreground.pointerCircle` | Show a ring that follows the mouse |
| `navigator` | `true`, or `{ items, label, getItemLabel, getFallbackId, selector, headingSelector }` |
| `foreground.celebration` | `{ burst, count }` with optional `count`. Change `burst` to a new nonzero value to trigger confetti. |

## Page states

Check that the installed UI package exports both components. Use `PageState` for a known state with localized defaults. Use `ViewState` for a custom message that needs its own title, artwork or action.

```tsx
import { Button } from "@mystudio/ui/button";
import { PageState } from "@mystudio/ui/page-state";
import { ViewState } from "@mystudio/ui/view-state";

// Return the preset directly from a missing route.
<PageState variant="not-found" />;
<PageState variant="loading" />;
<ViewState loading layout="stack" title={labels.loading} />;

// Retry one panel without replacing the rest of the page.
<PageState
  actions={<Button onClick={retry}>{labels.tryAgain}</Button>}
  layout="panel"
  title={labels.activityFailed}
  variant="load-error"
/>;

// A custom message below the page heading.
<ViewState
  description={labels.checkInbox}
  effect="aurora"
  layout="panel"
  level={2}
  title={labels.invitationSent}
  type="glass"
/>;
```

| Layout | When to use it | Defaults |
| --- | --- | --- |
| `page` | Replaces the route inside a frame. Fills the width and remaining height. | h1, centered heading, cinematic for `not-found` |
| `standalone` | A screen that needs at least one viewport of height without site navigation. | h1 |
| `panel` | A compact message in a column or sidebar. | h3, compact heading |
| `inline` | A row above existing content or inside a list. | h3, compact heading |
| `stack` | A full-width local message at natural height. The icon, copy and actions stay in a column aligned to the start. | h3, compact heading |

Return a whole-route fallback directly inside the existing frame. Omit the usual `PageMain`, `StudioPage` or `Section` wrapper. The frame supplies the only `main` and skip target. Test a short message with the footer visible and a long translation with reachable actions.

- The loading preset and `ViewState loading` use Card’s skeleton. Keep the localized heading and description visible. Card hides actions until ready. Avoid extra live regions and skeletons.
- `PageState` needs only `variant`. `loading`, `load-error`, `not-found`, `unavailable`, `no-access` and `session-expired` default to `page`. In Next.js use `loading.tsx`, `error.tsx` and `not-found.tsx` for the matching route cases. Keep access decisions on the server and private details out of messages.
- `offline` and `no-results` default to `inline`. Keep cached results visible and offer to clear filters for an empty search.
- For a collection with no items yet, render `<ViewState layout="stack" type="ghost" title={labels.empty} actions={addButton} />` directly. Keep the title and optional description in the feature’s translations. Omit the action if the user cannot add an item.
- Both components use a static `Card` and `SectionHeading`. Pass `type`, `effect`, `appearance`, `headingSize` and `textEffect` directly. Use `level={2}` below an h1. The visual style does not set the heading rank.
- Put translations in `messages.ui.pageState` on the locale provider. Keys combine the camelCase variant with `Title`, `Description` or `Eyebrow`, such as `notFoundTitle`. Missing keys use English. Explicit props win. Use `icon={null}` to hide the icon.
- Supply links and buttons in `actions`. The app owns retry handlers and destinations. `load-error` and `unavailable` announce alerts. Other presets announce status. `<ViewState loading title={labels.loading} />` announces status by default. Other custom messages stay silent unless you set `announcement`. Keep actions outside the live message.

## Header and footer

Both props take a finished element, so the app decides what is in them.

- **Same on every page:** pass the element from the root layout.
- **Different by route** — Use `PageShell` inside the root providers and render `PageFrame` in the relevant route layout. Pass the header and footer there. Use the active segment for changes within a layout that stays mounted.
- **None** — Omit the header and footer props.

`PageHeader` from `@mystudio/ui/header` requires `brand`. Pass `navigation` with a `label` and `items` for direct links or dropdowns. A dropdown has a `label`, `links` and an optional `panel` for custom content. The drawer uses the same links unless you set `navigation.mobile.groups`. Set `navigation.position` for alignment and `navigation.action` for the final underlined link. Set `linkAs` on individual links. Pass `onSearch`, `language` and `theme` directly to `PageHeader`. For visitors pass `signIn={{ href: "/login", label: "Sign in" }}`. Omit it on the login screen. For members pass `signedIn` and `profileMenu` with dropdown props or a menu element. Keep session checks, language saving and sign-out in the app.

Set `inlineOnWide` on a group to show its links directly from the `xl` breakpoint. Use `shortLabel` for space in the bar. The dropdown and drawer use the full labels. Use `searchForm` for native GET search in a popover. The app supplies the destination and initial query. Set `messages.ui.headerSearch.search` and `messages.ui.headerSearch.field` in the locale catalog for the search control and its query field. Use `onSearch` for a callback-driven inline search.

`PageFooter` from `@mystudio/ui/footer` requires `brand` and takes `groups`, `description`, `credit`, `action`, `language` and `settings`. Its `variant="platform"` brings MyStudio's own brand and words, so other apps leave it out. Use `surface="themed"` for the palette's footer colors and `contentClassName` to align the inner column with the page. A compact `LanguageSelector` with `variant="ghost"` works on a colored surface.

## A complete example

The client wrapper:

```tsx
"use client";

import type { ReactNode } from "react";

import { PageProviders } from "@mystudio/ui/page-shell";
import { createThemeStore } from "@mystudio/ui/theme/providers";

const themeStore = createThemeStore({ storageKey: "acme:theme", version: 1 });

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PageProviders defaultMode="light" defaultTheme="paper" store={themeStore}>
      {children}
    </PageProviders>
  );
}
```

The root layout, on the server:

```tsx
import type { ReactNode } from "react";

import { Brand } from "@mystudio/ui/brand";
import { Button } from "@mystudio/ui/button";
import { PageFooter } from "@mystudio/ui/footer";
import { PageHeader } from "@mystudio/ui/header";
import { PageLayout } from "@mystudio/ui/page-shell";

import { AppProviders } from "./AppProviders";

const links = [
  { href: "/work", label: "Work" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({ children }: { children: ReactNode }) {
  const brand = <Brand aria-label="Acme" href="/" />;
  return (
    <AppProviders>
      <PageLayout
        background={{ dots: "fine", effect: "aurora" }}
        footer={<PageFooter brand={brand} groups={[{ links, title: "Pages" }]} />}
        foreground={{ pointerCircle: true, scrollProgress: true, scrollToTop: true }}
        header={
          <PageHeader
            actions={<Button href="/contact">Start a project</Button>}
            brand={brand}
            navigation={{ items: links, label: "Main navigation", mobile: { label: "Open menu" } }}
          />
        }
        skipLabel="Skip to content"
        theme="paper"
      >
        {children}
      </PageLayout>
    </AppProviders>
  );
}
```

## Traps

- **Theme in two places.** `PageLayout` writes the server's first paint and `PageProviders` applies the theme after load. Give both the same theme and mode, or the page changes color when it loads.
- **Saved themes flash.** Without a `bootScript` or a cookie read on the server, a returning visitor sees the default first. The script's `storageKey` and `version` must match the store.
- **Backdrop color and finish.** Use `background.fill` for a color such as `card` and `background.surface` for a finish such as `glass`.
- **Values that change after load.** `foreground.celebration.burst` needs state, so either the frame is a client component or the page draws `PaperBurst` itself.
- **The root layout stays mounted.** It does not run again on client navigation. Read the URL with `usePathname` in a client `AppLayout`, or put a decoration for one page in that page.
- **One frame per page.** Use either `PageLayout` alone or `PageShell` with a nested `PageFrame`. The latter keeps one document across route layouts.
