# Shared UI

## When to read

Find a reusable React component, load its styles or check how it works across themes.

`@mystudio/ui` supplies React components and theme styles. Your app supplies routes, translations, session state and storage. To change the package itself, start with the [UI maintainer guide](docs/README.md).

| Task | Start here |
| --- | --- |
| Install the package in an app | [Next.js setup](#use-it-in-a-nextjs-app) and [npm example](docs/npm.md) |
| Find an existing control, story or public import | [Component catalog](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index) and [package exports](package.json) |
| Load CSS, diagnose missing utilities or scope a preview theme | [Styling and themes](docs/styling.md) |
| Compare a story with its Figma master or check Code Connect | [Storybook and Code Connect](docs/storybook.md) |
| Build a reusable section or edit a saved page | [Section primitives](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#sections) and [PageForge’s section contract](../../packages/pageforge/docs/section-contract.md) |

## Translate shared controls

Pass your catalog as `messages` to `PageProviders` or to `LocaleProvider` for standalone controls. Group `messages.ui` by component and message key. For example, set `ui: { pagination: { next: "Sonraki" } }`. [The English catalog](src/layout/locale/default-messages.ts) is also available as `defaultUiMessages` from `@mystudio/ui/locale`.

Explicit component props take precedence over locale messages and English defaults. Keep contextual content such as button actions, form labels, option names and document titles with the caller. Use the catalog for built-in control text such as loading, search, close and pagination.

When adding a shared message, add its English value to the catalog and read it with `useUiText("component")("message")`. Pass named values as the second argument for placeholders, for example `text("summary", { current, count })`. Host-defined keys can still supply an explicit English fallback. Preserve placeholder names in translations. Appearance settings read `messages.appearance`.

## Use it in a Next.js app

1. Follow the [npm setup and component example](docs/npm.md) for Next.js 16, React 19 and Tailwind CSS 4. In this workspace, imports already resolve to the package source.
2. [Load the foundation](docs/styling.md#load-the-foundation) once in your root stylesheet. Check the same guide if styles or utilities are missing.
3. Choose a [page layout](../../docs/designs/page-layout.md#layout-ownership) and use the [public imports](package.json) in the examples below.

Supply your own image and video URLs. The npm archive excludes the repository’s media, stories and test helpers.

## SEO

`@mystudio/ui/seo` holds what a page tells search engines and assistants:

- `createPageMetadata` builds Next.js metadata, with optional hreflang `languages`.
- `SiteSchema` and `ArticleSchema` render JSON-LD linked by `@id`. `createSiteSchema` and `createArticleSchema` return the same data, and `JsonLd` renders any other schema.org object.
- `createLlmsText` builds the body of an `/llms.txt` route.
- `createShareImage` draws the 1200×630 social image.

Pass only published content: everything here is public.

## Sidebar

Import `Sidebar` and its parts from `@mystudio/ui/sidebar`. Provide localized `toggleLabels` for the floating button. Omit them for a static sidebar or an external control.

```tsx
import { Sidebar, SidebarNavigationList } from "@mystudio/ui/sidebar";
import { Settings } from "lucide-react";

<Sidebar
  aria-label="Account navigation"
  defaultState="icon"
  toggleLabels={{ collapse: "Collapse sidebar", expand: "Expand sidebar" }}
  variant="container"
>
  <SidebarNavigationList
    items={[{ active: true, href: "/settings", icon: <Settings />, name: "Settings" }]}
  />
</Sidebar>;
```

- The default `variant="page"` fills a parent with a defined height and scrolls the links between optional `header` and `footer` slots. The inset `container` grows with its content. Leave space at the inline end for the button and avoid clipping it.
- Use `defaultState` for an initial `"expanded"` (default) or `"icon"` state. To control it from a parent, pass `state` and `onStateChange` together. A fixed `state` without a callback hides the button.
- Supply icons and short text labels for rail destinations. `NavUser`, `TeamSwitcher` and the navigation rows keep their names and show tooltips in the rail. The host owns routes and the active item.

**Release dependency.** [MT-156](https://app.notion.com/p/44331f7bdb56812d9491d58149906dd7) needs the first published UI version containing the [Sidebar update](https://app.notion.com/p/44331f7bdb5681ad9696d3f7a2c216a6). Record that version and verify the installed package before [MT-157](https://app.notion.com/p/44331f7bdb5681009190ecd3d671ed31) adopts it in Mezatonline.

## Navigation menus

`PageHeader` takes an optional `navigation` object. It renders a transparent `NavigationMenu` from 768px up. Each item can be a direct link or a group of links. For a multi-column dropdown, supply a `NavigationMenuPanel` as the group’s `panel`. Keep the group’s `links` for the phone drawer and active section detection.

```tsx
<PageHeader
  brand={brand}
  signedIn={signedIn}
  signIn={{ href: "/login", label: "Sign in", linkAs: RouterLink }}
  profileMenu={{ name, initials, imageSrc: avatarUrl, groups, signOut }}
  language={
    <LanguageSelector
      presentation="compact"
      variant="ghost"
      options={languages}
      value={locale}
      onValueChange={changeLanguage}
    />
  }
  navigation={{
    label: "Main navigation",
    action: { href: "/sell", label: "Sell", linkAs: RouterLink },
    items: [
      { href: "/overview", label: "Overview" },
      { label: "Explore", links: exploreLinks, panel: <ExplorePanel /> },
      { href: "/docs", label: "Docs" },
    ],
  }}
  theme
/>;
```

The host supplies the session state, permitted links and sign-out handler. Guests see the optional `signIn` link at the end of the bar. Signed-in users see a circular photo at every screen size. Missing or unavailable photos fall back to initials. You can also pass your own element as `profileMenu`.

Pass `theme` to use labels from `LocaleProvider`. Hover, tap or press Enter on the current mode to reveal the other modes and the appearance settings palette. Pass the same `language` control to `PageFooter` and add `appearance` for direct access to settings beside the footer mode switch.

Set `navigation.position` to `left`, `center` (default) or `right`. Use `navigation.action` for the last link in the menu. Its label has a bottom border and a trailing arrow. Set `action.icon` to change the arrow. The link also appears in the default drawer. Set `linkAs` on any destination or action to use a router link. Override the phone drawer’s labels or links with `navigation.mobile`.

Pass `items` and an accessible name to `Menubar`. Each entry renders as a link when it has an `href` or as a button that calls `onSelect`. Mark the current page with `active`. Use `linkAs` for router links.

```tsx
import { Menubar } from "@mystudio/ui/menubar";

<Menubar
  aria-label="Workspace"
  items={[
    { label: "Projects", href: "/projects", active: true },
    { label: "Settings", href: "/settings" },
  ]}
  withBackground
/>;
```

The default layout is horizontal. Use `layout="vertical"` in a drawer or `layout="tabs"` for equal-width columns. Tabs can show an icon above a `shortLabel` on narrow screens.

Use `NavigationMenu` for dropdown panels. Use `<Menubar nav>` with custom list children inside an existing navigation landmark. For command menus, pass `MenubarMenu` children with triggers and content.

## Account menu

`ProfileMenu` opens a dropdown by default. Give it the links the account can use and a sign-out callback. Menu items have no individual borders. Use `presentation="panel"` when embedding account details and custom children inside another surface.

```tsx
"use client";

import { ProfileMenu } from "@mystudio/ui/profile-menu";

export function AccountMenu({ onSignOut }: { onSignOut: () => void }) {
  return (
    <ProfileMenu
      name="Ada Kaya"
      initials="AK"
      aria-label="Hesap"
      groups={[{ id: "account", items: [{ href: "/bids", label: "Tekliflerim" }] }]}
      signOut={{ label: "Çıkış yap", onSelect: onSignOut }}
    />
  );
}
```

The app handles the session and enforces permissions on the server. Hiding a link only changes the menu.

## Sign-in and localization

`SiteLoginScreen` uses English defaults. Override only the strings you need. Supply trusted app routes and pass a POST URL or a bound server action for `googleAction`. Omit that prop to hide Google sign-in.

```tsx
import { SiteLoginScreen } from "@mystudio/ui/site-login";

export function SignIn() {
  return (
    <SiteLoginScreen
      routes={{
        backHref: "/auctions",
        sessionEndpoint: "/accounts/sign-in",
        successPath: "/account/bids",
        privacyHref: "/policies/privacy",
        termsHref: "/policies/terms",
      }}
      siteText={{ brand: "Auction House", submitLabel: "Giriş yap" }}
      labels={{ password: "Şifre" }}
      legal={{ privacy: { title: "Gizlilik Politikası" } }}
    />
  );
}
```

The session endpoint receives a JSON POST with the email and password. Only supply `routes.localTestEndpoint` when the server enables local test login.

## Reusable page controls

| Import | What the app supplies |
| --- | --- |
| `FAQList` from `@mystudio/ui/faq-list` | Questions and answers. Keep the page heading and links outside the list. |
| `LibraryPicker` from `@mystudio/ui/library-picker` | Items with stable IDs, titles and previews, plus search and empty-state labels. Use `mode="editor"` for a list without search. |
| `ThemeChoices` from `@mystudio/ui/theme-choices` | Options, value and `onValueChange`. Use `variant="swatch"` for colors. The app decides when to save. |
| `PageProviders` and `PageLayout` from `@mystudio/ui/page-shell` | For a single layout, pass the theme store, header, footer, companion, effects and skip link label at the root. For route-specific navigation, use [PageShell and PageFrame](../../docs/designs/page-layout.md#layout-ownership). |

## Sections with a heading

Use `SectionWithHeading` from `@mystudio/ui/sections/core` to pair a `SectionFrame` with a `SectionHeading`. Pass frame props directly. Put the heading’s text, layout, actions and styles in `headingProps`.

```tsx
<SectionWithHeading
  headingProps={{ title: "Education", description: "Degrees and certificates", size: "lg" }}
  id="educations"
  width="bleed"
>
  {children}
</SectionWithHeading>;
```

The heading defaults to an h2 with the ID `educations-heading` in this example. Without a section ID, the component generates a unique heading ID. To supply your own heading element, use `heading` in place of `headingProps`. The decorative divider runs vertically between columns in split landing sections and horizontally when stacked. Use `separator={false}` to hide it.

## Page states

Use [PageState](src/layout/page-variants/PageState.tsx) for a localized preset. Use [ViewState](src/layout/page-variants/ViewState.tsx) for custom content. Both render a static Card and a SectionHeading. Pass card options such as `type` and `effect` directly. Full-page errors offer **Go Back** and **Go Home** by default. Back uses browser history and Home links to `/`.

```tsx
import { PageState } from "@mystudio/ui/page-state";
import { ViewState } from "@mystudio/ui/view-state";

<PageState variant="not-found" />;
<PageState variant="load-error" defaultActions={{ onBack, onHome }} />;
<PageState variant="unavailable" defaultActions={{ homeHref, signInHref }} />;
<ViewState layout="stack" type="ghost" title="No projects yet" actions={createProjectButton} />;
<ViewState layout="panel" level={2} type="glass" effect="aurora" title="Check your inbox" />;
```

Return the state directly inside `PageLayout` or `PageFrame` to fill the available main area. Use `standalone` for a full viewport, `panel` for a column and `inline` for a row. Local states use compact headings and h3. Full pages use h1. Set `level` for rank and `headingSize` for the SectionHeading size.

| Preset                           | Default layout | Heading | Card     |
| -------------------------------- | -------------- | ------- | -------- |
| `loading`                        | page           | `md`    | ghost    |
| `not-found`                      | page           | `lg`    | ghost    |
| `load-error`, `no-access`        | page           | `md`    | elevated |
| `unavailable`, `session-expired` | page           | `md`    | glass    |
| `offline`                        | inline         | `sm`    | subtle   |
| `no-results`                     | inline         | `sm`    | ghost    |

Configure `defaultActions.homeHref` for a localized home page. Pass `signInHref` for Home and Sign in. Use `onBack` and `onHome` for client router callbacks. Override `labels.goBack`, `labels.goHome` and `labels.signIn` in `defaultActions` or translate the same keys in `messages.ui.pageState`. Pass `actions` to replace the controls or `defaultActions={false}` to hide them. Local layouts, loading and empty results have no automatic controls.

The locale provider reads `messages.ui.pageState` keys such as `notFoundTitle`, `notFoundDescription` and `notFoundEyebrow`. Explicit props take precedence over translations and English defaults. Use `icon={null}` to hide the icon. `load-error` and `unavailable` announce an alert. The other presets announce status. `<ViewState loading title="Loading projects" />` also announces status by default. Other custom states can opt in with `announcement`.

`<PageState variant="loading" />` and `ViewState loading` use Card’s skeleton. The heading and description stay visible while the icon and actions are hidden. Use `messages.ui.pageState.loadingTitle` and `loadingDescription` to translate the preset.

For a collection with no items yet, use `ViewState` with `layout="stack"` and `type="ghost"`. The icon, heading and actions stay vertically aligned at the start of the container at every width. For a filtered search with no matches, use `PageState variant="no-results"` and pass a clear-filters button in `actions`.

## State and notifications

Use `ThemeContext` from `@mystudio/ui/theme/context` to connect mode and preference controls to a store. Without a provider, the controls keep local state. Use `ThemeScopeProvider` to apply those choices to a preview.

To theme the page itself, use `@mystudio/ui/theme/document`. Render `themeBootstrapScript({ storageKey, version, fallbackMode, accountTheme })` first in the body, escaping `<`, so saved choices apply before paint. It reads `{ state: { activeMode, themePreferences }, version }` from local storage. On each change, call `applyDocumentTheme(document.documentElement, theme, restore)` with one `restore` object from `readAppearanceRestore`, so removing a choice brings back what the page had. Omit `mode` when another library manages light and dark. `useIsMobile` from `@mystudio/ui/is-mobile` tracks the 768 pixel breakpoint.

For a floating companion, `CompanionLayoutContext` from `@mystudio/ui/agent-companion` accepts a layout reader, writer and subscription. For notifications, use `PageProviders` or wrap the app in `ToastProvider` and call `useToast` from `@mystudio/ui/toast`. For custom placement, render your own `ToastViewport` inside `<ToastProvider viewport={false}>`. The app decides which events to show and which settings persist.

## Theme

Use `ThemeProvider` for document defaults and `ThemeScopeProvider` for a preview or section. A scoped choice applies to its descendants. Clear the choice to inherit again. A `Background` draws the selected layers. Passing options directly to the component takes precedence over provider defaults.

- [Choose a theme](docs/styling.md#choose-a-theme) for the page or an embedded preview.
- [Set background defaults](docs/styling.md#background-defaults) and override one instance.
- [Check token precedence](docs/styling.md#token-ownership-and-precedence) when a local value appears to be ignored.
- [Change the theme implementation](docs/README.md#theme-implementation) when the package needs a new setting.
