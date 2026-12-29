# Studio page structure plan

**Goal:** Moving around Studio no longer reloads the page, and likely next pages load ahead. Screens live in `src/features` and shared UI in `src/components`. A site has one sidebar, a Trello card has its own URL, the assistant opens beside the current screen, and each area of the app has its own layout.

**Status:** D1–D7 settled. Commit `4cededea1` contains the first Studio changes. Settings, images and collection routes are available. P6 is complete locally using the shared Studio Chat components. The approved shared UI Sidebar and prefetch choices passed local production fixtures. Keep the shared root per P1.2. Live Trello and hosted checks are open.

**Scope:** `apps/devstudio` routes and layouts, and the parts of `packages/pageforge`, `packages/trello`, `packages/assistant` and `public-packages/ui` they need. Step 0 also changes the docs, checks and Storybook settings that name `src/components`. Step 0 includes the DevPortfolio folder split (D7). Left out: database changes, new permissions, visitor-facing design, and the tabs inside the CV editor, Job Hunter and the page builder.

**Starting point:** Branch `main`, commit `7e88a615a`. The code was first read on `feat/improve-components`, which is now merged. On 26 December 2026 all checksums below still matched. One unrelated change is uncommitted: the route folder check in `public-packages/devtools/checks/conventions` with its changeset. [Easy builder and AI](2026-12-24-easy-builder-and-ai.md) has open tasks on the same site screens. Finish or pause it before starting (P0.1).

## Codebase findings

Paths are relative to the repository root. `STUDIO` means `apps/devstudio/src/app/(studio-internal)/studio`. Next.js facts come from the installed 16.5.3 docs in `apps/devstudio/node_modules/next/dist/docs/app`.

### Files read

| File and lines | What it does and what matters here | Used by |
| --- | --- | --- |
| `public-packages/ui/src/actions/button/Button.tsx:29` | A `Button` with `href` renders a plain `<a>` unless given `linkAs`. No app or internal package passes it, so every link reloads the page | P2.x |
| `public-packages/ui/src/navigation/link/Link.tsx` | Uses the Next.js link for local routes and `<a>` for external, hash and download links. Always adds text-link styles, so it cannot be a button's `linkAs` | P2.1 |
| `public-packages/ui/src/layout/studio/StudioPage.tsx` | Content column, `h1`, actions and the back link, which is a `Button` | P2.2 |
| `packages/pageforge/src/editor/page-builder/useDraftGuard.ts` | Warns about unsaved work through `beforeunload`, which fires only on a full page load | P2.x, P7.x |
| `apps/devstudio/src/features/pageforge/portfolios/editor/ProfileEditor.tsx:391-399` | The same `beforeunload` guard for the CV editor | P2.x, P6.x |
| `packages/assistant/src/studio/ui/StudioChat.tsx:31-98` | Holds its own profile snapshot and unsaved draft, with the same guard. Saving sends a revision | P6.x |
| `apps/devstudio/src/app/layout.tsx` | One root layout for every area. Works out theme, language, profile, structured data and companion from the `x-profile-path` header | P7.x |
| `apps/devstudio/src/components/layout/AppLayout.tsx:34-45` | After a client navigation it recalculates only mode and theme. Language, accent, portfolio theme and companion stay from the first URL | P2.x, P7.x |
| `apps/devstudio/src/proxy.ts` | Sets `x-profile-path`. Rewrites custom hosts to `/{handle}/…` | P1.x, P7.x |
| `STUDIO/layout.tsx` | Form styles, `--studio-masthead-height`, companion. Skips chat and preview by reading the header, which goes stale because layouts do not run again on client navigation | P2.3 |
| `apps/devstudio/src/components/header/StudioRouteHeader.tsx` | Loads session, language and the open site's title for the header | P7.x |
| `STUDIO/sites/[siteId]/page.tsx` | Loads the site, pages, archived pages, usage, images and release review for one screen | P4.x |
| `packages/pageforge/src/editor/site-builder/SiteTools.tsx` | The dock. Theme panels and the settings form share one unsaved theme. Hashes open panels | P4.x |
| `STUDIO/sites/actions.ts:178-235` | Handle and settings actions. `theme` is a required form field. A missing `appearance` keeps the saved one | P4.x |
| `STUDIO/sites/[siteId]/collections/page.tsx` | Collection and entry come from the query string | P4.6 |
| `packages/trello/src/components/pages/TrelloBoardWorkspace.tsx:170-407` | Keeps the open card in state and shows it in a dialog. Comments load after opening | P5.x |
| `apps/devstudio/src/lib/boards/get-board-access.ts` | `openBoard` checks the admin and asks Trello for all boards on each call | P5.x |
| `apps/devstudio/src/components/**` | 172 files, 79 of them in `pageforge`. Screens, headers, footers and shared UI sit side by side. Only 10 imports cross a domain, plus one in a story, listed under callers | P0.x |
| `docs/conventions.md:79-111,376` | States that apps have no `src/features` folder and that screens go in `src/components/<domain>` | P0.6 |
| `apps/devstudio/tests/component-styles.test.ts:8-9,79-88` | Checks that views load their styles, but looks in `src/features` and `src/layout`. Neither exists, so its last test passes without checking any view. It also reads `src/app/layout.tsx`, which step 7 removes | P0.5, P7.3 |
| `biome.json:237,346` | `noRestrictedImports` bans importing an app. An override replaces these options, so it must repeat the ban | P0.7 |
| `apps/storybook-app/.storybook/story-scope.ts:30` | Finds Studio stories only in `src/components/**` | P0.5 |

### Contracts and excerpts

- `ButtonLinkProps` (`button/types.ts:40-47`): `{ href: string; linkAs?: never } | { href: string | UrlObject; linkAs: ElementType }`.
- `openBoard(boardId)` returns `null`, `{ error, ok: false }` or `{ board, ok: true, service }`.
- `updateBoard(boardId, command)` checks board, card and list ownership, then calls `revalidatePath` for the list and the board. `readComments(boardId, cardId)` checks that the card belongs to the board.
- `requirePageForgeBuilder(path?)` answers 404 when the builder is off, sends signed-out people to login and returns the owner's drafts service.
- `collectionsPath(siteId, collection?, entry?, result?)` builds `?collection=&entry=&result=`.
- `saveSiteTheme(siteId, expected, proposed)` saves `appearance` with a stale check. It does not save the light, dark or system mode.

Next.js rules this plan depends on:

- Moving between two root layouts is always a full page load. A layout with no layout above it is a root layout (`file-conventions/layout.md:143-146`, `route-groups.md:30`).
- A slot that no longer matches keeps its content after a client navigation. After a refresh it renders `default.tsx` (`parallel-routes.md:120-121`).
- Popup slots need a catch-all page that returns `null` to close (`parallel-routes.md:505`).
- `(.)` counts URL segments, so slots and route groups are ignored (`intercepting-routes.md`).
- `onNavigate` can cancel a click on a link. It does not run for the browser's Back button.
- A link loads ahead when it becomes visible, in production builds only. By default a static page loads in full, and a dynamic page loads down to its nearest `loading.tsx`. `prefetch` set to `true` also loads a dynamic page's data. `false` never loads ahead (`components/link.md:298-309`).
- `loading.tsx` starts the response early. A later `notFound()` then answers 200 with `noindex`, and a later `redirect()` happens in the browser.

### Patterns to follow

- Loading state: `LoadingBoards` in `STUDIO/trello/page.tsx`, with `Skeleton`, `aria-busy` and hidden text.
- Links passed into shared UI: `linkAs` on `PageHeader`, `SidebarNavigationList` and `NavMain`.
- Layout and navigation tests: `apps/devstudio/src/components/layout/AppLayout.navigation.test.tsx` and `STUDIO/layout.test.tsx`.
- Browser tests: `apps/devstudio/uitests/e2e/home/page-chrome.spec.ts`, `studio/companion.spec.ts` and `studio/pageforge/blank-site.spec.ts`.
- Preload links: the mezatonline repository has `PreloadLink` and `HoverPrefetchLink` in `src/components/links`. The first sets `prefetch`. The second sets it once the visitor points at or focuses the link.
- Import rules by folder: the mezatonline repository has them in `biome.json`, with a test in `tests/architecture/import-directions.test.mjs` that lints small fixtures and expects each allowed and banned import.

### Callers and side effects

- **Imports between component domains.** `StudioRouteCompanion` uses `studio/styles`. The CV editor uses `cv/CvVersions` and `cv/CvImportEditor`. `HomeHeader` uses `account-menu`, `page-language` and `PlatformHeader`. `HomeFooter` and `StudioRouteFooter` use `page-language`. `StudioRouteHeader` uses `account-menu` and `account/InterfaceLanguageForm`. The story is `PlatformHeader.stories.tsx`.
- **Imports into components from other folders.** Only `src/app` and two tests: `lib/pageforge/public-site/public-release.test.ts` and `lib/pageforge/page-builder/save-design.test.ts`. Outside `src`, `CustomSectionsEditor.test.tsx` and `SectionSettingsEditor.test.tsx` in `apps/devstudio/tests` import the CV editor. No folder outside `src/app` imports from `src/app`.
- **Files that name `src/components` paths.** `docs/{conventions,architecture}.md`, `docs/dev-studio/editor/section-system.md`, `docs/reference/shared-packages.md`, `docs/testing/manual-testing.md`, `DESIGN.md`, `apps/devstudio/.agents/rules.yaml` and its generated `AGENTS.md`, the README and two docs of `packages/pageforge`, `story-scope.ts` with its test, and the skills `developing-page`, `repo-architecture`, `repo-business`, `repo-development` and `using-mystudio-ui`. `packages/trello/CATALOG.md` means its own folder, so leave it.
- **Links.** `Button href` or `<a>`: devstudio 63 and 16, pageforge 43 and 4, trello 8, assistant 5 and 2. Found with a search for `<Button … href=` and `<a … href=`.
- **Full loads in code.** `ProfileMenuClient.tsx:63`, `PageLanguage.tsx:47`, `BillingControls.tsx:24`, `TranslatePage.tsx:36`, `JobsClient.tsx:217`, `HomeChatLauncher.tsx:29`, `GuidedCompanion.tsx:255`, `SiteDraftAssistant.tsx:41`. Only the companion changes in this plan.
- **Links to dock panels.** `api/studio/sites/[siteId]/assets/route.ts:29`, `sites/actions.ts:178,183,185,228,520,522` (tests at `actions.test.ts:186,291`), `SitesView.tsx:102` (test `:141`), `PageAudience.tsx:112` (test `:42`), `ReleaseReviewView.tsx:157,173` (test `:164`), `PageBuilder.tsx:27`, `SiteImages.tsx:74`, `SiteTools.tsx:103-113`, `blank-site.spec.ts:59,66`.
- **`collectionsPath`.** `collections/actions.ts:46,48,97,99`, `collections/page.tsx:39`, `CollectionsView.tsx:68,91,139,147`, `SitesView.tsx`, `ReleaseReviewView.tsx:252`.
- **Header and footer slots.** 25 files in `app/@header` (13) and `app/@footer` (12). Described in `docs/designs/page-layout.md`, `apps/devstudio/AGENTS.md:88`, `DESIGN.md:1003` and `.agents/skills/developing-page/`.
- **Docs that name route folders.** The README and docs of `packages/pageforge`, `packages/trello/README.md`, `docs/conventions.md`, `docs/testing.md`, `docs/testing/manual-testing.md`, `docs/dev-studio/editor/{publication,simple-editor}.md`, `docs/dev-studio/integrations/fitness-reminders.md`, `docs/reference/{pageforge-release-boundaries,shared-packages}.md`.

### Rules that apply

- `src/app` holds entry points only: read parameters, call a service, render a view ([conventions](../../docs/conventions.md#srcapp--routes-only)).
- Check access on the server at every entry point. A layout is never the only check, because it does not run again on client navigation.
- Keep existing URLs. Old hashes and query strings must still land in the right place.
- `@mystudio/ui` has no workspace dependencies. Hosts pass URLs and labels. A public change needs a changeset and new catalogs.
- Never call `notFound()` in a root layout.
- Stage, commit or publish only when asked.

### Commands already run

| Command | Observed result |
| --- | --- |
| `pnpm exec vitest run --project devstudio` for `components/layout`, `components/studio` and `STUDIO/layout.test.tsx` | 6 files, 16 tests passed |
| `pnpm exec vitest run --project @internal/trello` | 5 files, 12 tests passed |

These were the initial checks. See Verification for subsequent runs.

### Ruled out and unknown

Ruled out:

- **Changing `Button`'s default to the Next.js link.** It would change every app that installs the public package, and links into editors would lose their unsaved-work warning.
- **A shared "unsaved changes" blocker for links.** It cannot stop the Back button. Keeping editors on full page loads keeps the warning that already works.
- **A slot for the site sidebar, the collection list or the Trello card.** A layout already keeps these on screen, and a slot would add `default.tsx` and catch-all files.
- **Slots for tabs.** The CV editor tabs share one draft, Job Hunter loads everything once, and the builder docks are client state.
- **Preloading every link.** Studio pages are dynamic, so each preload renders a page on the server. Release, images and Trello cards are too costly for that.

Unknown:

- P1.2, local production proof with Next 16.5.3 and webpack. The two-root build with the chat slot failed with `The following interception routes do not have a canonical route: - /(.)studio/chat (expected /studio/chat)`. Next also rejected the pages under the other root as incomplete. Step 7 is dropped under the plan's fallback. Keep the existing root and header/footer slots.
- With the slot removed, the two roots built successfully. HTTP checks returned 200 with the edit header for `/x/edit`, site header for `/x/about`, and the full chat for `/studio/chat`. A custom Host rewrite showed the site. An unknown profile returned 404 with the custom missing-page marker.
- P2 and P3. Full chat and preview now live under `(studio-bare)`. Managed portfolio rows open CV editors and stay native. Pagination uses hover prefetch. The private 404 checks in `managed-portfolios.spec.ts` and the foreign app page in `blank-site.spec.ts` check the rendered missing page. Public and preview response checks stay intact.
- P5. The layout and card page share cached board reads. Card URLs use an app-supplied base path since server components cannot pass a URL builder function to a client component. Updates invalidate the board layout. No real board was contacted.
- P8. The platform group uses a nested layout under the shared root. The page and popup share LoginScreen. Google sign-in binds only the validated PageForge creation return from `next`. Session and local sign-in keep their existing Studio destination.
- **Sidebar decision:** the owner approved the shared UI Sidebar for P4.1. The owner supplied the Studio Chat reference for P6.1.
- **Measured:** the [selected-site trace](#selected-site-production-fixture-trace) counts fresh authenticated database requests and records the preload decisions.

### Checksums

Refreshed after navigation, loading, Trello and login changes, before the step 0 move. Compare them before moving files. After the move, use `git log --follow`.

```text
98c0d3ebb50e9e0c38dd4003523a13d03fa441ef  public-packages/ui/src/actions/button/Button.tsx
ca56ba3f368940ac8306d2a2e1a3946eae5d21b8  public-packages/ui/src/actions/button/types.ts
9ab4a1ff825df4bda5f2bd47a1c6d6b3eb865a3e  public-packages/ui/src/navigation/link/Link.tsx
754a6e952e6f41a1a6174e1f515676bc20a6ecc1  public-packages/ui/src/layout/studio/StudioPage.tsx
43e0509bfa739f68af6e7bf03efdf6bbb6c08927  packages/pageforge/src/editor/page-builder/useDraftGuard.ts
8c7457935086afa416a3e8f84133ce447959a30b  packages/pageforge/src/editor/site-builder/SiteBuilder.tsx
e7c84be634cb15969258a1fea9b2f4751d650db1  packages/pageforge/src/editor/site-builder/SiteEditor.tsx
bfc8f42003fa1bcf44950e6d43ed4087157473a8  packages/pageforge/src/editor/site-builder/SiteTools.tsx
be773b608be7e5e0265ac155ecff61edf7611463  packages/trello/src/components/pages/TrelloBoardWorkspace.tsx
4018f1d0136ecf0d72caf752f104929caaaf1785  packages/assistant/src/studio/ui/StudioChat.tsx
d234a9e28909d1595b03c4f658a945a8a4c6e0fa  apps/devstudio/src/app/layout.tsx
0ccaf42c7ed06628315de7cd1e17f2e5665db1db  apps/devstudio/src/proxy.ts
7a3883ed9b669e350376bb71f400237f76a4a107  apps/devstudio/src/lib/site/site-paths.ts
2d8ff95c340ca34ba36478cf8020833b54b51e66  apps/devstudio/src/lib/site/get-presentation.ts
dda9b49dc84b5a12de2c832e34f4e08810c5da91  apps/devstudio/src/lib/pageforge/routes.ts
c0b173504cf1dab4d6ff91b76991a29d8ad2bfa1  apps/devstudio/src/lib/boards/get-board-access.ts
e00375820b14c04ec62a952008fff1f89ed4079c  apps/devstudio/src/components/layout/AppLayout.tsx
12c827e63fca1f78dff940d5ce959481102aa871  apps/devstudio/src/components/header/StudioRouteHeader.tsx
d69d65d9f0a697cc6e07d0b85b8ba46bd69bdfe8  apps/devstudio/src/features/assistant/StudioRouteCompanion.tsx
3de14544a583baf8516fbb5fe21d3d2e694cfb96  apps/devstudio/src/features/pageforge/site-builder/SitesView.tsx
3e3a9863496949db053fb1493f5ee653f3bb851c  apps/devstudio/src/features/pageforge/site-builder/CollectionsView.tsx
e0db644235788f8cd2dfdfecd403ff455d6f5ab6  apps/devstudio/src/features/pageforge/portfolios/editor/ProfileEditor.tsx
af6884fb29507111877d15ad61880016125c308a  apps/devstudio/src/app/(studio-internal)/studio/layout.tsx
e12bb1f7ab8ee83d6d9ed55b3127bc7d9f9a0a81  apps/devstudio/src/app/(studio-bare)/studio/chat/page.tsx
6e209b0c765c0a674e84e142e7cbfae51417a1af  apps/devstudio/src/app/(studio-internal)/studio/sites/actions.ts
bb58966b0287436b1ed0ad7ae56e6464ade49267  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/page.tsx
fdbbce31fe844cdb99bbb35cc7ad50d5e84e14cb  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/settings/page.tsx
34db0a0540a5af9244f292d07f3c6da7bbe27f94  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/theme-action.ts
50f8cd9e565f0b67c6257c95628b95309f1741f2  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/collections/page.tsx
2e80cee631d71b0d7f42d2f056262f5f93310c89  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/collections/actions.ts
631748c5a759d2aaa08773787c28305deb909e9b  apps/devstudio/src/app/(studio-internal)/studio/trello/page.tsx
09a023e379ca4e1897d252ee0bbb67f84d21d97a  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/page.tsx
511384e9bf04a98e1348e534d053c86f8f79a454  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/actions.ts
```

## Design

### The rule

What stays on screen is a layout. What changes is a folder with its own URL. A slot is only for a popup that opens over any page. That leaves two slots: `@chat` and `@auth`.

### Where UI goes

Choose the first match:

1. **Any app could use it:** change `@mystudio/ui` or `@mystudio/services`.
2. **Several features use it, or it is part of the page frame:** `src/components/<kind>`.
3. **One feature uses it:** `src/features/<domain>`. Screens always go here.

```text
src/features/
  assistant/     StudioRouteCompanion
  billing/, calendar/, fitness/, jobs/
  pageforge/     today's folders, plus cv/
  platform/      home/ (HomePage, sections, home-route), legal/ (LegalPage)
  studio/        StudioHome
src/components/
  layout/        AppLayout, AccountPreferences
  header/        PlatformHeader, HomeHeader, StudioHeader, StudioRouteHeader
  footer/        HomeFooter, LegalFooter, StudioRouteFooter
  account-menu/  ProfileMenu, InterfaceLanguageForm
  page-language/ PageLanguage
  styles/        studio-field.ts (studioFieldClass)
```

| Folder | May not import |
| --- | --- |
| `features/<domain>` | `app`, other features |
| `components` | `app`, `features` |
| `actions`, `config`, `env`, `hooks`, `lib`, `providers`, `stores`, `types` | `app`, `features`, `components` |

Tests and stories are exempt. When a component needs feature UI, the route passes it in as a prop.

### Target folders

```text
app/
  (platform)/layout.tsx                platform header and footer
    @auth/(.)login                     login as a popup
    page, tr, login, auth/*
    [username]/access
  (public)/layout.tsx                  no Studio header
    [username]/[[...path]]             published sites and CVs
    portfolios/examples/[slug], portfolios/[id]
  (workspace)/layout.tsx               Studio header and footer
    @chat/(.)studio/chat               assistant beside the page
    [username]/review
    studio/loading.tsx
    studio/                            home, account, billing, calendar, fitness, jobs, portfolios
      trello/boards/[boardId]/
        layout.tsx                     the board
        page.tsx                       nothing extra
        cards/[cardId]/page.tsx        the card dialog
      sites/                           list, new, import, templates, assistant
        [siteId]/(manage)/
          layout.tsx                   the site sidebar
          page.tsx                     pages and the theme dock
          images, settings, languages, domains, release, apps, assistant
          pages/[pageId]/audience
          collections/
            layout.tsx                 the collection list
            [collection]/page.tsx
            [collection]/[entry]/page.tsx
  (editor)/layout.tsx                  Studio header, no footer
    [username]/edit
    studio/sites/[siteId]/pages/new
    studio/sites/[siteId]/pages/[pageId]
  (bare)/layout.tsx                    no header or footer
    studio/chat
    [username]/chat
    studio/sites/[siteId]/pages/[pageId]/preview
```

Steps 2 to 6 work under today's single root layout. Step 7 turns the groups into root layouts and removes the header and footer slots. If the proof in step 1 fails, step 7 is dropped and the other steps still stand.

### Which links stop reloading

| From and to | Link | Why |
| --- | --- | --- |
| Studio screen to Studio screen | Next.js link | Same layout, theme and language |
| Into or out of the CV editor, page editor and full chat | Plain `<a>` | A full load keeps the unsaved-work warning, also for Back |
| Studio to a public site or the homepage | Plain `<a>` until step 7 | The root layout would keep the old language and accent |
| Inside a published site | Plain `<a>` | Custom hosts and theme come from the first request |
| Downloads, `/api/…`, billing, sign-in and sign-out | Plain `<a>` | Not pages |

After step 7, crossing areas is a full load by itself, so a wrong `linkAs` can no longer skip the warning.

### Which links load ahead

Plain `<a>` links never load ahead.

| Link | Component | Why |
| --- | --- | --- |
| Site sidebar: pages, settings, languages, images, release, domains, apps, assistant | `RouterLink` with `prefetch={false}` | Fresh navigation avoids expensive reads and stale cross-route results. |
| Site sidebar: collections | `HoverPrefetchLink` | Focus or hover loads the route, and collection writes invalidate the layout. |
| Sites, portfolios, collections and entries in a list | `HoverPrefetchLink` | Many links, and a visitor opens one |
| Trello cards | `RouterLink` with `prefetch={false}` | Each card page calls Trello, which limits requests |
| Studio header and home | `RouterLink` | Shown on every screen |

Only preload a page whose render writes nothing. Server Actions that call `revalidatePath` also clear preloaded pages. A route handler does not, so a page changed by one must not use `PreloadLink`.

### Data and access

- Every page keeps its own access check and ID validation. Layouts load only what they draw. Wrap shared reads such as `openBoard` in React `cache`, so a layout and page share one request.
- The site sidebar needs the site's title only. Images, usage and the release review load on the pages that show them.
- The sidebar keeps `?editor=simple` on its links. A layout cannot read the query string, so a small client component adds it.
- Theme panels stay in the dock on the site's main page because they share one unsaved theme.

### Differences from the earlier sketch

- The sidebar, collection list and Trello card are layouts, not slots.
- There is no link blocker. Editors keep full page loads.
- Editors with a Studio header and full-screen pages are two groups, because only one of them has a header.

### Decisions

The owner agreed D1 to D5 on 26 December 2026 and asked for D6 the same day. The owner confirmed D7 for both apps.

| ID | Question | Decision |
| --- | --- | --- |
| D1 | Should Studio pages accept a 200 answer for a missing page once they have loading screens? | Yes. They are private and `noindex`. Never add `loading.tsx` to `(public)` |
| D2 | Should `StudioPage`'s back link use client navigation for every app that installs the UI package? | Yes. `Link` already does |
| D3 | Should site settings move out of the dock? | Yes, but last in step 4, because the theme needs its own save first |
| D4 | What happens to unsaved chat edits when the panel closes? | Keep them in memory while Studio stays open, and ask before closing |
| D5 | Does the header still need the open site's link? | No, once the sidebar shows the site |
| D6 | Should Studio split screens and shared UI into `src/features` and `src/components`? | Yes, as in mezatonline. This replaces the written rule that apps have no `src/features` folder |
| D7 | Should `apps/devportfolio` get the same split? | Yes. Group portfolio editing, CV and publication together, and home and setup under platform. Keep navigation shared. |

## Steps

### Step 0: Put screens in features

Ship this alone, before the other steps, so they add files in the right place. It changes no behavior.

**Paths:** Move files in `apps/devstudio/src/components` as shown in [where UI goes](#where-ui-goes). Add `apps/devstudio/tests/import-directions.test.ts`. Change `biome.json`, `repo-cli.json`, `story-scope.ts` with its test, and the files listed under callers.

**Uses and provides:** Provides `src/features/<domain>`, the shared folders and a lint rule that keeps them apart. Later steps use the new paths.

**Work:**

1. Add `features` to `sourceFolders` for `apps/devstudio/src` in `repo-cli.json`.
2. Move one domain at a time with `git mv`, tests and stories included. Start with billing, calendar, fitness and jobs. Then move `cv` into `features/pageforge/cv`, the rest of `pageforge`, assistant, studio and platform. Fix imports and `vi.mock` paths. After each move run `pnpm exec vitest run --project devstudio` for that folder. Expected: the same tests pass as before.
3. Move the shared files. Put `studioFieldClass` in `components/styles/studio-field.ts` and update its two callers. Delete `components/studio/index.ts` and the empty folders.
4. In `component-styles.test.ts`, check `src/features` and `src/components`, and expect at least one view so it cannot pass empty again. Fix the missing styles it finds.
5. Extend `story-scope.ts` with `../../../apps/devstudio/src/features/**/*.stories.tsx` and update the paths in its test. Expected: Storybook lists the same stories as before.
6. Write `import-directions.test.ts`: lint one fixture for each allowed and each banned import in the table. Expected: the test fails, because lint does not report the banned imports yet.
7. Add one Biome override per folder. Repeat the ban on importing apps in each, cover both `@/` and relative paths, and exempt tests and stories. Expected: the test from item 6 passes.
8. Update the conventions (placement rule 2, folder tree, jobs example), the other docs and the skills. Edit `rules.yaml` and run `pnpm generate:agents-md`.
9. Run `pnpm verify`, `pnpm build`, `pnpm check:docs`, `pnpm check:links`, `pnpm check:skills` and `pnpm check:agents`.

**Accept when:** The same tests and stories run as before the move, a banned import fails lint, and no doc names an old path.

### Step 1: Prove the risky parts

**Paths:** A throwaway Next.js app outside the repository, using the same Next.js version. No repository files.

**Uses and provides:** Answers the first three unknowns. Steps 6 and 7 depend on them.

**Work:**

1. Build two root layouts, `(a)` and `(b)`, each with its own header. Put `studio/page` and `@chat/(.)studio/chat` in `(a)` and `studio/chat` in `(b)`.
2. Add `[username]/edit` to `(a)` and `[username]/[[...path]]` to `(b)`, and a proxy that rewrites another host to `/{handle}`.
3. Run `next build` and `next start`. Record: the popup opens over the page, a refresh shows the full chat, `/x/edit` and `/x/about` reach the right group, the rewritten host works, and unknown URLs show a 404 page.
4. Write each result into **Ruled out and unknown**, with the exact error where something fails.

**Accept when:** Each of the three questions has a yes or no seen in a production build.

### Step 2: Studio links stop reloading

**Paths:** Add `RouterLink.tsx`, `PreloadLink.tsx` and `HoverPrefetchLink.tsx` with tests in `public-packages/ui/src/navigation/link`, and a changeset. Change `Link.tsx`, `link/index.ts`, `StudioPage.tsx`, `STUDIO/layout.tsx` and its test, and the Studio links listed above. Move `STUDIO/chat` and the page `preview` into `app/(studio-bare)/studio/…`.

**Uses and provides:** Provides `RouterLink`, an unstyled link taking `ComponentProps<"a">`, `prefetch`, `replace` and `scroll`. It renders `<a>` for external, hash, download, `target="_blank"` and `/api/` destinations. Also provides `PreloadLink` and `HoverPrefetchLink`, which take the same props without `prefetch` and work as `linkAs`. They are separate components because `Button` cannot pass `prefetch` through `linkAs`.

**Work:**

1. Write `RouterLink.test.tsx`: a local route uses the Next.js link, and each native case renders `<a>`. Run `pnpm exec vitest run --project @mystudio/ui public-packages/ui/src/navigation/link`. Expected: fails, `RouterLink` is missing.
2. Move the native check from `Link.tsx` into `RouterLink` and use it in `Link`. Expected: old and new link tests pass.
3. Give `StudioPage`'s back link `linkAs={RouterLink}` (D2).
4. Move chat and preview into a plain route group with no Studio layout. Update both header and footer slot folders to match. Delete the path check from `STUDIO/layout.tsx`. Its test must show that the layout always renders the wrapper.
5. Pass `linkAs={RouterLink}` in `StudioHome`, `StudioHeader`, `SitesView`, `CollectionsView`, `SiteLanguages`, `ReleaseReviewView`, `DomainView`, `PageAudience`, `SiteAssistant`, the portfolios list, calendar, fitness, the Trello pages, and in `SiteBuilder`, `SiteEditor` and `StarterGallery`. Leave the links that the table above keeps plain.
6. Add a browser test to `page-chrome.spec.ts`: set a value on `window`, go from Studio home to Account to Billing, and expect it to survive. Go to the page editor and expect it to be gone.
7. Add a browser test: edit a page, press Back, and expect the unsaved-work warning.
8. Test the two preload links: `PreloadLink` passes `prefetch`, `HoverPrefetchLink` passes it only after pointer enter or focus and still calls the caller's handlers, and both render `<a>` for the native cases. Expected: fails. Build both on `RouterLink`.
9. Run `pnpm generate:catalogs --package @mystudio/ui`, `pnpm verify` and the two browser files.

**Accept when:** Studio screens change without a reload, the header and theme stay correct, every editor still warns before losing work, and the package exports all three links.

### Step 3: Loading screens

**Paths:** Add `STUDIO/loading.tsx` and `apps/devstudio/src/components/states/StudioLoading.tsx` with a story and test. Change the sites and portfolios lists.

**Uses and provides:** Uses `Skeleton`, `StudioPage` and `HoverPrefetchLink`. Provides `StudioLoading({ label, width })`.

**Work:**

1. Search `uitests/e2e` and the app tests for Studio routes that expect status 404 or 307. List them. Update those expectations to match D1.
2. Write the test: `StudioLoading` has `aria-busy`, a status role and translated hidden text. Expected: fails.
3. Build it, add English and Turkish text, and render it from `STUDIO/loading.tsx`.
4. Use `HoverPrefetchLink` for the items in the sites and portfolios lists. Links into an editor stay plain.
5. In a production build, check a slow page, and check in the network panel that a list item loads its data only after hover or focus.

**Accept when:** Clicking a slow Studio page shows its outline at once, list items load ahead only on hover or focus, and no public page gained a `loading.tsx`.

### Step 4: One sidebar for a site

**Paths:** Add `STUDIO/sites/[siteId]/(manage)/layout.tsx`, `images/page.tsx`, `collections/layout.tsx`, `collections/[collection]/page.tsx`, `collections/[collection]/[entry]/page.tsx`, and `apps/devstudio/src/features/pageforge/site-builder/SiteSidebar.tsx` with a story and test. Change `routes.ts`, `SiteTools.tsx`, `SiteEditor.tsx`, `CollectionsView.tsx`, `settings/page.tsx`, `sites/actions.ts`, the assets route and the hash callers. Move the existing site pages into `(manage)`.

**Uses and provides:** Uses the three links from step 2 and `SidebarNavigationList`. Provides `siteImagesPath(siteId)`, `siteSettingsPath(siteId)` and a path-based `collectionsPath` with the same arguments.

**Work:**

1. Use the approved shared UI Sidebar for the site management frame, including its responsive navigation.
2. Test `SiteSidebar`: it marks the open page, keeps `?editor=simple` and names each link. Expected: fails. Build it with `usePathname` and `useSearchParams`.
3. Add the layout. It validates the ID, reads the title through a cached helper and draws the sidebar inside `Suspense`. Keep `requirePageForgeBuilder()` in every page, and add a test that a page rejects another owner's site without the layout.
4. Move images to `/studio/sites/{id}/images`. Load `listAssets` there and not on the main page. Point the assets route, `changeImageApproval`, `ReleaseReviewView` and `PageBuilder` at the new URL.
5. Keep old links: when `SiteTools` sees `#images`, it replaces the URL with the images page and keeps the query. Update `blank-site.spec.ts:66`.
6. Split collections into paths. `collections/page.tsx` redirects `?collection=` and `?entry=` to the new URL. Saving returns to the same entry with `?result=saved`. A missing collection or entry still answers `notFound()`.
7. Settings (D3): first give the theme panels their own save that stores `appearance` and the mode together, with the stale check from `saveSiteTheme`. Then move title, language, home page, navigation, footer and public handle to `/settings`. That form no longer sends `theme` or `appearance`, so change `saveSiteSettings` to keep both saved values when they are missing. Redirect `#settings` and `#public-handle`.
8. Count the database reads of each sidebar page and use the measured choices in [which links load ahead](#which-links-load-ahead). Use `HoverPrefetchLink` for collections and entries. In a production build, check that opening a site does not request release, images or domains data, and that a saved change shows after moving to a prefetched page.
9. Run the pageforge and devstudio tests, `pnpm verify`, and the `studio/pageforge` browser tests.

**Accept when:** Every site screen shows the same sidebar, moving between them keeps it in place, old hashes and collection links still work, saving settings never changes an unsaved or newer theme, and a preloaded page never shows old data after a save.

### Step 5: A URL for each Trello card

**Paths:** Add `STUDIO/trello/boards/[boardId]/layout.tsx`, `cards/[cardId]/page.tsx`, `cards/[cardId]/loading.tsx`, and `packages/trello/src/components/pages/TrelloCardDialog.tsx` with a story and test. Change the board `page.tsx`, `actions.ts`, `get-board-access.ts` and `TrelloBoardWorkspace.tsx`.

**Uses and provides:** `TrelloCardDialog({ action, card, closeHref, comments, lists })`. `TrelloBoardWorkspace` gains `cardHref(cardId)` and drops `readComments`.

**Work:**

1. Move the board into the layout, and let `page.tsx` return `null`. Wrap `openBoard` in `cache`. Test that editing, moving and deleting a card refreshes the board. If it does not, call `revalidatePath(path, "layout")`.
2. Test the card page: it rejects a malformed ID, a closed card and a card from another board. Expected: fails. Reuse the checks in `readComments`.
3. Move the card form, move control, delete and comments from the workspace into `TrelloCardDialog`. Load comments on the server and keep "Reload comments". Board, list and new-card dialogs stay in state.
4. Opening a card uses `RouterLink` with `prefetch={false}`, so a board does not call Trello for every card. Show the wait with `useLinkStatus`. Closing goes back when the card was opened from the board, and otherwise replaces the URL with the board. Dragging must still work.
5. Return keyboard focus to the card after closing.
6. Run the Trello and devstudio tests and `pnpm verify`. Check with a test Trello board only when the owner allows it.

**Accept when:** A copied card link opens the board with that card, Back closes it, a refresh keeps it open, a card from another board answers not found, and showing a board requests no card pages.

### Step 6: The assistant beside the page

**Paths:** Add `STUDIO/@chat/(.)chat/page.tsx`, `@chat/[...path]/page.tsx`, `@chat/page.tsx`, `@chat/default.tsx` and `apps/devstudio/src/features/assistant/ChatPanel.tsx` with a story and test. Change `STUDIO/layout.tsx`, `StudioRouteCompanion.tsx`, `packages/assistant/src/companion/ui` and `StudioChat.tsx`.

**Uses and provides:** Uses the shared `Sheet` for focus containment, outside clicks and Escape. The catch-all uses `[...path]` to match the header and footer slots. One server loader shared by the panel and the full page, so both check access the same way.

**Work:**

1. Move the loading code of `chat/page.tsx` into a shared server component. Its access checks and `?from=` validation stay the same.
2. Test the panel: it opens over the current page, closes with Escape and the close button, and asks first when there are unsaved edits (D4). Expected: fails.
3. Keep the unsaved draft in a provider in the Studio layout, so Back does not lose it. Do not write it to browser storage or logs.
4. Open the panel from the companion with `RouterLink`. In the CV editor and page editor the companion keeps its plain link, because the chat and the CV editor save the same profile and would conflict.
5. Extend `companion.spec.ts`: open, refresh, Back, unsaved edits, and a phone-sized screen.

**Accept when:** The chat opens without leaving the page, a refresh shows the full chat, unsaved edits survive closing, and the panel never opens over the CV editor.

### Step 7: One layout per area

Start only if P1.2 passed.

**Paths:** Add `layout.tsx`, `error.tsx` and `not-found.tsx` to `(platform)`, `(public)`, `(workspace)`, `(editor)` and `(bare)`, and `apps/devstudio/src/components/layout/RootShell.tsx`. Remove `app/layout.tsx`, `app/@header`, `app/@footer`, and the re-exported layouts of `[username]/edit` and `review`. Change `site-paths.ts`, `get-presentation.ts` and the docs listed under side effects.

**Uses and provides:** `RootShell` holds what all areas share: fonts, global CSS, account preferences, providers and `AppLayout`. Each layout passes its header, footer, language and theme.

**Work:**

1. Record the current behavior first: for one URL per area, save status, `lang`, theme, header, footer and structured data in a browser test. Expected: passes on the old layout.
2. Extract `RootShell` from `app/layout.tsx` with no behavior change. Run the layout tests.
3. Move one area at a time: `(bare)`, `(editor)`, `(workspace)`, `(platform)`, then `(public)`. Move the matching slot content into the layout and delete those slot files. Point `component-styles.test.ts` at `RootShell` once `app/layout.tsx` is gone. Run the test from item 1 after each.
4. `(public)` keeps reading `x-profile-path`, because it needs the full path and custom hosts. The other four stop using it for appearance. A missing profile still becomes `null` there, never `notFound()`.
5. Move `@chat` up to `(workspace)` and remove the open site's link from the header (D5).
6. Delete branches of `getRouteAppearance`, `isPlatformPath` and `AppLayout` that nothing uses.
7. Update the page layout design, `developing-page` skill, `AGENTS.md`, `DESIGN.md` and route links in docs. Run `pnpm check:links`, `pnpm check:docs`, `pnpm check:skills` and `pnpm check:agents`.
8. Run `pnpm verify`, `pnpm build` and all Studio browser tests.

**Accept when:** The test from item 1 gives the same results as before, the 25 slot files are gone, and a custom host shows the right site, language and 404 page.

### Step 8: Login as a popup

Lowest priority. After signing in, people go to `/studio` with a full load anyway.

**Paths:** Add `(platform)/@auth/(.)login/page.tsx`, `@auth/[...rest]/page.tsx`, `@auth/page.tsx` and `@auth/default.tsx`. Change `PlatformHeader.tsx` and the login page.

**Uses and provides:** The same login form for the popup and the page.

**Work:**

1. Read the login page and its tests. Write down how `?next=` and provider buttons work.
2. Test that the popup opens from the homepage, keeps `?next=`, and that `/login` still opens as a page.
3. Build it. Sign-in, password checks and redirects stay on the server and unchanged.

**Accept when:** Login opens over the homepage, the direct URL and redirects from private pages show the full page, and the login browser tests pass.

## Verification

The table below records the earlier Studio run. See completion evidence for later work.

| Check | Command or procedure | Result |
| --- | --- | --- |
| UI package | `pnpm exec vitest run --project @mystudio/ui public-packages/ui/src/navigation/link` | Focused links, StudioPage and footer passed, 33 tests |
| Trello | `pnpm exec vitest run --project @internal/trello` | Combined Studio, PageForge and Trello run passed, 1523 tests |
| Page builder | `pnpm exec vitest run --project @internal/pageforge` | Combined Studio, PageForge and Trello run passed, 1523 tests |
| Studio | `pnpm exec vitest run --project devstudio` | Combined Studio, PageForge and Trello run passed, 1523 tests |
| Static, security and affected checks | `pnpm verify` | Passed all 19 tasks after allowing the npm advisory lookup. 3660 tests passed and 4 skipped. All 652 CLI tests passed separately. |
| Production build | `pnpm build` | All 13 tasks passed locally. |
| Browser flows | `pnpm --filter devstudio build:e2e`, then `pnpm test:e2e:devstudio`. CI skips this suite, so run it locally | Fixture build passed. 14 focused desktop and mobile cases plus one desktop network test passed on port 4198. Full suite not run |
| Docs and links | `pnpm check:docs` and `pnpm check:links` | Documentation lint, format and links passed in verification. |
| Storybook | Focused Chromium stories | 23 tests passed in 7 files before the split. After the split, 141 tests passed across all 36 Studio story files and the Easy Builder walkthrough. |
| Import rules | `pnpm exec vitest run --project devstudio apps/devstudio/tests/import-directions.test.ts` | Passed with 506 fixture files covering eight features, shared components and eight lower folders. |
| Loading ahead | Production build with the network panel open: sidebar, lists and a Trello board | Site list sent no route request until focus. Sidebar and live Trello not run |
| Manual check | New "Studio navigation" section in `docs/testing/manual-testing.md`: links, Back, refresh, unsaved work, phone width, keyboard, Turkish, custom host | Not run |

### Selected-site production fixture trace

At `091a8c03b`, 9 of 33 stored fingerprints matched and 24 had changed since the plan recorded them. The current route, shared UI and PageForge consumers governed the management layout and preload decisions.

On 29 December 2026, the fixture production build served each selected-site screen over loopback with HTTP 200. The tracer counted one site lookup per request, two Auth API requests and the database HTTP calls below. The PageForge column is a subset of the database column. A release review RPC can represent substantial database work even when its HTTP count is one.

| Screen      | PageForge reads | Database reads |
| ----------- | --------------- | -------------- |
| Pages       | 4               | 9              |
| Settings    | 3               | 8              |
| Languages   | 2               | 7              |
| Collections | 3               | 8              |
| Images      | 2               | 7              |
| Release     | 3               | 8              |
| Domains     | 4               | 9              |
| Apps        | 1               | 6              |
| Assistant   | 2               | 7              |

Pages and Languages use the release review. Settings reads usage and pages, which other write paths can change. Collections uses hover and focus prefetch with layout invalidation after successful writes. The sidebar leaves automatic prefetch off for the other destinations. Opening Pages used its existing review and page-list reads and sent zero images or domains requests in the trace.

In independent Chromium production runs, Collections sent zero requests before interaction, then one RSC prefetch on keyboard focus or pointer hover. After a collection save, opening Pages and returning to Collections showed the saved title.

The wider local selection covered 102 desktop and mobile cases across the production fixture runs and isolated retries. The older publication, transfer, collection binding and unsaved Back cases passed with isolated fixture traffic and longer local budgets. The full suite stopped after two existing AI cases expected retired HTTP routes. Both applications built successfully. The verification graph passed 4,542 non-CLI unit cases and 13 affected typechecks. The two Cloud sandbox skill-authoring failures and hosted checks keep P9.1 open.

## Risk and rollback

- **Lost edits.** The biggest risk. A client-side link out of an editor skips the browser warning. Step 2 adds a browser test for this before any editor link can change.
- **Access.** Moving a check into a layout would skip it on later navigation. Each page keeps its own check, with a test.
- **Wrong theme or language.** Links between areas stay plain until step 7.
- **Overwritten theme.** Splitting settings from the theme changes what a save sends. P4.5 ships separately with tests for a stale and a missing theme.
- **Published sites.** Step 7 touches every public page and custom host. Ship it alone and check a preview deployment first.
- **Other work.** The easy builder changes the same files. Finish or pause it before step 4. Step 0 moves most of them, so do it when no other branch is open.
- **Too many requests.** Each preload renders a page. Step 4 counts the reads first, and Trello cards never load ahead.
- **Old data.** A preloaded page can be out of date. Only pages changed through Server Actions with `revalidatePath` use `PreloadLink`.
- **Rollback.** No step changes the database or saved data, so each step can be reverted by itself. Reverting step 4 or 5 breaks newly copied links to images, collections or cards.
- **Needs approval.** Commits, publishing the UI package, deployments, and any test against real Trello boards or hosted data.

## Execution checklist

- [x] **P0.1** Easy Builder paused for this work. Initial Studio changes committed in `4cededea1`.
- [x] **P0.2** Compare the checksums and read changed files again.
- [x] **P0.3** Agree decisions D1 to D5. Needs the owner.
- [x] **P0.4** Move single-feature screens to `src/features`.
- [x] **P0.5** Group shared UI in `src/components`, extend the Storybook scope and make the view style test check real folders.
- [x] **P0.6** Update the conventions, docs, skills and generated guide.
- [x] **P0.7** Add the import rules with a test for each allowed and banned import.
- [x] **P0.8** Apply D7 to DevPortfolio.
- [x] **P1.1** Build the throwaway app with several root layouts, the chat popup and the custom host.
- [x] **P1.2** Record the result for the popup, `[username]` groups and the 404 page.
- [x] **P2.1** Add `RouterLink` with tests and a changeset.
- [x] **P2.2** Use it for the `StudioPage` back link.
- [x] **P2.3** Move chat and preview out of the Studio layout and delete its path check.
- [x] **P2.4** Change the Studio-to-Studio links and leave the listed ones plain.
- [x] **P2.5** Add browser tests for no reload and for the unsaved-work warning.
- [x] **P2.6** Add `PreloadLink` and `HoverPrefetchLink` with tests.
- [x] **P3.1** List the tests that expect a 404 or redirect status in Studio.
- [x] **P3.2** Add `StudioLoading` and `studio/loading.tsx`.
- [x] **P3.3** Load list items ahead on hover or focus.
- [x] **P4.1** Confirm the site sidebar design.
- [x] **P4.2** Add `SiteSidebar` and the `(manage)` layout.
- [x] **P4.3** Test that every site page checks access without the layout.
- [x] **P4.4** Give images a page and keep `#images` working.
- [x] **P4.5** Give the theme panels their own save, then move settings and keep its hashes working.
- [x] **P4.6** Give collections and entries paths and redirect the old query links.
- [x] **P4.7** Count the reads of each site page, then preload the cheap ones from the sidebar.
- [x] **P5.1** Move the board into a layout and test that changes refresh it.
- [x] **P5.2** Add the card page with its ownership checks.
- [ ] **P5.3** Dialog, comments and drag tests passed. Check Back, refresh and focus on an approved disposable board.
- [ ] **P5.4** Unit test confirms prefetch is disabled for every visible card. Check network traffic on the approved disposable board.
- [x] **P6.1** Confirm the chat panel's design.
- [x] **P6.2** Share the chat loader and add the `@chat` panel.
- [x] **P6.3** Keep unsaved chat edits and extend `companion.spec.ts`.
- **P7.1–P7.5** Dropped after the failed P1.2 experiment. Keep the shared root and slots.
- [x] **P8.1** Read the login page and add the popup.
- [ ] **P9.1** Manual guide updated. Finish the remaining verification table rows after the pending changes.
- [ ] **P9.2** After the UI release, replace mezatonline's own preload links with the package ones. Needs approval.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
| P0.3 | Owner agreed the proposed answers to D1-D5 on 26 December 2026 |
| P0.2 | All 33 SHA-1 checks matched the initial tree at 8edd85a1d. |
| P1.1 | Built the isolated Next 16.5.3 experiment with two roots, the interception slot and proxy. The slot failed strict matching. The control build passed. |
| P1.2 | Recorded the strict routing error and production HTTP results for both username groups, custom host and 404 above. |
| P2.1 | RouterLink native and Next routing tests passed. Added a UI minor changeset and regenerated the catalog. |
| P2.2 | StudioPage tests passed with router navigation by default and a native opt-out for editor links. |
| P2.3 | Layout tests and mobile and desktop Chromium frame checks passed for Studio, chat and preview. |
| P2.4 | Studio home, header and footer preserved a document marker in Chromium at both widths. Editor entry cleared it. |
| P2.5 | Chromium desktop and mobile preserved the Studio document and showed beforeunload on Back from a modified editor. |
| P2.6 | Focused UI tests passed for native fallback, preload, pointer enter, focus and forwarded callbacks. |
| P3.1 | Listed the affected private status checks above. Signed-out management rejection passed at both widths. |
| P3.2 | Translated busy status test passed. Only private Studio routes received loading files. |
| P3.3 | Production Chromium observed zero site requests before focus and a route request after focus. Portfolio paging uses the same link. |
| P5.2 | Fixture tests reject invalid, closed and foreign cards before reading comments. |
| P8.1 | Production desktop and mobile login popup, Escape, refresh and standalone login checks passed. Server sign-in logic is unchanged. |
| P5.1 | Board layout builds. Fixture tests verify layout invalidation after editing, moving and deleting cards. Live Trello refresh remains unchecked. |
| P0.4 | Moved screens, tests and stories into eight Studio feature folders. The focused Studio run passed 199 tests in 54 files. |
| P0.5 | Both view folders have entries and all five style checks pass. Both Storybook scope tests pass and all 36 Studio story files remain in scope. |
| P0.6 | Updated app rules, generated the Studio guide and updated conventions, skills, PageForge docs and manual test links. |
| P0.7 | Confirmed the original rules missed forbidden imports. All 506 import fixtures now pass. Moved AccountStatus out of the billing screen. |
| P0.8 | DevPortfolio typecheck and all 107 tests passed. Import fixtures now cover both apps. |
| P4.3 | Standalone ownership tests cover builder, apps, settings, images, collections, domains, assistant, languages, release and audience. |
| P4.4 | The builder no longer calls listAssets. Existing hashes keep the query. |
| P4.5 | Settings preserve appearance and mode. Theme actions compare both and protect the write against concurrent changes. |
| P4.6 | Collection and entry routes share one loader. Legacy query links redirect after ownership and slug checks. The list still renders in the view pending the sidebar design. |
| P9.1 | Local verification passed 19 tasks with 3,676 tests passed and 4 skipped. CLI passed 657 tests. Production build passed all 13 tasks. After browser test updates, six desktop and mobile fixture cases passed for first site, settings, images, theme, publication and prefetch. All 47 focused Storybook cases passed across 13 files after story fixes. DevPortfolio typecheck passed again. Full browser suite and live checks remain open. |
| P6.1 | Owner selected [Studio Chat](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19883). Reused the chat window, composer and proposal controls in a right-side sheet. |
| P6.2 | StudioChatLoader checks the session and profile for both the panel and full page. Native editor links and refresh open full chat. |
| P6.3 | In-memory text and applied edits survive Back and confirmed dismissal. Escape and Close prompt on dirty drafts. Verification passed 19 tasks with 3,683 tests passed and 4 skipped. All 22 companion browser cases and 11 focused Chromium stories passed. One fixture preferences error did not recur in the six chat reruns. The Studio production build passed. |
| P4.1 | Owner approved using the shared UI Sidebar on 29 December 2026 after the design and roadmap check found no approved site-management frame. |
| P4.7 | All nine production fixture routes returned HTTP 200. One site lookup per route. Pages made no image or domain requests. Chromium recorded zero idle Collections fetches, one prefetch on each independent focus or pointer-hover visit, and the saved collection title after revisiting. Eager prefetch stays off for expensive or incompletely invalidated reads. |
| P4.2 | Desktop and 320 px production Chromium passed persistent site management navigation, active links, Back, saved title freshness, the simple-editor query and the legacy images hash. The shared Sidebar story suite passed. Editor and preview routes stay outside the management layout, and an isolated mobile editor test preserved the unsaved Back warning. |
