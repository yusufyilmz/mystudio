# MyStudio page types

Facts about this repository only. `devtools skills install` does not copy this file or the Studio, platform and site workflows.

| Page | Example | Workflow |
| --- | --- | --- |
| Signed-in workspace | `/studio/billing` | [Studio page](../workflows/studio-page.md) |
| Product, legal or sign-in | `/`, `/privacy` | [Platform page](../workflows/platform-page.md) |
| A customer's portfolio or site | `/[username]` | [Site page](../workflows/site-page.md) |
| MyDevPortfolio | Setup screen | [Generic page](../workflows/generic-page.md) |

The full-screen tools here are Page Builder, Site Builder, the template gallery and chat. Leave their page structure alone.

For a new or restructured page run the full [rendered review](../../repo-ui/references/rendered-review.md).

After a change follow the [verification gates](../../../../AGENTS.md#verification-gates).

## Root layouts here

| App | Files | Note |
| --- | --- | --- |
| MyStudio | [AppLayout](../../../../apps/devstudio/src/components/layout/AppLayout.tsx), [PageProviders](../../../../apps/devstudio/src/providers/page/PageProviders.tsx), [root layout](../../../../apps/devstudio/src/app/layout.tsx) | `AppLayout` is a client component: it follows the URL's theme. |
| MyDevPortfolio | [root layout](../../../../apps/devportfolio/src/app/layout.tsx), [PageProviders](../../../../apps/devportfolio/src/providers/PageProviders.tsx) | Reads the theme from cookies. Its `AppLayout` supplies the platform pair on home, examples, sign-in, setup and recovery. The private owner editor opts out. |

- MyStudio's platform layout owns the header and footer across product, sign-in, legal, examples and platform recovery. The Studio layout owns workspace chrome. Published sites and standalone previews retain their own frames. Run `page-chrome.spec.ts` after a change.
- The selected-site layout owns its Studio frame. The nested `(manage)` layout supplies the shared Sidebar, and the collections layout keeps its collection navigation mounted. Full-screen page editing uses the selected-site frame without the management sidebar.
- `AppLayout` owns the document attributes and boot script. [RouteFrame](../../../../apps/devstudio/src/components/layout/RouteFrame.tsx) passes the localized skip link, mouse circle and navigator to `PageFrame`. Changes here also reach published sites.
- The body class `platform-page-background` paints the platform gradient on themed pages. An opaque page `background` covers it.
- See every frame prop drawn in the [PageLayout stories](../../../../public-packages/ui/src/layout/page-shell/PageLayout.stories.tsx) and every background in the [Background stories](../../../../public-packages/ui/src/layout/background/Background.stories.tsx).
- After changing `AppLayout`, run `pnpm test apps/devstudio/src/components/layout` and `pnpm test apps/devstudio/tests/one-main.test.ts`.
