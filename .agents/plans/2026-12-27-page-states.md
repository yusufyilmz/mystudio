# Shared page states for MyStudio and MezatOnline

**Goal** A full-route fallback fills the available page area. A sidebar, list or offline message stays where the user was working. The message and actions stay readable at any width.

**Status** MyStudio uses ViewState for custom messages and empty collections and PageState for eight presets. MezatOnline adoption is deferred. Step 4 is a migration plan only, based on the previous inventory. Manual zoom and theme comparison remain open.

**Scope** Share state presentation and layout in `@mystudio/ui`. Preserve application routing, permission checks, copy, retry behavior, prices, bids and refresh policy. No data migration, publishing or app upgrade is part of planning.

**Starting point** MyStudio `feat/studio-page-navigation` at `4cededea1` has local page, theme and control changes. MezatOnline `feature/MT-085--home-and-auction-discovery` at `eced246` started clean. Preserve work in both checkouts. Paths below use `UI` for `public-packages/ui/src` and `MZ` for the sibling `../mezatonline/src`.

## Codebase findings

### Files read

| File and lines | What matters | Used by |
| --- | --- | --- |
| `UI/layout/page-shell/PageLayout.tsx:61-96`, `PageLayout.test.tsx:58-96` | One skip target and one main. The frame is a flex column with a viewport minimum. Main grows but is not a flex container. With a footer the main itself has a viewport minimum so normal pages keep the footer below the fold. | P2 |
| `UI/layout/page-variants/ViewState.tsx`, `styles.ts` and `page-state.css` | Shared section, static Card, PageHeading, announcement, actions and frame sizing. | P1, P2 |
| `UI/layout/page-variants/PageState.tsx` and `packages/config/src/i18n/messages/tr/ui.ts` | Eight presets read localized strings, with English defaults and caller overrides. | P1, P3 |
| `UI/typography/page-heading/types.ts`, `PageHeading.tsx` and `styles.ts` | Compact headings and title IDs allow local states to name their section without a second heading. | P1 |
| `apps/devstudio/src/app/error.tsx` and `not-found.tsx` | The routes render PageState directly. RouteRecoveryActions owns Back and Home. | P3 |
| `apps/devstudio/src/app/(studio)/[username]/[[...path]]/not-found.tsx` | The unavailable state keeps its lock, spotlight, generic copy and platform links. | P3 |
| `UI/layout/page-variants/ViewState.stories.tsx` | `Stack` shows a compact h3, decorative icon, description and action. The region grows with its content. | P1, P4 |
| `MZ/app/[locale]/layout.tsx:74-105`, `MZ/components/layout/PageLayout.tsx:6-55` | The root uses the package frame with header, footer, children and a parallel auth slot. The similarly named local component is a padded 86rem content column. | P2, P4 |
| `MZ/components/states/PageLoading.tsx:11-20`, `RecoveryState.tsx:22-159` | Four loading routes re-export a locale-aware adapter. It currently puts an inline h3 recovery panel inside that column. Eight variants select icon, tone and role. | P1, P4 |
| `MZ/components/states/ViewEmptyState.tsx:8-20`, `RefreshOnOpen.tsx:6-33` | The original wrapper added an inbox icon and dashed styling to the retired `EmptyState`. The other renders null and refreshes once if the absolute clock difference exceeds 15 seconds, waiting for connectivity. | P4 |

### Contracts and excerpts

- `MZ/components/states/RecoveryState.tsx:67-81` exposes `headingLevel?: 1 | 2 | 3`, `layout?: "inline" | "centered"` and two actions. Only `load-error` and `unavailable` use alert. The other variants use status. Loading adds busy state and skeletons.
- `MZ/components/controls/RecoveryActionControl.tsx:9-45` accepts either `href` or `onClick`. Leave Next links, icons, retry handlers and the 44px minimum target there. Keep secondary before primary.
- `UI/layout/page-shell/PageLayout.tsx:74` uses `cn("w-full flex-1", footer && "min-h-svh")`. A child with percentage height alone has no guaranteed height. A second viewport inside main adds unwanted scrolling.
- `public-packages/ui/exports.config.json:35-81` maps each existing page explicitly. At the original review MezatOnline had UI 5.3.0 installed and no `./page-state` export. Its root passed `pointer={{ circle: true }}` and `background.surface: "default"`. In this checkout use `foreground={{ pointerCircle: true }}` and `background={{ effect: "grain", fill: "default" }}` when upgrading to the matching package. See `UI/theme/variables/background.ts:3-26`.

### Patterns to follow

Use `apps/devstudio/src/app/not-found.test.tsx` for localized actions, `UI/layout/page-variants/ViewState.test.tsx` for decorative icons and `UI/layout/page-variants/PageState.stories.tsx` for compact and standalone examples. MezatOnline's `RecoveryState.test.tsx:9-78` uses server markup and JSDOM. Its `PageLoading.test.tsx:9-21` covers both locales, status and the page-content marker.

### Callers and side effects

Repeat `rg -n 'PageLoading|RecoveryState|RefreshOnOpen|ViewEmptyState' src -g '*.tsx'` in MezatOnline. Production importers at planning time are grouped below. The checksum list gives full paths.

- Four marketplace loading files cover store, item, auction list and auction detail.
- Ten RecoveryState importers include PageLoading, locale error and not-found, account loading and sidebar error, CatalogPage, OfflineRecovery, FeaturedAuctionsSection, QueueError and CaseLoading. The sidebar also uses centered layout. Centering alone cannot imply page height.
- Eight ViewEmptyState importers cover events, four moderation screens, seller items, member item and storefront. Migrate those eight in P4.4. Leave the four RefreshOnOpen callers on auction list, auction detail, account overview and bids unchanged.
- In MyStudio, search for imports of `@mystudio/ui/page-state`. Keep the app in charge of translations, routing and custom-domain destinations.

### Rules that apply

Follow [architecture](../../docs/architecture.md), [conventions](../../docs/conventions.md), [page guidance](../skills/developing-page/SKILL.md) and [repository gates](../../AGENTS.md). Use component docs and story skills before UI edits. Keep shared UI independent of apps. Follow MezatOnline's own `AGENTS.md` and installed Next.js docs before its implementation. Use fictional fixtures. Leave MezatOnline browser and database tests to CI unless explicitly requested on local Supabase.

### Original baseline checks

| Command | Observed result |
| --- | --- |
| Initial MyStudio feedback and frame tests | 22 passed across 3 files |
| MezatOnline `pnpm test src/components/states/` | 13 passed across 3 files after allowing Vitest to write its temporary config |
| Bounded lookups for error and loading screens, manifest and caller searches | Confirmed owners, imports and installed UI version |

### Ruled out and unknown

Do not turn every empty list into a page, make every centered panel full height, or introduce one component per status. RefreshOnOpen has no visual state. **Unknown** which UI release MezatOnline will adopt. Inspect its installed exports and typecheck before switching. Until then keep its current components working.

### Checksums

For MyStudio, check only the entries starting with `apps/`, `packages/` and `public-packages/` using `shasum -c --quiet`. The sibling entries are the original inventory. Recheck them when the MezatOnline task starts. Re-read changed files and repeat caller searches before editing.

```text
5b555aad960c417fce446859b50dac8dea46d0e6  ../mezatonline/AGENTS.md
443820a4856c2dd593994659abe4d090fa492b0f  ../mezatonline/package.json
dcaadd847644c87e40537828e97e779d0ef1fce9  ../mezatonline/pnpm-workspace.yaml
bb982d81f2814c83321b0b80a819a8c0339927ca  ../mezatonline/src/app/[locale]/(marketplace)/[username]/(store)/loading.tsx
bb982d81f2814c83321b0b80a819a8c0339927ca  ../mezatonline/src/app/[locale]/(marketplace)/[username]/items/[item]/loading.tsx
bb982d81f2814c83321b0b80a819a8c0339927ca  ../mezatonline/src/app/[locale]/(marketplace)/auctions/(list)/loading.tsx
2a246f1d30919aaeb2cb2789733fbfd7ae679d85  ../mezatonline/src/app/[locale]/(marketplace)/auctions/(list)/page.tsx
bb982d81f2814c83321b0b80a819a8c0339927ca  ../mezatonline/src/app/[locale]/(marketplace)/auctions/[slug]/loading.tsx
8d0127358bac8a09398cfabd0b65f9a85daba777  ../mezatonline/src/app/[locale]/(marketplace)/auctions/[slug]/page.tsx
5c8c688bf2e162b59ed01d53c737be6a8c9ccfca  ../mezatonline/src/app/[locale]/(marketplace)/events/page.tsx
0c63d08946feef387ddd964b0c3626612f3a0276  ../mezatonline/src/app/[locale]/@auth/default.tsx
3c232a2ffaa03ab018f0a26643c28b6767e156d5  ../mezatonline/src/app/[locale]/account/(workspace)/(overview)/bids/page.tsx
d6f63cb6a8b840af1eb126f64de2b87a6dbc7b2a  ../mezatonline/src/app/[locale]/account/(workspace)/(overview)/page.tsx
f9c38673ab44f8d29792f73749b9475d5dec577e  ../mezatonline/src/app/[locale]/account/(workspace)/@sidebar/error.tsx
b56fb41d24d74e41598ef3c70ce20de3d317bb90  ../mezatonline/src/app/[locale]/account/(workspace)/loading.tsx
19ff0ab2fe8bb18f7f496e9dfe19f61b36aea47e  ../mezatonline/src/app/[locale]/error.tsx
8df4410ae5056c89d3d02205e4b6987bf295dc52  ../mezatonline/src/app/[locale]/layout.tsx
001e05e6c9436b50f879fec0cc12f402669da568  ../mezatonline/src/app/[locale]/not-found.tsx
2eabe1b5377721a423ec1f9a68bf079f62cf62a2  ../mezatonline/src/components/controls/RecoveryActionControl.tsx
8b8b31af3b23721ec05701371a5ad1c0c920251b  ../mezatonline/src/components/layout/PageLayout.tsx
ee0483a9a09a5074f123592fbb0d7cb3e8ca4f6e  ../mezatonline/src/components/states/PageLoading.test.tsx
86c092a5a4413bae00bfdd05eb599c10d55ee67f  ../mezatonline/src/components/states/PageLoading.tsx
5e90ea007b6c62fdefd11dabb49d9dd90ca63c37  ../mezatonline/src/components/states/RecoveryState.test.tsx
f8e2d8d265b07b9bcc2e059553d46668aeabe781  ../mezatonline/src/components/states/RecoveryState.tsx
c649a30ce7d6ec0613d321e29d314d53abe00a38  ../mezatonline/src/components/states/RefreshOnOpen.test.tsx
0974e15b385194fdba767f22200c971a77c736cd  ../mezatonline/src/components/states/RefreshOnOpen.tsx
0e66b4d01ab291b8870a34b9ec16d6d0e32d0127  ../mezatonline/src/components/states/ViewEmptyState.tsx
f085c2b009600c8a62d9c470406b8f0a5d9e803b  ../mezatonline/src/features/catalog/CatalogPage.tsx
04cb2214b2f9caafff30878aa4c559b59beb5465  ../mezatonline/src/features/catalog/OfflineRecovery.tsx
a7222e7efbce9daa63082ca9fbcea489d599c7ea  ../mezatonline/src/features/home/FeaturedAuctionsSection.tsx
f852a37be12b2c331a394eab09411e49b66afdbd  ../mezatonline/src/features/moderation/AuctionSubmissionReviewPage.tsx
e0f5501e76e4e3b38b32351e694c8f65c9af9292  ../mezatonline/src/features/moderation/CaseLoading.tsx
3e2444f891db7264d3d05442dfa3ec4349588cfb  ../mezatonline/src/features/moderation/InvestigationPage.tsx
21800dc92cb7870997ef3ef214b57af1aa2d29e9  ../mezatonline/src/features/moderation/ItemReviewPage.tsx
e182f72d6939987f7c42c95a4120627c212b5953  ../mezatonline/src/features/moderation/QueueError.tsx
56bc62d1f439088b867ceebbbc33766a635e06f6  ../mezatonline/src/features/moderation/SellerReviewPage.tsx
9d9970476f1111445f3a49b9f5b9b7f12aafb01c  ../mezatonline/src/features/selling/SellerItemsPage.tsx
9fbd3e912227c47b57fb18d688e5a55601b2963c  ../mezatonline/src/features/storefront/MemberItemPage.tsx
0eb2206978d9c2941a6b2f5b9e2695b21c1f629a  ../mezatonline/src/features/storefront/StorefrontView.tsx
58a70beed89d4bc64d4a728b726f42b804ddcaf3  ../mezatonline/src/i18n/messages/en.ts
d0b7e7bf6f48baf1dced679e5db8a8acbc137b86  ../mezatonline/src/i18n/messages/tr.ts
b1768664b7539078fa5bd7f314095ea0bacda291  AGENTS.md
89695a778f16d0e9194367a4f91feff462d99475  docs/architecture.md
01d3f487e82688a955cdfa4bc41df61792fede63  docs/conventions.md
7ec75960b60a5a2aba081b9db206258e31d8cb21  package.json
d45144057099e82662653c565287aaa5776ffaa6  apps/devstudio/src/app/(studio)/[username]/[[...path]]/not-found.test.tsx
aa010f9ab059460ae88bc8c16e21ed8e538cdf34  apps/devstudio/src/app/(studio)/[username]/[[...path]]/not-found.tsx
5cf5da045da65ee0673f2ee1417816ac831985d5  apps/devstudio/src/app/error.test.tsx
3cda2345464b22f40d67b598085c5eb80fe9d60a  apps/devstudio/src/app/error.tsx
a95f52b6015b7bc3fda4c76b62a40a6f56170b58  apps/devstudio/src/app/not-found.test.tsx
43f5b3423750130282562c656c4cce751818a2cc  apps/devstudio/src/app/not-found.tsx
8ee42d7a95b2c4ac59080d6508ddfa4b7caa5a2c  apps/devstudio/src/components/layout/RouteRecoveryActions.stories.tsx
229635dfb606870a0cac874d817597f5a0a8a10f  apps/devstudio/src/components/layout/RouteRecoveryActions.tsx
c1d69f918b875a66b475f4d2ed36e096c5025c80  apps/devstudio/src/features/pageforge/portfolios/review-section/ReviewSection.stories.tsx
58e5f18e65b80711db982789ee7bba9ccae977e5  apps/devstudio/src/features/pageforge/portfolios/review-section/ReviewSection.tsx
c43d9f203173f69c99d94fcb6fd5b7f618aa6832  apps/devstudio/src/lib/pageforge/portfolios/review-section/styles.ts
2ae70f81790654eba3cb2eaf30f0ca5b523c00bc  apps/devstudio/uitests/e2e/portfolio/missing.spec.ts
17ddcacbb63aa3f5d65d0a54047e4b2a8b275b9b  packages/config/src/i18n/messages/en/pages.ts
b6d9a4cf6f526f86547d32e8d767bd4ee79819cb  packages/config/src/i18n/messages/tr/pages.ts
525842aaeda3700399c3d35a5580518fa841c2ed  packages/config/src/i18n/messages/tr/ui.ts
777faea7f9ba2232ce3c281baa33ab001eb6fbfd  packages/trello/src/components/pages/TrelloBoardDirectory.stories.tsx
fd44730aa1c7a66f834b5aac8dc9142f2072530c  packages/trello/src/components/pages/TrelloBoardDirectory.tsx
fee94dcc5fcffd33cf830b86d1746a8ecd64a1fe  public-packages/ui/exports.config.json
16bd0a19ad1471456173e9c3fbd5b23fdcbf4140  public-packages/ui/package.json
350ebef899e1fdb66b334f57b65a40219cccace1  public-packages/ui/src/editors/portfolio-controls/CollectionEditor.tsx
97e14b12391b6e3797f7def55b8ae1c41e0cb52c  public-packages/ui/src/editors/portfolio-controls/PortfolioControls.stories.tsx
5bcf83e5e58d1d2d901a565d835f22ee1b4ff912  public-packages/ui/src/cards/card/Card.stories.tsx
70a641ea4a0ce00188d28891df7719cd13c01935  public-packages/ui/src/cards/card/Card.tsx
821114fd76a98b074324ebfe1d728a6d760fef8d  public-packages/ui/src/cards/card/CardSkeleton.tsx
26c6bde15882f9ebfecefbbe1e57287d23363902  public-packages/ui/src/cards/card/types.ts
33e08526f5385cc25127197acc857b581cd3fa3f  public-packages/ui/src/effects/scroll/ScrollMotion.tsx
fb58a18ab389ebc3b50e405d9e886b5db1df6183  public-packages/ui/src/feedback/toast/ToastReview.fixtures.tsx
5cea7a31b175acb4d7e975a671a1542a11bb70ca  public-packages/ui/src/layout/page-shell/PageLayout.stories.tsx
a5ab5941a16692253f4c9a26a81caa1b9056f753  public-packages/ui/src/layout/page-shell/PageLayout.test.tsx
1958f1c3de80e1b4b23a2c7d7444c453356d8fb0  public-packages/ui/src/layout/page-shell/PageLayout.tsx
bd16a79e3b722324eeae8307600b3dbca6316ed5  public-packages/ui/src/layout/page-shell/PageShell.tsx
278e650ea373899c0f11f1f8a49c414d741e69bf  public-packages/ui/src/layout/page-variants/PageState.stories.tsx
9ba3efbc59e196ea82d42422be08a01c0a78374d  public-packages/ui/src/layout/page-variants/PageState.test.tsx
ba2078a5d217035aa14dfedde670bf99f984ad33  public-packages/ui/src/layout/page-variants/PageState.tsx
a53c76b3b1b2785adaa7bc6972093e6f305b7fa2  public-packages/ui/src/layout/page-variants/ViewState.figma.ts
9ae2ba26b6dd44e5af310f4a32aa51b0b95677f7  public-packages/ui/src/layout/page-variants/ViewState.stories.tsx
df49553e45ebdeb877b170d57c6978a30739f062  public-packages/ui/src/layout/page-variants/ViewState.test.tsx
0fc4ed689044458503953410c9f759ad31e96cd8  public-packages/ui/src/layout/page-variants/ViewState.tsx
9bb2f538c7b79c7305bd13e738a3f7aa62186de1  public-packages/ui/src/layout/page-variants/page-state.css
b05c58130123e09ba4e36ad1276d0f46ce9a332b  public-packages/ui/src/layout/page-variants/styles.ts
e118cc228cd7d3c57ab04d7b3b5f15026eddfa8f  public-packages/ui/src/planning/agenda/Agenda.stories.tsx
481fc584cc3555d32163402014d9813b78f04b28  public-packages/ui/src/planning/agenda/Agenda.tsx
0eb40ebda3f621a2f680607074bf20fae38eb64e  public-packages/ui/src/planning/daily-schedule/DailySchedule.stories.tsx
1a1c24760dba0109512f0c33350107a8fd3aec3c  public-packages/ui/src/planning/daily-schedule/DailySchedule.tsx
e79024d1d35feab99e26b80045886a8e3d979471  public-packages/ui/src/theme/variables/background.ts
1f3c7bac5322a20859336e3d8de63215fba899bd  public-packages/ui/src/typography/page-heading/PageHeading.stories.tsx
6bc1f0627a6636b52b5dd042bb9956edb9167706  public-packages/ui/src/typography/page-heading/PageHeading.tsx
8cec79203a6e090d815728c6bdc706f67643bb43  public-packages/ui/src/typography/page-heading/styles.ts
837b9e5b052bbd7ee81fa80060aecbd40c2ce75b  public-packages/ui/src/typography/page-heading/types.ts
```

## Design

**Sizing** Give the outer region the space and constrain the inner message. Use one `layout` choice so callers cannot accidentally combine an inline row with viewport sizing.

| Layout | Width and height | Examples |
| --- | --- | --- |
| `page` | Full main width, grows to available height between header and footer. Center a readable panel up to 32rem with responsive padding. | Route loading, error, 404 |
| `standalone` | Full available width and minimum 100dvh when no surrounding chrome takes space. Grow with long content. | Published site unavailable |
| `panel` | Centered within the parent width, natural height, no viewport minimum. | Sidebar failure, moderation queue |
| `stack` | Full width and natural height. The icon, copy and actions stay in a column aligned to the start at every width. | Empty collection, first item invitation |
| `inline` | Full row at natural height. Stack actions on narrow screens. | Offline notice above cached results, local failures, no matches |

**Shared API** Use `ViewState` from `@mystudio/ui/view-state` with a required title for custom states. `PageState` from `@mystudio/ui/page-state` takes a required variant and optional overrides. The default card and heading choices are documented in the [UI guide](../../public-packages/ui/README.md#page-states).

```tsx
<PageState variant="not-found" />
<PageState variant="load-error" layout="panel" level={2} actions={retryButton} />
<PageState variant="loading" />
<ViewState loading layout="stack" title={copy.loadingTitle} />
<ViewState layout="stack" type="ghost" title={copy.emptyTitle} actions={addButton} />
<ViewState title={copy.title} description={copy.message} type="glass" effect="aurora" />
```

Both accept flat `type`, `effect`, `layout`, `level`, `headingRole`, `textEffect`, `icon`, `eyebrow`, `title`, `description`, `actions`, `className` and `data-slot`. `offline` and `no-results` default to inline. Other presets default to page. Local layouts select a compact heading. Navigation remains app-owned.

**Ownership** The route chooses the state, safe localized copy and actual action elements. PageState supplies defaults to ViewState. Both leave the document, main, site header and site footer to the frame. Use the existing theme tokens and static styling. The access variants convey a decision already made by the server. No storage, persisted fields, new authorization decisions or network calls.

**Sizing contract** Mark only a page root with `data-page-state="page"`. For that route, let main become a flex column and remove its extra viewport minimum. Let the state grow with `flex: 1`, full width and centered grid content. Keep one viewport minimum on the outer frame. Target the actual page slot, including known ScrollMotion wrappers, with a scoped CSS selector. Avoid matching arbitrary descendants or the auth overlay. Preserve normal pages' existing minimum and footer placement. In an embedded preview use the host's available height. Avoid fixed positioning, fixed heights, viewport width and hard-coded header offsets. Long text must scroll naturally.

**Usability** Default to h1 for whole routes and h3 for local states. Keep an existing page heading if one is already present and set a lower level. Preserve status versus alert mapping, unique title IDs, noninteractive icons, wrapping actions and reduced motion. Announce loading text outside the busy skeleton subtree. Use a silent `ViewState` with `layout="stack"` for an empty collection and `PageState variant="no-results"` with a clear-filters action for a filtered search.

## Steps

### Step 1. Shared state content

**Paths** Implement ViewState and PageState with their tests and stories under `UI/layout/page-variants`. Register both public subpaths. Extend PageHeading with compact styling and a title ID.

**Uses and provides** PageStateProps above, plus Card loading, icons and Button action slots. The loading preset sets ViewState loading automatically. CardSkeleton owns the busy indicator and the visible heading supplies the only announcement.

**Work**

1. Add role, heading, long text, loading, two simultaneous states and action-slot tests. Run `pnpm test public-packages/ui/src/layout/page-variants/`. Expect a missing component first.
2. Implement the variant map and layout defaults. Preserve the adapter’s section attributes and test hooks on the outer element. Keep the optional action nodes outside the live text. Do not mount hidden actions or print exception details. Cover every variant in a labelled story gallery.
3. Replace `EmptyState` and `PlanningEmpty` directly with `ViewState layout="stack" type="ghost"` in the review queue, Trello directory, agenda, daily schedule, collection editor and toast examples. Remove the old export and move its icon, heading and action checks to ViewState.
4. Run the same tests, `pnpm generate:exports`, `pnpm generate:catalogs` and the UI typecheck. Review generated diffs and add a UI changeset.

**Accept when** All variants render the intended role and heading, no duplicate IDs or landmarks, and no new app dependency.

### Step 2. Route sizing

**Paths** `UI/layout/page-shell/PageLayout.tsx:61-96`, its test and stories, plus the state styles from step 1.

**Uses and provides** PageState's root marker and PageFrame's existing main.

**Work**

1. Add real browser stories with a header and footer, neither, scroll motion, a narrow sidebar and an embedded preview. Assert bounding boxes, not just class names. Run `pnpm test:storybook public-packages/ui/src/layout/page-shell/PageLayout.stories.tsx`. Expect the short state to leave unused space or create extra scroll before the fix.
2. Apply the sizing contract. For a route fallback only, allow the footer to sit at the bottom of the screen when content is short. Preserve the existing normal-page footer test. Keep unrelated siblings and overlays out of the centering grid.
3. Rerun the stories and `pnpm test public-packages/ui/src/layout/page-shell/`. At 375×667 and 1440×900, verify a short state fills main within 1px and its message is centered. Use long Turkish copy and 200% zoom to confirm all actions remain reachable.

**Accept when** The short page has no extra vertical or horizontal scroll, the panel leaves neighboring content usable and changing state restores ordinary layout.

### Step 3. MyStudio route fallbacks

**Paths** DevStudio root error and not-found routes, public-site not-found route and `src/components/layout/RouteRecoveryActions.tsx`.

**Work**

1. Render PageState directly. Test localized 404 and server error labels, Back, Home and safe sign-in destinations on the platform and custom domains.
2. Remove the four superseded UI exports and their component-specific translations. Keep the public site's standalone lock, spotlight and generic copy. Record the breaking migration in the release notes.
3. Exercise the routes with `pnpm test apps/devstudio/src/app/error.test.tsx apps/devstudio/src/app/not-found.test.tsx 'apps/devstudio/src/app/(studio)/[username]/[[...path]]/not-found.test.tsx'` and the page state and app navigation stories.

**Accept when** Each route has a single heading inside the existing frame and unavailable pages reveal no information about site existence or ownership.

### Step 4. MezatOnline migration after release

**Status** Deferred. This inventory comes from the earlier MezatOnline review. The ViewState work did not read or change that checkout. Recheck the branch, file hashes, installed exports and current callers there before implementing. The paths in this step are relative to MezatOnline.

#### P4.1. Upgrade and check the package boundary

1. Read that checkout's `AGENTS.md`, inspect staged and unstaged work, and rerun the caller searches from this plan. Keep current user work. Reconcile this inventory with any new or moved routes.
2. Before updating, confirm that the old package lacks `@mystudio/ui/view-state` or the new `@mystudio/ui/page-state` API. Use a published release containing **both** entry points, `layout="stack"`, the compact heading style, the shared frame CSS and the matching theme API. Check the release notes for other breaking changes. Update the version at its owner in `pnpm-workspace.yaml` or `package.json`, the lockfile and any installed UI guide or catalog through that app's normal workflow. Do not copy MyStudio source into the app.
3. Search imports, test mocks, stories and guides for the retired `/error-page`, `/not-found-page`, `/not-found`, `/public-page-unavailable` and `/empty-state` subpaths of `@mystudio/ui`. Migrate empty collections as described in P4.4 and use the presets below for route fallbacks. Preserve unrelated Next.js `notFound()` calls. Check the installed Card, Background, PageLayout, PageFrame and PageMain types. Run `pnpm typecheck` to locate remaining incompatible calls.
4. In `src/app/[locale]/layout.tsx`, use the installed document and frame props. Replace legacy pointer nesting with `foreground={{ pointerCircle: true }}` and the old default surface with `background={{ effect: "grain", fill: "default" }}` if still present. Preserve the current artwork, header, footer, theme, skip link, auth slot and auth dialog. Pass translated messages through the existing locale provider. Avoid a second frame.

**Accept when** Both imports resolve, installed styles load, old imports are gone and unrelated routes still have one main, one skip target and their normal footer position.

#### P4.3. Replace duplicated state rendering and map translations

Start with `src/components/states/RecoveryState.test.tsx` and `PageLoading.test.tsx`. Assert the route heading, separate live message, accessible action order and local layout before migrating. The old inline loading h3 should fail the route case.

| Existing API or behavior | Destination |
| --- | --- |
| Standard state name | Use `PageState` with the same supported `variant`. Check the eight values against the installed types. |
| A genuinely custom marketplace message | Use `ViewState` with a required translated `title`. Set `announcement="status"` or `"alert"` only if it should be announced. |
| `headingLevel` | Map to `level`. Let pages default to h1 and locals to h3. Set 2 immediately below a page heading. |
| Old `centered` | Map to `panel` for a local column. Choose `page` explicitly when replacing the whole route. |
| Local default or inline | Set `layout="inline"` explicitly on local loading and error states. The shared defaults for those variants fill the page. |
| Icon, tone, spinner and heading styles | Start with the preset. Override `icon`, `tone`, `type`, `effect`, `headingRole` or `textEffect` only for an intentional difference. Use `icon={null}` to hide the icon. Keep the card static. |
| Title, explanation and context | Pass `title`, `description` and `eyebrow` as translated strings for specific auction, store or account copy. An empty string hides an optional line. |
| Primary and secondary actions | Render `src/components/controls/RecoveryActionControl.tsx` in the `actions` fragment, secondary first. Keep 44px targets, locale-aware hrefs, filter query strings, login return paths and retry callbacks. Let the buttons wrap. |
| Test hooks and live regions | Preserve the `recovery-state` slot via `data-slot`. Audit selectors for `page-content` and update them or retain a compatible hook without a layout wrapper. The frame already owns `id="page-content"`. Never duplicate that ID. |

In `src/i18n/messages/en.ts` and `tr.ts`, map reusable translations into `messages.ui.pageState` for the provider. The key stems are `loading`, `loadError`, `notFound`, `unavailable`, `offline`, `noAccess`, `sessionExpired` and `noResults`. Add `Title`, `Description` and, where needed, `Eyebrow` to each stem. For example, `notFoundTitle` overrides the heading. Test both languages with the real provider, including a partial translation and explicit route copy. English fallback should never replace existing Turkish marketplace text. Keep business-specific detail, action labels and safe authorization decisions in the app.

Migrate `src/components/states/RecoveryState.tsx` to a thin translation and action adapter only where it still adds value. Remove its duplicated styling, icon table, skeleton and live wrappers. Prefer direct shared components at simple call sites. Once callers are migrated, remove any pass-through adapter and update tests and imports together. Keep server reads and client event handlers on their existing sides of the boundary.

**Accept when** All variants have the intended language, layout, heading and tone. Only `load-error` and `unavailable` default to alerts. Others use status. Loading text remains outside the busy skeleton. Controls are outside the live region and keyboard reachable.

#### P4.4. Migrate each caller by the space it replaces

Paths in the table are relative to `src`. The four marketplace routes are under `app/[locale]/(marketplace)`.

| Caller | Required change or regression check |
| --- | --- |
| `components/states/PageLoading.tsx` and the loading files for `[username]/(store)`, `[username]/items/[item]`, `auctions/(list)` and `auctions/[slug]` | Return the loading preset directly into the frame. Retain the localized adapter only where it supplies route copy or locale fallback. Keep all four entry points. |
| `app/[locale]/error.tsx` and `not-found.tsx` | Use `load-error` and `not-found` with `layout="page"`. Preserve localized recovery links, reset behavior and the HTTP status. Keep raw error and account details private. |
| `components/layout/PageLayout.tsx` and `app/[locale]/@auth/default.tsx` | Bypass the padded 86rem column only for whole-route fallbacks. Keep the normal column and parallel auth behavior everywhere else. |
| `app/[locale]/account/(workspace)/loading.tsx` and `@sidebar/error.tsx` | Keep loading in its workspace column. Use a local panel for sidebar retry. Leave the main screen usable. |
| `features/catalog/CatalogPage.tsx` and `OfflineRecovery.tsx` | Use inline no-results with clear filters and inline offline above stale results. Keep filters, listing links and auction data visible. Separate failure from a successful empty search. |
| `features/home/FeaturedAuctionsSection.tsx` | Keep failures and retry within the section. Preserve the rest of the homepage. |
| `features/moderation/QueueError.tsx` and `CaseLoading.tsx` | Use a compact panel or inline state in the existing queue or case column. Preserve access checks and selection. |
| `components/states/ViewEmptyState.tsx` | Replace the wrapper with direct `<ViewState layout="stack" type="ghost" title={labels.empty} />` calls in events, AuctionSubmissionReviewPage, InvestigationPage, ItemReviewPage, SellerReviewPage, SellerItemsPage, MemberItemPage and StorefrontView. Preserve translated title and description strings, the decorative Inbox icon, permitted actions and intentional dashed borders. Use `PageState variant="no-results"` only for filtered misses. Remove `ViewEmptyState` after migrating all callers and mocks. |
| `components/states/RefreshOnOpen.tsx` | No UI migration. Retain the 15-second absolute clock difference, deferred reconnect and single refresh on auction list, auction detail, account overview and bids. Do not replace stale-price refresh with a blocking state. |

**Accept when** At phone and desktop sizes a short route state fills main between the header and footer. Long Turkish copy scrolls without clipping actions. After retry, the page resumes its usual layout. Inline states leave the surrounding page usable. Empty collections stay compact with an h3 under the section heading, no live announcement and only permitted actions. Check English and Turkish with and without actions and confirm no `ViewEmptyState` imports remain. Auth dialogs, access checks, bid state, Save and Watch actions and freshness behavior are unchanged.

#### P4.2. Verify and document MezatOnline

Run `pnpm test src/components/states/`, then the focused route, locale and feature tests for the migrated files. Run `pnpm typecheck` and `pnpm test:unit`. Use the consumer repository's lint, build and documentation checks. Confirm test counts after removing wrappers. Leave database and browser checks to CI under that repository's policy. Never run destructive checks against hosted dev.

Update its page guidance, generated UI catalog, applicable stories, manual index and `docs/testing/manual/` entries. Include English and Turkish examples for loading, 404, server error, access denied, expired session, sidebar retry, genuinely empty collections, zero matches and offline recovery. Check narrow screens, keyboard order, 200% zoom, reduced motion and reconnect. Record observed and pending results separately. Roll back the package pin and consumer migration together if needed.

**Accept when** The relevant checks pass and remaining CI or manual work is explicitly recorded. No publication or deployment belongs to this plan.

## Verification

| Check | Command or procedure | Result |
| --- | --- | --- |
| Shared behavior | Step 1–3 commands, then `pnpm exec tsc --noEmit -p .` inside `public-packages/ui` | 150 focused tests passed. UI, config and app typechecks passed. |
| Package and repository | `pnpm check:exports`, `pnpm check:imports`, `pnpm check:catalogs`, `pnpm lint`, `pnpm verify` | UI build, exports, imports and UI catalog passed. See the run report for repository-wide checks. |
| Browser | Run the ViewState, PageState, PageHeading, PageLayout and RouteRecoveryActions story files with `pnpm test:storybook`. Check light, dark, alternate theme, long labels, keyboard and reduced motion. | 48 Chromium story tests passed. Manual zoom and alternate theme comparison pending. |
| MezatOnline | Step 4 tests and typecheck. CI covers database and browser checks. | Not run |
| Documentation | Update `docs/testing/manual-testing.md` and contents, the three UI skills, MezatOnline's `docs/testing/manual/` and the package release notes. Check links, docs and skills. | MyStudio guides, release note, documentation and links passed. MezatOnline deferred. |

## Risk and rollback

Watch for a double viewport, a clipped action row, duplicate announcements, changed link behavior or a stale auction view hidden by a blocking message. Migrate MyStudio first. Roll back the MezatOnline adapter and package pin together if needed, or restore the previous UI exports and their consumers together. No data rollback is required. Publishing and deployment remain separate decisions.

## Execution checklist

- [x] **P1.1** Test and export the shared state presentation and variants.
- [x] **P2.1** Verify full-route and compact sizing in real frames.
- [x] **P3.1** Migrate MyStudio variants without changing destinations or privacy behavior.
- [ ] **P4.1** Adopt the released UI package in MezatOnline and confirm frame compatibility.
- [ ] **P4.3** Map English and Turkish translations, local actions, tests and adapter props.
- [ ] **P4.4** Migrate all affected routes and sections. Verify both languages, offline behavior and refresh.
- [ ] **P4.2** Complete guides, manual checks and repository verification.

## Completion evidence

| Task | Verified evidence |
| ---- | ----------------- |
| P1.1 | For the stacked layout migration, 39 focused tests and 49 Chromium story tests passed. Earlier, 150 focused tests passed across 26 files after splitting ViewState and PageState. The UI typecheck, exports, imports, catalog and package build passed. Both state components have physical package entries. |
| P2.1 | 48 Chromium story tests passed across 5 files, including frame sizing with and without scroll motion, retry, compact layouts and a long Turkish message. |
| P3.1 | Four route tests passed for localized headings, Back and Home actions and safe custom-domain recovery links. The UI guides, docs and internal links passed checks. |
