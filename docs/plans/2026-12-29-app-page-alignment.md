# DevStudio and DevPortfolio page alignment plan

**Goal** — Use the same header and footer on every platform page and keep only Next.js entries and metadata in both apps’ `src/app` trees.

**Status** — Implemented on 2026-12-29. Final verification and remaining acceptance checks are tracked below.

**Recommendation** — Start three subagents together while the lead implements the fourth assignment. Each owner moves the files in their area before changing behavior. Give each app one persistent platform layout. Only user pages may use a different frame. **Run one combined verification pass after all implementation work.**

**Scope** — `apps/devstudio` includes the public platform, signed-in Studio and the sites it serves. The second application is `apps/devportfolio`. There is no `devplatform` workspace. Use the existing UI exports and the English and Turkish catalogs. Preserve public URLs, access decisions, data access, package APIs and stored data. Keep user-owned layouts and full-screen editing tools intact. Mezatonline is a reference only.

**Related work** — The [Studio page structure plan](2026-12-26-page-structure.md) owns navigation, site sidebar (task P4.2), prefetch and overlay work. Keep its shared-root decision and private loading boundaries. This plan updates the rendering behind P3.2 and leaves its history intact. The shared platform layout supersedes page-specific header and footer choices. Keep the existing public-site recovery and preserve the behavior covered by earlier route tests when moving them.

**Starting point** — Original survey at `64dc74aa492f53ece7a3dbd5edd4ca01a74d4e4b`. The parallel assignments below use `main` at `dbe7abb3aa695b977eb8552be81511f71e8816ca`. All 230 recorded source checksums still matched there. Preserve any newer work. If the sidebar work moves a site route under `(manage)`, follow its new location without introducing another layout.

**Execution baseline** — Fetched and fast-forwarded the clean workspace to `091a8c03b`. Of 230 stored fingerprints, 229 matched. The `@mystudio/ui` package manifest had advanced to `6.2.0`. The new site management routes were integrated under `(manage)`.

## Parallel execution

### Launch prompt

> Implement `docs/plans/2026-12-29-app-page-alignment.md` in the current checkout. Start subagents A, B and C concurrently with the assignments below. Do the lead assignment while they work. Give each agent its own paths, relevant step numbers, shared rules and handoff format. Keep the existing checklist IDs. Write tests and stories alongside the changes. Only the lead runs the single final verification pass and records evidence. Do not stage, commit, publish or create worktrees.

### File ownership

`S` means `apps/devstudio/src`, `W` means `S/app/(studio-internal)/studio` and `P` means `apps/devportfolio/src`. Each owner handles both ends of a move, its mirrored route tests, colocated tests, mocks and stories. Step 0 and step 5 are split by ownership. **No one waits for another agent to finish step 0.**

| Owner | Exclusive files and responsibilities | Order within the assignment |
| --- | --- | --- |
| **A · DevPortfolio** | `apps/devportfolio/` application code and tests, including `uitests/{home,owner}.spec.ts`. Preserve the editor exception, session boundary and theme cookies. | Move this app’s tests → replace the home-only header slot with the persistent pair → finish setup, examples, login and recovery. Own P4.1 and P4.2. |
| **B · DevStudio platform** | `S/app/(platform)/`, `S/app/(studio)/` including `[username]`, `S/actions/{auth,portfolio}/`, `S/features/platform/`, PlatformFrame, platform header and footer files, PageLanguage, `S/lib/i18n/labels.ts` and `uitests/e2e/home/page-chrome.spec.ts`. | Move these tests and actions → consolidate the platform frame and legal page → cover login interception, examples, the public chat demo and user-site exceptions. Own P3.2 and the legal part of P3.1. |
| **C · Studio workspace** | `S/app/(studio-bare)/`, `W/` except the sites subtree, plus `W/sites/loading.tsx` and `W/sites/[siteId]/layout.tsx`. Own RouteFrame, studio-field, StudioLoading, StudioChatLoader, ManagedWorkspace, `S/actions/{billing,chat,jobs,portfolios,trello}/` and `uitests/e2e/home/page-layouts.spec.ts`. | Move these tests, actions and chat helper → restore the frame and nine private loaders → handle jobs, Trello and managed portfolios. Own P1.1, P1.2, the non-site branches of P2 and the managed editor part of P3.1. |
| **Lead · Sites and integration** | All other DevStudio route files and their tests, including API, root and `W/sites/` except C’s two files. Own `S/actions/pageforge/`, CollectionsPage, SitesView, DraftUnavailable, the route-file guard, shared fixtures, message catalogs, guidance, documentation and this plan. | Dispatch A–C → move remaining files and implement the guard → handle templates, unreadable drafts and site lists in P2 → integrate shared edits and documentation. Collect P0.1, P0.2 and P5.1 from all owners. Own P6.1. |

### Starting inventory by owner

These are source files to account for, including tests later merged into another suite. The final file count can change. Keep the original cases covered.

| Owner     | Route tests | Action and helper tests | Server Actions | Helpers |   Total |
| --------- | ----------: | ----------------------: | -------------: | ------: | ------: |
| A         |          10 |                       0 |              0 |       0 |      10 |
| B         |          10 |                       2 |              3 |       0 |      15 |
| C         |          13 |                       5 |              7 |       2 |      27 |
| Lead      |          26 |                      10 |             14 |       1 |      51 |
| **Total** |      **59** |                  **17** |         **24** |   **3** | **103** |

### Shared rules and handoff

1. The lead checks the starting tree and recorded checksums once. Send only changed assumptions to the affected owner. Each worker reads the design, its own steps and the source it will edit. Use the existing [action destinations](#server-action-destinations) and preserve named exports so callers can be updated independently.
2. Keep the RouteFrame interface stable. B supplies the platform header and footer through existing props. C owns frame internals and the workspace-to-site handoff. The lead supplies site content and states inside that frame. Preserve the same header and footer on every platform route in both apps.
3. Send cross-owner import changes to the caller’s owner immediately. Send the lead any new translation keys with EN/TR text, shared fixture needs and documentation links as soon as known. Continue independent work. Only the lead edits shared files, the plan, generated indexes or files outside the assignments. Limit formatting to owned paths.
4. Each worker returns one short handoff with **task IDs, old → new paths, preserved or merged test cases, changed story and fixture paths, shared requests and remaining risks**. Report authored tests as unrun. Do not run checks, builds or servers, mark tasks complete or revert another owner’s edits.
5. The lead reviews handoffs as they arrive, resolves cross-owner references and collects changed story paths. Once all edits are complete, stop writers and run [Verification](#verification) once. Record results against the existing task IDs, including both owners’ contributions for split tasks. Leave blocked work open.

## Codebase findings

Use the [file ownership](#file-ownership) path abbreviations above. `U` means `public-packages/ui/src`. Braces in paths list alternatives.

### Files read

| Source and lines | Current behavior | Work |
| --- | --- | --- |
| `S/app/layout.tsx:91–141`, `S/components/layout/AppLayout.tsx:15–78`, `S/providers/page/PageProviders.tsx:21–48` | Server request and profile decide first paint, language and schema. The client tracks URL changes, restores the theme and renders one provider tree and one document shell. Custom domains have separate defaults. | P1 |
| `S/components/layout/RouteFrame.tsx:11–34`, `W/layout.tsx:20–54`, `W/sites/[siteId]/layout.tsx:6–23` | The workspace frame yields when `siteId` exists. The site frame takes over with the site title. Ordinary workspace children sit inside a form-styling div in main. The companion portals to the body and chat uses a parallel slot. | P1 |
| `U/layout/page-shell/PageLayout.tsx:25–88`, `U/layout/page-variants/page-state.css:1–26` | The frame draws the skip link and `main#page-content`. A full page state must be a direct child of main, apart from the library’s motion wrappers. An arbitrary div prevents the automatic height rule from matching. | P1–P2 |
| `W/StudioFallback.tsx:1–7`, `S/components/states/StudioLoading.tsx:1–19` | Nine route files re-export a helper inside the route tree. It renders a padded Studio column and skeletons. The nested Trello card route separately renders a hard-coded English paragraph inside its board. | P1–P2 |
| `W/jobs/page.tsx:17–57`, `W/sites/templates/page.tsx:26–51`, `S/features/pageforge/page-builder/DraftUnavailable.tsx:8–21` | Jobs shows a bare card on a read failure. A missing starter shows an alert in a narrow column. Unreadable drafts have a dedicated warning, retry and return link. Each replaces the screen. | P2 |
| `W/trello/page.tsx:19–103`, `W/trello/boards/[boardId]/layout.tsx:20–57`, `W/portfolios/page.tsx:18–77` | The board list keeps a heading during Suspense. A successful board supplies its own h1. Board failure loses that heading. Portfolio list errors and empty results leave the creation dialog and list heading usable. | P2 |
| `S/features/platform/home/home-route.tsx:17–61`, `S/features/platform/legal/LegalPage.tsx:52–64`, `U/section/split-layout/SplitLayout.tsx:37–77` | Home supplies its own frame. Legal already delegates the heading to the split section but adds a page width and gutters by hand. The section supports a named layout. | P3 |
| `P/app/layout.tsx:31–66`, `P/providers/PageProviders.tsx:17–30`, `P/components/navigation/Navigation.tsx:27–104` | One server PageLayout receives the same cookie-derived mode and theme as the provider. The header slot shows the home navigation only on the two home routes. Its adapter wraps the basic Header in a custom container. | P4 |
| `P/features/platform/home/Home.tsx:94–197`, `P/features/platform/setup/Setup.tsx:246–276`, `P/app/examples/[slug]/page.tsx:13–45` | Home already has a level-one hero but repeats the header’s width in the hero and gallery. Setup has a valid heading plus a separate brand and sign-out row. The sample route mixes data work, controls and preview markup. | P4 |
| `P/app/login/page.tsx:15–59`, `P/app/start/page.tsx:9–21`, `P/app/[username]/edit/page.tsx:10–27` | The shared sign-in screen owns its heading. Start only redirects. The editor keeps the app skip link when a portfolio preview supplies another. There are no app-level error or not-found files. | P4 |

### Route inventory before migration

| App | Next.js files to retain initially | Route tests | Tests beside moved actions or components | Server Actions | Other helpers |
| --- | --: | --: | --: | --: | --: |
| DevStudio | 123 | 49 | 17 | 24 | 3 |
| DevPortfolio | 20 | 10 | 0 | 0 | 0 |

The 246 files include **103 files outside Next.js conventions**. Of the 76 tests, 59 exercise routes, 16 exercise Server Actions and one exercises StudioChatLoader. Counts describe the initial tree. Later steps consolidate redundant layouts and replace the old header-slot assertions.

- Mezatonline mirrors routes under `tests/app`. Its `tests/architecture/src-boundaries.test.mjs:49–56` rejects custom files in the route tree. Follow that pattern using this repository’s Vitest projects and `src/actions/<domain>` convention.
- Both apps map `@/*` to `src/*`. Their Vitest configs use `public-packages/devtools/testing/next.config.ts` with `testing/shared.ts:81–115`, which includes `**/*.test.{ts,tsx}` across each project. Both production TypeScript configs exclude tests. No runner changes are expected.
- DevStudio currently splits platform navigation between `S/features/platform/home/home-route.tsx` and `S/app/(platform)/{auth,login,portfolios}/layout.tsx`. Login and legal use LegalFooter. Examples and the public chat demo have no platform navigation. `S/lib/i18n/labels.ts:54–71` uses the presence of a home action to choose local anchors. A persistent header needs the current location and authentication state as separate inputs.

### Contracts and excerpts

- `U/layout/page-shell/PageMain.tsx:7–42` renders a div and defaults to `lg`. Use `sm` for short forms, `md` for reading, `xl` for lists, `2xl` for boards or calendars and `full` for a section-led page. Apply horizontal padding once.
- `U/layout/studio/StudioPage.tsx:8–54` owns `id="admin-content"` and wraps PageMain. Its `title` renders the h1 and enables `description` and `actions`. Omit the title when PageBanner or the actual workspace owns the heading.
- `U/layout/page-variants/PageState.tsx:135–167` provides localized presets. Custom `actions` replace built-in recovery links. Use `defaultActions={false}` when none apply. `ViewState.tsx:33–89` defaults to level 1 on page or standalone states and level 3 on local states. Pass level 2 directly under a page heading.
- `U/section/section/Section.tsx:22–34` provides `landing`, `contained` and `reading` presets. `U/layout/header/types.ts:64–89` exposes `brand`, `language`, `settings`, `actions`, `signIn`, `className` and `barClassName`. Keep session and navigation decisions in the app.

### Patterns to follow

- In the sibling Mezatonline checkout, `src/features/marketplace-layout/AppFrame.tsx:51–80` owns providers and shared chrome. `src/components/layout/PageContent.tsx:19–70` owns one content column. `src/components/states/{PageLoading,RecoveryState}.tsx` adapt shared presets to local labels and actions. Reuse those responsibilities. Keep marketplace widths, route backgrounds and auction navigation in Mezatonline.
- Studio already has `S/app/{error,not-found}.tsx` and `S/components/layout/RouteRecoveryActions.tsx`. They need RouteFrame because the root supplies only PageShell. DevPortfolio already has a frame above these boundaries and needs only the state.
- Follow `U/layout/page-variants/PageState.test.tsx:169–192` for the translated status outside the busy skeleton. The current Studio test expects the opposite. Preserve the announcement and change that assertion.

### Callers and side effects

| Route family | Target ownership and behavior |
| --- | --- |
| Studio platform | `(platform)/layout.tsx` owns one RouteFrame, PlatformHeader, PlatformFooter, library search and the login overlay. Home, direct login, legal, examples, the public chat demo and platform recovery inherit this pair. Intercepted sign-in keeps the page behind it. |
| Studio workspace | `(home)`, account, billing, calendar, fitness, jobs, reviews, sites and Trello share the loading adapter. Account already uses `sm`, calendar uses `2xl`, billing uses a banner and reviews redirects. Do not blanket-wrap screens returned by feature packages. |
| Site management and previews | The selected site replaces the workspace frame. Existing site settings, images, collections, domains, release, audience and language screens keep their content owner. Standalone previews, chat, Page Builder, Site Builder and the template gallery keep specialized layouts. |
| Public site and profile | `(studio)/[username]/layout.tsx` yields to edit and review. Published sites own their theme, artwork and optional skip link. Private and missing sites share the same standalone lock and spotlight in `[[...path]]/not-found.tsx`. Custom-domain exits stay on the platform origin. |
| DevPortfolio | One PageLayout supplies both controls on home, login, setup, examples and platform recovery. The private owner editor can opt out as a user page. The template compatibility route still redirects valid slugs to Studio. |

### Rules that apply

Follow [developing-page](../../.agents/skills/developing-page/SKILL.md), its [host workflows](../../.agents/skills/developing-page/references/host.md), [layout rules](../../DESIGN.md#layout), [route placement](../conventions.md#srcapp--routes-only), [ownership](../architecture.md#routes-and-trust-boundaries) and [DevPortfolio boundaries](../reference/mydevportfolio.md). Use the existing public subpaths of `@mystudio/ui`. Use the repository’s component and story guidance before UI edits. Mirror new route tests in each app’s `tests/app`. Keep feature tests and stories beside their source.

### Commands already run

| Inspection | Observed result |
| --- | --- |
| `git status --short`, `git rev-parse HEAD`, `ls apps` | The product apps are devstudio and devportfolio. Storybook is a separate host. |
| `pnpm --silent lookup PageFrame --package @mystudio/ui --limit 1 --max-tokens 1000` | Resolved the public page-shell export. The source and manifest confirm both supported compositions. |
| Route file inventory and source searches for `RouteFrame`, `StudioFallback`, `StudioLoading`, `PageState`, `ViewState`, headings and width utilities | Found nine shared Studio loading entries, one nested card loader, and the two distinct root strategies. No application tests or browser sessions were run for planning. |
| `git ls-files --cached --others --exclude-standard apps/devstudio/src/app apps/devportfolio/src/app` and inspection of non-entry sources | Counted 216 DevStudio and 30 DevPortfolio files. All 24 action modules have a module-level server directive. The three helpers are StudioFallback, StudioChatLoader and CollectionsPage. |

### Ruled out and unknown

Do not merge the two roots, add a third app, copy the marketplace wrapper or introduce a global loading file. A streaming fallback on a public route can change the response status. Keep local card headings, preview content and the full-screen tools’ internals intact. The enclosing platform layout still owns both navigation elements on demo routes.

**Unknown** — The source exposes the wrapper mismatch. The current height, scroll and focus behavior during slow client navigation still needs a browser with delayed fixtures. No production outage or measured visual regression is assumed.

### Checksums

<details>
<summary>Source snapshot for resuming the plan</summary>

```text
aab9ec47a6d451f1c2eb787e912b7bae2a993e88  .agents/skills/developing-page/references/host.md
0801e7bb0e7b6dc516baa3bd87202ff04a44d495  .agents/skills/developing-page/SKILL.md
1a51ea0e5175fd9b181664270bfc23300a400394  .agents/skills/developing-page/workflows/generic-page.md
273859c9d7841941eb004a4962e6bc55b3af5b7a  .agents/skills/developing-page/workflows/platform-page.md
7183ca82f0f746a08f89687edff82332d687ef1a  .agents/skills/developing-page/workflows/site-page.md
06d9f292221020d5190a589d0fedccf268a2353f  .agents/skills/developing-page/workflows/studio-page.md
deacc8606097d7c4c4e275807b70a3fa3761505f  apps/devportfolio/package.json
b31863241f5bb3f4a8d504e3830bb6064bfb7568  apps/devportfolio/src/app/[username]/edit/page.tsx
55537f261e38e388733c0c660089143eca77f06e  apps/devportfolio/src/app/@header/[...rest]/page.tsx
eac91d5439f6c9f09674e41d7672b4b12af98bf8  apps/devportfolio/src/app/@header/default.tsx
dcfbdc7dd8969c5351678323951cab91eb826ccf  apps/devportfolio/src/app/@header/page.test.tsx
271fade90b0dd0bb6111a7852c3a1f3e11011f16  apps/devportfolio/src/app/@header/page.tsx
a43700f23b2842a4d8e032607a2bcb2363f93d49  apps/devportfolio/src/app/@header/tr/page.tsx
edcab5baf7c3ca81fd431fd4ef63df62da3e0782  apps/devportfolio/src/app/api/cv-variants/[id]/pdf/route.test.ts
51b724fad3ffaceb81e533f4dc9948bff0b6e293  apps/devportfolio/src/app/api/cv/route.test.ts
bb2bfa1b3cf55bc9d906832928ccd34e3ef5972c  apps/devportfolio/src/app/auth/callback/route.test.ts
2f654466dec8eb69b3392c43d241a545670cce6f  apps/devportfolio/src/app/examples/[slug]/cv.pdf/route.test.ts
3d5b42dc4c1e95f767524c2b8d35b94a0be0006d  apps/devportfolio/src/app/examples/[slug]/page.test.tsx
a8be7373044b97bad24813a113ca054665870e0f  apps/devportfolio/src/app/examples/[slug]/page.tsx
ca4e5a1fe2b13ff6187340f3116cbff4a4d084c2  apps/devportfolio/src/app/layout.test.tsx
047501ac414e032e2cb68f5fa75dc66adfff0eef  apps/devportfolio/src/app/layout.tsx
103d93c8b01aecbc3594c08c8492b811e7333d99  apps/devportfolio/src/app/login/page.test.tsx
99ff30494fc41d30aa04b2b80f48d3d179004fa0  apps/devportfolio/src/app/login/page.tsx
d8e4f9469a10af14f826f77e9d2470f7f1b26d09  apps/devportfolio/src/app/portfolios/examples/[slug]/page.test.ts
088f83f956ee6d329374bbe6f956a1dec51e95f5  apps/devportfolio/src/app/portfolios/examples/[slug]/page.tsx
1fa307cdbd4f15e8d64232624d3a2393b02b3144  apps/devportfolio/src/app/setup/page.tsx
a31eeecf149ab04964381ff49f2b654474f42e58  apps/devportfolio/src/app/start/page.test.ts
781789b68a0b95bbb64fb9f58fd9a7148a675c3b  apps/devportfolio/src/app/start/page.tsx
6bc4f08426ecc53ad3689e161f7efc1dae1f7ff7  apps/devportfolio/src/components/navigation/Navigation.test.tsx
553dfd0336f3338ff59eb2ed89f9219a658f7101  apps/devportfolio/src/components/navigation/Navigation.tsx
7bfa0ec0ff048f2426f2b430b634b8b69e66c151  apps/devportfolio/src/features/platform/home/Home.test.tsx
e3cfd1db7999c9552e713e0acf3a3bd8cb154452  apps/devportfolio/src/features/platform/home/Home.tsx
aec25daa1148862b1e9c6b3fbb4f392edf5c3704  apps/devportfolio/src/features/platform/setup/Setup.tsx
d44d279e78fdbaf3255d1d45af849e3ba2a7902d  apps/devportfolio/src/providers/PageProviders.tsx
75fc056e8a399e557217ef4bff8e243702ad0e14  apps/devportfolio/tsconfig.build.json
bcd0f21000b47d28e470ebcee877b29fa535afcd  apps/devportfolio/tsconfig.json
ed484159fec89ff6388151b2d8e86073844e624f  apps/devportfolio/uitests/home.spec.ts
e7c3664f912d301dfa42a12fbfe4031117cdde6d  apps/devportfolio/uitests/owner.spec.ts
51e8c1770ed1202b8990e586f7f66cd7fd2f184b  apps/devportfolio/vitest.config.mts
e51b617d7315b29cfda7db96f71ff10ab08ea919  apps/devstudio/package.json
4b2f2d44751d2529c9ef588df449dabfc2e0c1e9  apps/devstudio/src/app/(platform)/@auth/(.)login/page.tsx
03d5cadb46eb959f232ab5316a6df3d0464bb406  apps/devstudio/src/app/(platform)/@auth/default.tsx
03d5cadb46eb959f232ab5316a6df3d0464bb406  apps/devstudio/src/app/(platform)/@auth/page.tsx
bd9b45b5dd0c9bf4a536207318ae8ddda12dbe76  apps/devstudio/src/app/(platform)/auth/callback/route.test.ts
76b26c9e6caadd7f764e502c068317495112ac4d  apps/devstudio/src/app/(platform)/auth/callback/route.ts
10fc2ec28e91a6f763f56680464d24eb3577d3a9  apps/devstudio/src/app/(platform)/auth/layout.tsx
37a108ada803a4250735c2442fabe9a8dcc4928d  apps/devstudio/src/app/(platform)/auth/privacy/page.tsx
5950f0545c3a856f67e76582e8ed5e98385a3fd8  apps/devstudio/src/app/(platform)/auth/terms/page.tsx
308f851b81dc38e79f192250d233da6756ab3da7  apps/devstudio/src/app/(platform)/layout.test.tsx
2a0074b320111ba5b9fcbdde9da4a6298705c3b0  apps/devstudio/src/app/(platform)/layout.tsx
65cda6b3169fd7d879378a4e8322dc6fc923cdcc  apps/devstudio/src/app/(platform)/login/actions.test.ts
2c8b4b25b3afd65a5822bae9c5042b692c5c985c  apps/devstudio/src/app/(platform)/login/actions.ts
a2fb5cf1e55788cb42d02aa5bde57caa406b74fa  apps/devstudio/src/app/(platform)/login/layout.tsx
d45d3118b691982f13522901f99a07ea59961eec  apps/devstudio/src/app/(platform)/login/page.tsx
def85319a7760fd31c8456e0787994df1c1d5a5d  apps/devstudio/src/app/(platform)/page.test.tsx
2090fdcfc0b813dedd4599a9b38ce9fe9aa0fc52  apps/devstudio/src/app/(platform)/page.tsx
62b9fa5a46930d705794e8af60ffe2a7e7f8a3f6  apps/devstudio/src/app/(platform)/portfolios/[id]/cv.pdf/route.test.ts
c9dff936decb2db168e89deaa37b5b213621c6fd  apps/devstudio/src/app/(platform)/portfolios/[id]/cv.pdf/route.ts
af3cf5fe30c5ccffc0b2745578ae7deb506d2f81  apps/devstudio/src/app/(platform)/portfolios/[id]/page.tsx
25ca6472d224d148c76f1dc078cbb607605f96bd  apps/devstudio/src/app/(platform)/portfolios/examples/[slug]/cv.pdf/route.ts
f156525d06844420467452ea85aa11567ff0f1db  apps/devstudio/src/app/(platform)/portfolios/examples/[slug]/page.tsx
5cdcf192675e3ca911c50a9fa64937bc587f8b09  apps/devstudio/src/app/(platform)/portfolios/layout.tsx
c563f4c41fd1cd759a8df13979b3818f75d563af  apps/devstudio/src/app/(platform)/tr/page.test.tsx
e8e9a306dd54a24dec8e7e04ab12709c9ef9d260  apps/devstudio/src/app/(platform)/tr/page.tsx
8fc6e792872116c20d19bfa98d77d4a6ee4c776f  apps/devstudio/src/app/(studio-bare)/studio/chat/actions.ts
da75563b171a046d383e5e7e19f802ea42915730  apps/devstudio/src/app/(studio-bare)/studio/chat/StudioChatLoader.test.tsx
2f18b1fcecf5dec7247245b84ebc0c0fdf804f50  apps/devstudio/src/app/(studio-bare)/studio/chat/StudioChatLoader.tsx
1fbb0afdda9f8d008cbece5a3cc4cb54060e254e  apps/devstudio/src/app/(studio-bare)/studio/sites/[siteId]/pages/[pageId]/preview/page.test.tsx
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/(home)/loading.tsx
d243ad67b53379a3e04611edb53fadc7c87ee647  apps/devstudio/src/app/(studio-internal)/studio/(home)/page.test.tsx
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/account/loading.tsx
53bc6f09c7624bd4296ad640b4d43a8696a6eb0a  apps/devstudio/src/app/(studio-internal)/studio/billing/account-actions.ts
04304be31a3465cb79bc5e79cf42d7259037f575  apps/devstudio/src/app/(studio-internal)/studio/billing/actions.ts
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/billing/loading.tsx
c7f6799654bdfe432e5983b9fface2be745c0a1b  apps/devstudio/src/app/(studio-internal)/studio/calendar/google/callback/route.test.ts
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/calendar/loading.tsx
88d375757e4f3f501492b7e1b785be8dc57c59b4  apps/devstudio/src/app/(studio-internal)/studio/fitness/data/route.test.ts
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/fitness/loading.tsx
09fd1754371937c1f3173af7d099dfec0d2ed90f  apps/devstudio/src/app/(studio-internal)/studio/fitness/notifications/dispatch/route.test.ts
c6e4a9b46395dcccf9198adb91e5357ababd8db9  apps/devstudio/src/app/(studio-internal)/studio/fitness/notifications/route.test.ts
7d4818939397b083021fbdaf90874440398a9f29  apps/devstudio/src/app/(studio-internal)/studio/fitness/notifications/test/route.test.ts
9d996600d67eedb44a5de11b3c644b347e48d2dc  apps/devstudio/src/app/(studio-internal)/studio/fitness/notifications/worker.js/route.test.ts
c60f93c80028f8579d2b98648be8681cf92be8fe  apps/devstudio/src/app/(studio-internal)/studio/jobs/actions.test.ts
cf7cbdf8c626904e6ed9098a2aaea0ec307f0e4c  apps/devstudio/src/app/(studio-internal)/studio/jobs/actions.ts
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/jobs/loading.tsx
8cc1178d25bd72af3be3c1ec9e0a574b77ab344b  apps/devstudio/src/app/(studio-internal)/studio/jobs/page.test.tsx
118b36ab8194055529590d21c32049b3fd53fd15  apps/devstudio/src/app/(studio-internal)/studio/jobs/page.tsx
6cf425e38dd887c8731789bda54b35dcf0352c20  apps/devstudio/src/app/(studio-internal)/studio/layout.test.tsx
f05498b1c71dfadc95ba71fac41a4c7ac677cc38  apps/devstudio/src/app/(studio-internal)/studio/layout.tsx
fb225ef9c555c767d5399cc9d689ecae29a53436  apps/devstudio/src/app/(studio-internal)/studio/portfolios/[id]/cv.pdf/route.test.ts
d400f886e29d4c9e6dfaa04136e978f0cc178a67  apps/devstudio/src/app/(studio-internal)/studio/portfolios/[id]/page.tsx
a222934dd4524df91d0bd14d5b519da75297e764  apps/devstudio/src/app/(studio-internal)/studio/portfolios/actions.test.ts
e32fc6bc024640daec9c0462604436958af27a1d  apps/devstudio/src/app/(studio-internal)/studio/portfolios/actions.ts
b8d10359702e03766acc0c1b46529f4d3058b94e  apps/devstudio/src/app/(studio-internal)/studio/portfolios/page.tsx
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/reviews/loading.tsx
25268495bc47a38967275801746e52afef5a916c  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/assistant/page.test.tsx
2e80cee631d71b0d7f42d2f056262f5f93310c89  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/collections/actions.ts
0bc6983ca603e088702cfaeac18f08af8f4eecfb  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/collections/CollectionsPage.tsx
7fb3b0d0ede5314b0b261c60e32ad76932e922c3  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/collections/page.test.tsx
ea3c2870fa8bf6dfc02397d41d8435d8e0903f5a  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/domains/actions.ts
78c1084b4cdbec629c9387e74cffdf0944e01482  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/domains/page.test.tsx
7a62b0cd9639d48142016b20cee40256797935c2  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/languages/translation-action.test.ts
6ee325b2e7bf3bcc3db1fa32d1d388138c99eb52  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/languages/translation-action.ts
f014a5dc179e42ccd0e3ba0e5064b5480135e85a  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/layout.tsx
0384f8059a09078e49ef9d686b7b36b399732d82  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/look-action.test.ts
3a4962fa2131428a8269934981a4f3151a63977d  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/look-action.ts
803addc93230de5fccc714954fdef1c1aca09ee5  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/management.test.tsx
5df0c5e45f6759e1edae9acb784b87f59e38ea7b  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/actions.test.ts
abad666f4f988aa0c50b859c2df4658921002f66  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/actions.ts
1dff05b54bafcd541515e4843310afc6bb47bf7d  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/audience/actions.test.ts
c9f6b912468bffd0477da79fa4f5a1a2d123dffb  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/audience/actions.ts
0ae28ce42724c060124e6c81d604a0d4cc12f5ce  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/audience/page.test.tsx
bb90f7947fdf71c4bdf1e6fe4ee162b742314c06  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/page.tsx
b9962b338ee03f50f2a9df788ef5922d70644020  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/preset-actions.test.ts
ae8a9271e57ada1aafccc301b9203f31fe6ed15a  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/preset-actions.ts
b3348e64f2a42f550758c561507691be4622dc01  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/section-actions.test.ts
09f80c5586676fbcf135fc82f56baa778a62cfec  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/section-actions.ts
648313d9c5ccc1c6a46baa9ee96a73d2e39b5e2a  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/release/actions.ts
c3fe92a1d858291b710863174290ff1acc428991  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/theme-action.test.ts
6a4ca2f6e65b32af784d866a2d48821ad33e1e96  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/theme-action.ts
5073107b3566b39fe5484c8977ac821053bf65d2  apps/devstudio/src/app/(studio-internal)/studio/sites/actions.test.ts
80a8fcc09550c896fc6e3bbe552a390fa1206b09  apps/devstudio/src/app/(studio-internal)/studio/sites/actions.ts
d0928761a478e8acf5cb97fc766872b1771eb605  apps/devstudio/src/app/(studio-internal)/studio/sites/assistant/actions.ts
2b526d4cbfd6388b1f9d8bfd48e0e59d77a01b64  apps/devstudio/src/app/(studio-internal)/studio/sites/import/actions.test.ts
fe28429c984977d55375f06759bc282c1ba2ef0c  apps/devstudio/src/app/(studio-internal)/studio/sites/import/actions.ts
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/sites/loading.tsx
c4d3febd916cdf7b0fb2128a5670208a5d4ea963  apps/devstudio/src/app/(studio-internal)/studio/sites/new/recipe-action.test.ts
9466e3b55465472544c4ea70f612777d98c65937  apps/devstudio/src/app/(studio-internal)/studio/sites/new/recipe-action.ts
56a61efe5538d65e52dd53522647904bfd18abe7  apps/devstudio/src/app/(studio-internal)/studio/sites/templates/page.test.tsx
7b5836c67845b9e3b0b723fee2c5e077c24d0af9  apps/devstudio/src/app/(studio-internal)/studio/sites/templates/page.tsx
9a161ebe12f52254414597cd12288af939823853  apps/devstudio/src/app/(studio-internal)/studio/StudioFallback.tsx
23081f7d0db01253e099728ab2b75c56c523eec6  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/actions.test.ts
511384e9bf04a98e1348e534d053c86f8f79a454  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/actions.ts
cdc6fb4f8630edd1c1e73112719c56f8aa3acbc2  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/cards/[cardId]/loading.tsx
795371ef55c2a50c8d6b28c8d9bb6004bab67cad  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/cards/[cardId]/page.test.tsx
408d2424644f708ee23f9cd6bf4938b41946c70a  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/cards/[cardId]/page.tsx
395e042c77b6183d8c5084ff509faf047e8f4341  apps/devstudio/src/app/(studio-internal)/studio/trello/boards/[boardId]/layout.tsx
0ead1be40e5a0fa0f8ced39ad8ca4806242e1384  apps/devstudio/src/app/(studio-internal)/studio/trello/loading.tsx
b47c8d122bdf2dcede18c8c2968fcb5a30c7fb56  apps/devstudio/src/app/(studio-internal)/studio/trello/new/actions.test.ts
2ba627fa2f57675dc2bcfa2e5c4ffd576dfbdc29  apps/devstudio/src/app/(studio-internal)/studio/trello/new/actions.ts
77b9e0fb75c3484f8d042d32cec63bc13a1abca7  apps/devstudio/src/app/(studio-internal)/studio/trello/new/page.tsx
dc84927109a1a8d8df9f685a8042d62a9fe4ce6f  apps/devstudio/src/app/(studio-internal)/studio/trello/page.test.tsx
83451a6d0c4891170c51cd46f49a3507d0e11a50  apps/devstudio/src/app/(studio-internal)/studio/trello/page.tsx
aa2a1376d49e694c3e7be2949bcd95c33d9dff1f  apps/devstudio/src/app/(studio)/[username]/[[...path]]/not-found.test.tsx
6d751b56751f19dbaca186e5784e4f85e649569d  apps/devstudio/src/app/(studio)/[username]/[[...path]]/not-found.tsx
271df235c587832dfb631c6b20f3632036bc9247  apps/devstudio/src/app/(studio)/[username]/access/actions.test.ts
47b9cabb821584a41838745773c4a4c6b2d529d9  apps/devstudio/src/app/(studio)/[username]/access/actions.ts
a18fa2bc2dac854a21c3f180930aae179bf5687f  apps/devstudio/src/app/(studio)/[username]/chat/page.test.tsx
d2c9fea430f4994be0b3e0ec50eafbc0c57723d8  apps/devstudio/src/app/(studio)/[username]/cv.pdf/route.test.ts
825e9266617e4184e1d059e1c221ef5add7ffb62  apps/devstudio/src/app/(studio)/[username]/edit/actions.ts
8191e017a8f043362acded82d3958a477d11abd3  apps/devstudio/src/app/(studio)/[username]/edit/page.test.tsx
ee748ef178fa7de989768cb47ce6a840a6760079  apps/devstudio/src/app/(studio)/[username]/layout.tsx
b39d2e4cea26d8c08eb9f01a1410582bda29f410  apps/devstudio/src/app/(studio)/[username]/review/page.test.tsx
05497f42caa7229c55b194f02df4d8d9407e22d9  apps/devstudio/src/app/api/auth/local-test/route.test.ts
f526b44f8ae64deba2ccfc878fcbfc9b426d94be  apps/devstudio/src/app/api/auth/session/route.test.ts
ade272407888f80734aefdcc007f1f72ac1966cb  apps/devstudio/src/app/api/billing/pricing/route.test.ts
ad9562f7f6611c9d7229130ea09ac39b3f2c8e8c  apps/devstudio/src/app/api/billing/webhook/route.test.ts
24f2c116b46d5316451dda330ccdd4155016178b  apps/devstudio/src/app/api/chat/stream/route.test.ts
a86d77080672fad648652a9e87e0db0cb66766d0  apps/devstudio/src/app/api/cron/jobs/route.test.ts
478544dd9cb900ddda3605d0b8646694d1f144cc  apps/devstudio/src/app/api/cron/publications/route.test.ts
8eca7e774463c1b06845206497d79f4da3e5753c  apps/devstudio/src/app/api/cv/route.test.ts
06ac1779757038a8a93b6b944b65f226ff01ab2a  apps/devstudio/src/app/api/jobs/linkedin/route.test.ts
a103aa8f4e3a69f42e1423714b26dd66b2e6ce77  apps/devstudio/src/app/api/jobs/route.test.ts
07fdfa536eed9d498fb2ef10e89314972a815411  apps/devstudio/src/app/api/pageforge/media/[handle]/[assetId]/route.test.ts
e2161a8bf5a44ed4d638e63c9d5f20e307e79bea  apps/devstudio/src/app/api/studio/sites/[siteId]/assets/[assetId]/route.test.ts
ae144994e77cf9f871f726db7966bba882746b5e  apps/devstudio/src/app/api/studio/sites/[siteId]/assets/route.test.ts
87b5abac589049ba2f29dc16e3ee5489e047da8c  apps/devstudio/src/app/api/studio/sites/[siteId]/export/route.test.ts
f9f15b3813ef225059be40042e784649c1a2ce32  apps/devstudio/src/app/api/studio/sites/assistant/route.test.ts
7dd41949aca26acae99bcc59ff000a4b701c9945  apps/devstudio/src/app/cv.pdf/route.test.ts
b2f4e0dd53663776a564dc09ec7a126615f06c54  apps/devstudio/src/app/error.test.tsx
3cda2345464b22f40d67b598085c5eb80fe9d60a  apps/devstudio/src/app/error.tsx
ce66acb2bb1602971275c37e08b904ec9ed217a5  apps/devstudio/src/app/layout.tsx
c67a49291a337834b85a4ecda863fcf141dbff88  apps/devstudio/src/app/llms.txt/route.test.ts
24ce8209fc9622419161a5cdb0c3519ff991a052  apps/devstudio/src/app/not-found.test.tsx
43f5b3423750130282562c656c4cce751818a2cc  apps/devstudio/src/app/not-found.tsx
60ffce10502e81bd79b1cd735e0d407e83cb358f  apps/devstudio/src/app/sitemap.test.ts
830781a115a59549eb9fafe74e96bb8f619c0cec  apps/devstudio/src/components/footer/HomeFooter.tsx
63dad67701c4a775a85782a7dbf5a03c7c95f24d  apps/devstudio/src/components/footer/LegalFooter.tsx
a6ea552862b471ddc8b1e3524596ce2f9e278538  apps/devstudio/src/components/header/PlatformHeader.test.tsx
2cbfccbdec681830e5cc4e617071d87234748260  apps/devstudio/src/components/header/PlatformHeader.tsx
06c5460dc01b0cc9911193dabec8522d38732d6c  apps/devstudio/src/components/layout/AppLayout.tsx
a2ff874285af8ed1a4a4e10de8ba09e1fa6d4b56  apps/devstudio/src/components/layout/RouteFrame.tsx
c60e06bdda6947026f2fa5600974452d5f818b83  apps/devstudio/src/components/layout/RouteOverlay.tsx
e7c22ed206ac73bc8cf6c1a33864196be4f06cd8  apps/devstudio/src/components/layout/RouteRecoveryActions.tsx
561a59e9a62354f89f7e6734cd8f352917ff50a6  apps/devstudio/src/components/page-language/PageLanguage.tsx
5dc897d992be42728bf048e24eae8835443c91f9  apps/devstudio/src/components/states/StudioLoading.stories.tsx
e43264a1af5dec8f362da9ddf8e97bfc873ff70b  apps/devstudio/src/components/states/StudioLoading.test.tsx
e302add4efc9bc70135fd4e4e3fcec1364a12d33  apps/devstudio/src/components/states/StudioLoading.tsx
055ce82b263cfa60faa7cbaa5e821d5b8fc8ba55  apps/devstudio/src/components/styles/studio-field.ts
7d305fdb9d5a96a168bf7d2ae37e8c10df58126e  apps/devstudio/src/features/assistant/StudioRouteCompanion.tsx
8fb932b86ca62d08755698d93246398512430c75  apps/devstudio/src/features/pageforge/page-builder/DraftUnavailable.tsx
606063178c3d7a3219bfe83f498cdfc5d62d0b2b  apps/devstudio/src/features/pageforge/portfolios/managed-portfolios/ManagedWorkspace.tsx
f2cd6e1d2a52f21847002ea14723b63933f76b91  apps/devstudio/src/features/pageforge/site-builder/SitesView.tsx
363e0791b37d2f75774087ab7a1e02e52b934ee9  apps/devstudio/src/features/platform/home/home-route.tsx
74ecbb4e6ddcab4c15da47491b603c682bf106bd  apps/devstudio/src/features/platform/legal/LegalPage.tsx
db9b67955e6c2dcf6cc4aea9567e1a2c84ceb921  apps/devstudio/src/lib/i18n/get-interface-locale.ts
f358bf9f6de4f98475f7b271f661c8c61b390aba  apps/devstudio/src/lib/i18n/labels.ts
41e99cdfdfd3447cdf0c0508dcb6a03c56194648  apps/devstudio/src/lib/platform/home/get-home-links.ts
52f4960c0f44a22f5773b6cf53803e1f70c5e0d2  apps/devstudio/src/providers/page/PageProviders.tsx
ca7dab8b5f272ab3ce1568094131fbbab25301c1  apps/devstudio/src/styles/globals.css
91ceeaff35a9ecc191800ee4cf052a7a3301e18c  apps/devstudio/tests/one-main.test.ts
75fc056e8a399e557217ef4bff8e243702ad0e14  apps/devstudio/tsconfig.build.json
72afd9b3b7ea920d92b291519f269d3c8eafb8f1  apps/devstudio/tsconfig.json
f27f6c388cebbcb23bcec12d0c80f92fd341dce6  apps/devstudio/uitests/e2e/home/page-chrome.spec.ts
fd1fd38999c96eb5b592aa33a95587ee40843bbb  apps/devstudio/uitests/e2e/home/page-layouts.spec.ts
f8e5b0836a3c6aeafde064e087775cfdb61bc2ca  apps/devstudio/vitest.config.mts
d072c1089609d2f734ba314c32ff8b8a2859dfa5  docs/testing.md
e9aea9e3c16a98812e4cb24f03f8d8d9d18f88ae  package.json
efe8126a96cc1ed3029318acabba5ba59ac35824  packages/config/src/i18n/messages/en/studio.ts
c65ef5ee3f3191afc4ec498f31b9d528f225b23f  packages/config/src/i18n/messages/tr/studio.ts
ce4783f1ef555193d401123d198d25d3fccbb052  packages/config/src/i18n/messages/tr/ui.ts
07b03ff9c183cdee34e6c426d94d19b07fa027c4  packages/trello/src/components/pages/TrelloBoardWorkspace.tsx
7b4c6337204e0a93cd1cd9d296d18b0047cabd61  public-packages/devtools/testing/next.config.ts
8078c0d52c853e39615f5b9af13e770af2eaa30d  public-packages/devtools/testing/shared.ts
4bf668b92cbb8218a5c8af4e11a00cffe6bb657d  public-packages/ui/package.json
4df04ad29be5737ccc226310df63cbd30a3867ba  public-packages/ui/src/layout/footer/PageFooter.tsx
471f05a7f4d9272b47c292960a46d2230ade9260  public-packages/ui/src/layout/header/PageHeader.tsx
3bb3af913435dc31fe304abd022235996ffdca09  public-packages/ui/src/layout/header/types.ts
1958f1c3de80e1b4b23a2c7d7444c453356d8fb0  public-packages/ui/src/layout/page-shell/PageLayout.tsx
8f356423d4696e5d8f044b2f41365a97aed46384  public-packages/ui/src/layout/page-shell/PageMain.tsx
9bb2f538c7b79c7305bd13e738a3f7aa62186de1  public-packages/ui/src/layout/page-variants/page-state.css
34592ea466e12657cb381df7db49b4cb5e673cf4  public-packages/ui/src/layout/page-variants/PageState.test.tsx
ec6106bbb00dd26e6b7d58858168b0e459652826  public-packages/ui/src/layout/page-variants/PageState.tsx
a2bea79514a288a6512c0399d043025e7d28f6bc  public-packages/ui/src/layout/page-variants/ViewState.tsx
754a6e952e6f41a1a6174e1f515676bc20a6ecc1  public-packages/ui/src/layout/studio/StudioPage.tsx
abdd4c73075703ee0271a4714e1ff3d3085a2eb3  public-packages/ui/src/section/section/Section.tsx
213367f57b3ce8116b5eff98ab656757ddb9c5aa  public-packages/ui/src/section/split-layout/SplitLayout.tsx
6d74e898d0fdad0cfb07b42fa58c3d94396afb42  public-packages/ui/src/socials/jobs/JobsDashboard.tsx
3723c07d7ddc3c29a7db22833fcaff0342a6506a  public-packages/ui/src/typography/section-heading/types.ts
1f0bc8dcc2812e7af80ae2982144d9f2d5a3fb38  turbo.json
```

</details>

## Design

**Platform rule** — Every platform route inherits the same header and footer from its app layout. Use the same PageHeader and PageFooter compositions throughout, with app-specific branding, destinations, translated labels and verified account controls. A sign-in, a language switch or an active link may update controls in place. A route must never pick a different pair, hide one or create a second pair. New platform routes inherit this automatically.

**Only user pages can differ.** Published profiles, customer sites, owner workspaces and their private tools may use the owner’s design or a dedicated workspace frame. A signed-in visitor viewing a platform route still sees the platform layout. Fictional examples and the public chat demo are platform pages. Keep the sample’s own design scoped to the preview inside main. Redirects, route handlers, downloads and metadata do not render pages.

| Reader and first decision | Page composition | Recovery |
| --- | --- | --- |
| A visitor decides whether to sign in, browse a sample or read a policy. | One persistent platform header and footer for all routes. The first hero or section owns the h1. | Keep an intercepted login over the original page. A failed route gets one localized state. |
| A Studio owner chooses a site or resumes a task. | One active RouteFrame, then StudioPage or a specialized workspace. The current action stays beside the heading. | Replace the whole screen only when no work remains possible. Retain the heading, filters, selection and actions on local failures. |
| A portfolio owner chooses a layout or saves a draft. | One root PageLayout. Home uses full-width sections. Setup uses one PageMain with a level-one heading. | Preserve the selected layout and entered values. Keep sign-out and draft recovery available. |

**Request flow and ownership** — Keep server guards, identity, locale resolution, params, metadata, service calls and Server Actions in their existing owners. Pass permitted data, translated labels, destinations and bound actions to screens. Keep the existing provider stores, theme cookies, boot script and structured data. Leave platform backgrounds and foreground effects at their current owner. Do not layer fixed artwork over a hero or the published owner’s theme.

**Storage and validation** — No new state store, package, migration or persisted field. Preserve redirects, noindex rules, draft revisions, custom-domain handling and the existing publication boundary. Validate access independently in each route and slot. Missing owners and invalid IDs must retain their current 404 or login behavior. Never pass session identity or arbitrary return URLs between apps.

## Steps

Use the [parallel assignments](#file-ownership) to select your steps. The numbers group related changes and do not impose a sequence across agents. Write regression cases alongside the changes below. Defer all test runs, builds, browser review and completion evidence to the single final pass.

### 0. Keep only Next.js entries and metadata in both route trees

1. Add `apps/devstudio/tests/app-router-files.test.ts` alongside the existing cross-app one-main guard. Scan both `apps/{devstudio,devportfolio}/src/app` trees, including untracked source files. Match complete filenames against the installed Next.js conventions. Allow actual entries such as page, layout, template, loading, error, global-error, not-found, default and route, plus supported metadata and special files. Keep `[username]/share.png/route.tsx`, sitemap, robots, icons and image metadata. Report each unexpected path, including tests, snapshots, fixtures, mocks, styles, stories, actions, barrels and helpers. Include passing and failing filename examples so `page.test.tsx` cannot pass as a page.
2. Move the 49 DevStudio and 10 DevPortfolio route tests to `apps/<app>/tests/app/<same-relative-path>`. Preserve route groups, slots, intercepting segments, catch-alls, parameter names and filenames, including `management.test.tsx` and `sitemap.test.ts`. For example, `P/app/api/cv/route.test.ts` becomes `apps/devportfolio/tests/app/api/cv/route.test.ts`. Keep any route-only fixtures, snapshots and helpers under the mirrored test tree. Leave Playwright in `uitests`.
3. Move the 24 Server Action modules using the map below, with the 16 action tests beside their new source and matching its basename. Preserve `"use server"`, named exports, bound IDs, validation, owner checks, origin and revision guards, revalidation and redirects. Keep action units separate from HTTP handlers. Do not leave forwarding files in `src/app`.
4. Move `S/app/(studio-bare)/studio/chat/StudioChatLoader.tsx` and its test to `S/features/assistant/`. Update the bare chat page and `W/@chat/(.)chat/page.tsx`. Preserve the validated return path and panel mode. Move `W/sites/[siteId]/collections/CollectionsPage.tsx` to `S/features/pageforge/site-builder/CollectionsPage.tsx` beside CollectionsView. Preserve all three collection route entries, server guards and selected collection and entry semantics. Resolve the third helper, StudioFallback, in step 1.
5. Rewrite test imports, dynamic imports and `vi.mock` targets using `@/app/...` for route subjects and the new action or feature path for extracted code. Rebase relative fixture reads, module mocks and snapshots. Keep jsdom pragmas. Update active documentation, test commands, scripts and CI path filters that refer to moved files. Specific references include `docs/testing.md:80`, `docs/testing/manual-testing.md` and the billing, AI and editor guides under `docs/dev-studio`. Preserve historical evidence.

#### Server Action destinations

All destinations are relative to `S/actions`. Each source is relative to the indicated app folder. Reuse an existing module only if the actions have the same owner. Keep the existing visitor chat actions separate from private Studio chat.

| Current module or group | Destination |
| --- | --- |
| `S/app/(platform)/login/actions.ts` | `auth/login.ts` for direct and intercepted sign-in |
| `S/app/(studio)/[username]/{access,edit}/actions.ts` | `portfolio/access.ts` and `portfolio/edit.ts` |
| `S/app/(studio-bare)/studio/chat/actions.ts` | `chat/studio.ts` alongside the existing `chat/actions.ts` |
| `W/billing/{actions,account-actions}.ts`, `W/jobs/actions.ts`, `W/portfolios/actions.ts` | `billing/{actions,account-actions}.ts`, `jobs/actions.ts`, `portfolios/managed.ts` |
| `W/sites/actions.ts`, `W/sites/{assistant,import}/actions.ts`, `W/sites/new/recipe-action.ts` | `pageforge/{sites,assistant,import,recipe}.ts` respectively |
| `W/sites/[siteId]/{collections,domains,release}/actions.ts` | `pageforge/{collections,domains,release}.ts` |
| `W/sites/[siteId]/{look-action,theme-action}.ts` and `languages/translation-action.ts` | `pageforge/{look,theme,translation}.ts` |
| `W/sites/[siteId]/pages/[pageId]/{actions,preset-actions,section-actions}.ts` and `audience/actions.ts` | `pageforge/{page,presets,sections,audience}.ts` |
| `W/trello/boards/[boardId]/actions.ts` and `W/trello/new/actions.ts` | `trello/board.ts` and `trello/create-board.ts` |

**Outcome** — Every route test has a destination. Once step 1 removes the last fallback helper, both apps follow the same route placement rule. Pages and handlers keep their public routes and delegate screen rendering and business logic to the owning modules.

### 1. Restore the Studio frame’s content boundary

1. Extend the relocated `apps/devstudio/tests/app/(studio-internal)/studio/layout.test.tsx` coverage for ordinary workspace, selected site, edit and review. Cover a page state inside the real frame as well as a normal screen. The current mocked frame counts landmarks but misses the extra element between main and the fallback. Preserve the existing `@chat` and `@auth` overlay tests.
2. In `W/layout.tsx:33–52` move the Studio style scope, tint marker and masthead variable outside RouteFrame, keeping the chat slot separate. Preserve the scope of `S/components/styles/studio-field.ts` so form rules do not spread into unrelated controls. Leave the existing companion portal and visibility guards intact. Keep `data-keep-skip-link` **inside main** on workspaces that embed a preview. The skip selector inspects descendants of main.
3. Preserve the handoff in `S/components/layout/RouteFrame.tsx:16–32` and `W/sites/[siteId]/layout.tsx`. A pending site must have one frame even while its layout resolves. If the parent loader replaces the site frame, put that fallback beneath the active site layout and limit the list fallback to its own branch. Keep public routes free of new streaming boundaries. Avoid new shared frame props or CSS exceptions for Studio.
4. In `S/components/states/StudioLoading.tsx` use `PageState variant="loading"` with the localized Studio title. Remove the unused width and the padded skeleton column. Move the locale lookup here and point the nine `loading.tsx` files at this component using a default re-export. Remove `W/StudioFallback.tsx` once unused. Update the adjacent story and test for one status outside the busy skeleton, no recovery buttons and no `admin-content` while pending.

**Outcome** — One visible frame sizes the fallback between its header and footer. The normal screen retains its field styles, sticky offsets, preview skip link and companion.

### 2. Distinguish route failures from local states in Studio

1. Cover these branches in the existing jobs, templates, Trello directory and card tests and `S/features/pageforge/site-builder/SitesView.test.tsx`. Add `DraftUnavailable.test.tsx` beside its screen and missing board and managed-list route tests under `apps/devstudio/tests/app/(studio-internal)/studio`. Assert visible roles, headings and destinations instead of the old card or toast prop shape.
2. Apply the following changes. Preserve loaders, access checks, server-side pagination, mutations and existing success components. Move multi-element presentation out of route files into the owning feature as needed. Keep translations for changed labels together in `packages/config/src/i18n/messages/{en,tr}/studio.ts`.

| Path | Proposed behavior |
| --- | --- |
| `W/jobs/page.tsx:45–56` | Keep the access redirect. Use a page-level `load-error` for the failed initial read with a safe retry that retains the supported tab. Leave JobsDashboard’s successful heading in place. |
| `W/sites/templates/page.tsx:39–50` | Replace only the unknown-starter branch with `PageState variant="unavailable"` and the existing localized browse action. No substitute starter, form or generic extra actions. |
| `S/features/pageforge/page-builder/DraftUnavailable.tsx:8–21` | Use a full state for the unreadable draft. Preserve the format warning, saved-draft assurance, exact retry URL and All sites link. Do not open or save a substitute draft. |
| `W/trello/{page,new/page}.tsx` | Retain the directory heading and create action where authorized. Use panel loading and load-error for the list, a local ViewState for disconnected configuration and the existing directory empty state for zero open boards. Keep the creation form’s banner on connection failure. |
| `W/trello/boards/[boardId]/layout.tsx:23–57` | On a board read failure return a page-level load-error before StudioPage with retry and All boards. Success retains the 2xl column and the board’s own h1. |
| `W/trello/boards/[boardId]/cards/[cardId]/{loading,page}.tsx` | Keep the parent board mounted. Use inline loading and local recovery with same-card retry. Keep unauthorized or mismatched cards on the existing not-found path. Preserve dialog close, Back and focus return. |
| `W/portfolios/page.tsx:35–76`, `S/features/pageforge/site-builder/SitesView.tsx:80–129` | Use a local panel for list failure and `ViewState layout="stack" type="ghost"` below the list heading for a first empty collection. Preserve create controls, previous-page navigation and user input. Reserve `no-results` for actual filtered misses. |

**Outcome** — An unavailable route has one heading and relevant exits. A failed panel leaves the user’s other controls usable. Local status messages never compete with a second h1.

### 3. Give every DevStudio platform page one header and footer

1. Make `S/app/(platform)/layout.tsx` the sole owner of the platform RouteFrame. Move its client search provider and login overlay into a thin `S/components/layout/PlatformFrame.tsx` if needed. Keep `LibrarySearchContext` around both the header and content, with `@auth` outside main. The server layout supplies the cached session action, account menu, language action and available creation links. Retain the single root PageShell.
2. Use `S/components/header/PlatformHeader.tsx` and generalize `S/components/footer/HomeFooter.tsx` into `PlatformFooter.tsx` with its story. Preserve navigation groups, account state, appearance controls, legal links and language switching across routes. Remove the separate LegalFooter and login-only header variant. Prevent a second login dialog from opening on the direct login screen. Retire obsolete imports, stories and mocks together.
3. In `S/lib/i18n/labels.ts` and the navigation adapters, separate the current page from the signed-in action. On home, anchors scroll and search filters the library. Elsewhere, links reach the localized homepage section and search carries the query there. Keep the correct locale on direct entry, soft navigation, language changes and Back. Do not lose login or setup context when language changes.
4. Remove the inner frames from `S/features/platform/home/home-route.tsx` and retire the now-redundant `S/app/(platform)/{auth,login,portfolios}/layout.tsx` files. Keep the homepage content, localized calls to action and companion. Render `/?chat=preview`, `/tr?chat=preview` and `/portfolios/examples/[slug]` under the same pair. Keep sample navigation scoped inside its preview, with the host skip link available. Keep real customer sites and private Studio chat in their own route groups.
5. Give errors and missing examples inside the platform group a state-only boundary under the shared frame. Preserve root recovery outside it and the standalone user-site unavailable state. Keep HTTP status, metadata, static params and the `/portfolios/[id]` redirect intact.
6. Replace obsolete expectations in the mirrored `(platform)/{layout,page,tr/page}.test.tsx` suites and `S/components/header/PlatformHeader.test.tsx`. Compose the layout with the screen for frame assertions. Assert page content alone has no site chrome. Adapt the [platform workflow](../../.agents/skills/developing-page/workflows/platform-page.md) and [host reference](../../.agents/skills/developing-page/references/host.md) during implementation so future routes inherit the pair.

#### Align existing content columns

1. In `S/features/platform/legal/LegalPage.tsx:52–64` use the existing split section’s `sectionLayout="landing"` and keep its sticky level-one heading, section IDs, policy copy and contact links. Remove the manual page width and redundant horizontal padding. Preserve the two-column proportions and vertical rhythm. Cover both policies and languages in the story and a colocated test.
2. In `W/portfolios/[id]/page.tsx:24–42` and `S/features/pageforge/portfolios/managed-portfolios/ManagedWorkspace.tsx:34–54`, consolidate the repeated legacy width and padding around the notice and transfer area. Use a shared app-local inset based on `PageMain width="xl"` for these two regions. Leave ProfileEditor between them full width with its original heading and revision wiring. No second StudioPage or duplicate ID.
3. Keep the localized banner on normal Studio screens. Preserve sections and hero artwork on the platform, local card and dialog headers, the sample visitor page’s existing PageMain, and owner-controlled site themes. Do not apply a global search-and-replace to width utilities.

**Outcome** — Moving between platform pages keeps one header and footer mounted across same-language navigation. Legal content and the managed editor’s secondary sections have consistent gutters. The editor canvas and public sites retain their own sizing.

### 4. Finish DevPortfolio page composition and recovery

1. Extend `P/components/navigation/Navigation.test.tsx`, `P/features/platform/home/Home.test.tsx` and `P/features/platform/setup/Setup.test.tsx`. Cover EN/TR, keyboard theme changes, persisted Paper mode, in-page examples navigation, setup input retention and sign-out. Replace the mirrored `@header/page.test.tsx` home-only assertions with platform and owner-editor cases in the mirrored root layout test. Preserve the locale and navigation coverage when retiring the slot.
2. Adapt `P/components/navigation/Navigation.tsx:39–104` to PageHeader and add `P/components/navigation/PlatformFooter.tsx` using PageFooter with DevPortfolio branding, localized home and examples links, and approved Studio legal destinations. Keep language reload and theme cookie writes in this app. Use a single `P/components/layout/AppLayout.tsx` adapter around the existing PageLayout to supply both slots together, defaulting to the platform pair. Only the private `/{username}/edit` user surface opts out. Preserve the server’s first-paint props and one provider tree in `P/app/layout.tsx`. Retire `P/app/@header` and its layout prop. Keep links to `#examples` functional away from home.
3. In `P/features/platform/home/Home.tsx:94–197` use named landing sections for hero and gallery, keeping one level-one PageHeading, the `#examples` anchor and a level-two gallery SectionHeading. Keep the existing hero artwork local and remove duplicated page width and horizontal gutters. Preserve the example cards’ own sizing, sample PDF links, theme preview and closing sections.
4. In `P/features/platform/setup/Setup.tsx:246–276` keep the existing two-column form in one `PageMain width="lg"`. Use the shared header for branding and the existing heading action for sign-out. Keep the logout POST outside the draft form and preserve its submit handler, draft recovery and import review. Keep the owner editor and its preview marker unchanged.
5. Extract display from `P/app/examples/[slug]/page.tsx:13–45` into `P/features/platform/home/ExampleView.tsx`. The route resolves the sample, locale, safe links and missing-slug response. Pass the rendered preview as a slot and scope its own heading, theme and internal navigation inside the platform frame. Preserve the host skip link with `data-keep-skip-link` when the preview supplies one. Move login copy and presentation into `P/features/platform/login/LoginView.tsx` while keeping configuration, allowed layout selection, URLs and access decisions in `P/app/login/page.tsx`. Reuse SiteLoginScreen.
6. Add `P/app/not-found.tsx` and a client `P/app/error.tsx` using the existing provider’s localized page states directly. Offer localized Home for missing examples and retry via the boundary reset for recoverable errors. Keep error details private. Add tests in `apps/devportfolio/tests/app`. Keep `/start` redirect-only and preserve the direct 404 for an invalid sample or mismatched owner. No root loader.

**Outcome** — Home, login, setup, examples and platform recovery all share the same header and footer. Setup and sign-in each retain one heading. A failed or missing page has useful localized recovery inside the original frame.

### 5. Document the changed journeys and prepare coverage

1. Add or update colocated stories for changed screens and adapters, including translated, narrow, missing and recovery cases. Use existing PageLayout, PageState and ViewState stories for shared behavior. Keep the one-main source guard in `apps/devstudio/tests/one-main.test.ts` and complement it with rendered assertions.
2. Extend `apps/devstudio/uitests/e2e/home/{page-chrome,page-layouts}.spec.ts` and `apps/devportfolio/uitests/{home,owner}.spec.ts`. Add a delayed private read and a failed read through deterministic fixtures. Capture the pending frame before resolving the response. Replace the old bare example and public chat assertions. Exercise hard load, client navigation, Back, retry and keyboard focus. Assert the same header and footer DOM nodes remain mounted across same-language platform transitions. Count the outer landmarks separately from any nested preview. Use fictional owners and mocked Trello responses.
3. Update the contents and the [page layouts](../testing/manual-testing.md#page-layouts) and [Studio navigation](../testing/manual-testing.md#studio-navigation) checklists. Add DevPortfolio walkthroughs for both home languages, setup, examples and recovery. Include fixture prerequisites, clickable URLs, actions, expected and actual results. Keep new evidence marked **Not run** until the final pass.

**Outcome** — The documented journeys cover both ordinary and exceptional screens. Existing evidence stays attributable to the version it tested.

## Verification

The lead runs this table **once at the end**, in order, with no edits during long checks. Record only observed results. Use the existing fixture builds serially because the browser suites share a port. Include `pnpm check:skills` through the repository graph for the updated workflow.

| Check | Command or procedure | Result |
| --- | --- | --- |
| Repository | `pnpm verify` once. The graph includes lint, docs, links, security, affected types and the non-CLI unit suite. Confirm both apps, the route-file guard, one-main and moved tests ran. Account for all 76 original test files, including merged suites. Require zero unexpected files in either `src/app` and no unresolved old imports or links. | The full graph completed with continuation enabled after `pnpm verify` stopped. All 13 affected typechecks passed. The non-CLI suite passed 4,542 cases in 740 files with 4 skipped. Lint passed after import sorting. Two skill-authoring fixtures selected the Cloud sandbox’s `/tmp` root, leaving the gate open. |
| Stories | `pnpm test:storybook` with the changed story paths and `public-packages/ui/src/layout/{page-shell/PageLayout,page-variants/PageState,page-variants/ViewState}.stories.tsx`. Include the app stories changed above and confirm nonzero test counts. | The alignment selection ran 140 Chromium cases. The legal and Home corrections passed their focused reruns. The shared Sidebar and collections selection passed 10 cases. The final example, footer, editor and Sidebar selection passed 19 cases, and ProfileMenu passed 13. |
| Production builds | `pnpm build:devstudio` followed by `pnpm build:devportfolio`. Both route trees compile with no new route conflicts. | Both passed after the final shared UI changes. Studio passed all 11 build tasks and DevPortfolio passed all 10. |
| Studio fixtures | `pnpm --filter devstudio build:e2e` then `pnpm --filter devstudio exec playwright test page-chrome.spec.ts page-layouts.spec.ts job-hunter.spec.ts --project=desktop-chromium --project=mobile-chromium`. Include any new fixture specs. | All 102 selected desktop and mobile cases passed across the production fixture runs and isolated retries. The managed portfolio cases also passed on both viewports. The full Studio suite stopped on two existing AI tests expecting retired HTTP routes. The live Trello board is pending. |
| DevPortfolio fixtures | `pnpm --filter devportfolio build:e2e` then `pnpm test:e2e:devportfolio home.spec.ts owner.spec.ts`. Include any new recovery specs. | The fixture build and all 12 desktop and phone Chromium 156 cases passed after the final shared UI changes. |
| Rendered review | Use the [rendered review](../../.agents/skills/repo-ui/references/rendered-review.md) and the matrix below. Record local screenshots, any read-only live comparison and untested environments separately. | Visually checked local screenshots of the Studio Turkish home and sample CV at 320 px, the captured pending draft frame, and the DevPortfolio Turkish Paper home and editor. The Cloud proxy denied the hosted comparison. |

### Browser acceptance matrix

| Journey | Expected result |
| --- | --- |
| Studio home in EN/TR → login overlay → Back → direct login → privacy → terms → example → public chat demo | The same platform header and footer surround exactly one main with a working skip target. Test both session states, cross-page section links, library search and missing examples. Opening the dialog keeps the underlying heading, search state and background. Closing restores focus. Legal pages have one sticky title and no doubled gutters. |
| Workspace → selected site → delayed screen → failed draft → retry | Exactly one active header and main. While pending, the status is announced once. Short states fill available space, long actions wrap and remain reachable. No duplicate companion, scroll controls or site title. |
| Trello directory → board → card and managed portfolios → empty or failed list | Only the affected region changes. Creation, paging and board context survive. A failed board has its own heading. Unknown or unauthorized IDs remain inaccessible. |
| Published, private and missing handles, custom domain, editor and standalone preview | Published theme and skip link win on a site. An embedded preview retains the host skip link. Private and missing responses are indistinguishable. No Studio navigation leaks into visitor pages. |
| DevPortfolio home → sample → PDF → Use this layout → sign-in → setup → draft editor | The same platform pair remains on home, sample, login, setup and platform recovery. Only the private editor may differ. Locale, selected layout, theme and entered data survive. Unknown examples and wrong-owner drafts retain 404 behavior. Recovery never exposes a draft. |

Use desktop and narrow mobile widths, including 320px, in English and Turkish. Compare light, dark and one alternate theme, with reduced motion and keyboard navigation. Scope heading counts to the active screen, excluding independently rendered previews. Record blocked fixtures explicitly. No live account mutations or publication.

## Risk and rollback

The main risks are stale navigation after client transitions, duplicate frames, broken action imports, skipped tests and lost preview focus. Keep file moves separate from presentation work. Roll back a move with its imports, mocks, documentation links and test cases. Restore a former layout together with its callers to avoid two active frames. Revert the affected app’s presentation changes and tests together. Restore the former workspace wrapper and nine loading re-exports together if the frame change fails. Keep other work, saved drafts, URLs and release data untouched. No database rollback is needed.

## Execution checklist

- [x] **P0.1** Mirror route tests under each app’s `tests/app` and add a route-file guard covering both apps.
- [x] **P0.2** Relocate Server Actions, chat and collection helpers and their tests. Update callers, mocks and references.
- [x] **P1.1** Place workspace and selected-site states directly in the active frame.
- [x] **P1.2** Migrate all nine private loading entries to the localized shared state.
- [x] **P2.1** Migrate route failures for jobs, templates, drafts and boards.
- [x] **P2.2** Keep local loading, empty and failed states inside their screens.
- [x] **P3.2** Give all DevStudio platform routes the same persistent header and footer. Retire per-page variants.
- [x] **P3.1** Align legal pages and managed-editor supporting content.
- [x] **P4.1** Apply the platform header and footer to DevPortfolio home, login, setup, examples and recovery.
- [x] **P4.2** Separate DevPortfolio example and login presentation and add localized route recovery.
- [x] **P5.1** Complete the stories, fixture scenarios and manual guides.
- [ ] **P6.1** Run the single final verification pass and record evidence for all tasks.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
| P4.1 | 12 desktop and phone fixtures passed. Verified persistent platform navigation, scoped sample preview and skip link, both interface languages, the paper theme across reload, and the private editor frame. |
| P4.2 | The fixture passed PDF and selected-layout navigation, scoped sample navigation, a direct localized 404, a failed private setup read and retry, draft recovery, sign-out and wrong-owner 404. |
| P0.1 | Accounted for all 59 original route test files: 58 mirrored suites and the DevPortfolio header slot coverage merged into the root layout suite. Both Next.js trees passed the new route-file guard and the one-main guard. The relocated and related unit selection passed 386 cases across 84 files. |
| P0.2 | Relocated 24 Server Action modules with their 16 original test suites and moved the StudioChatLoader suite. CollectionsPage moved to the site-builder feature and the obsolete fallback was removed. The relocated and related unit selection passed 386 cases and both app typechecks passed. |
| P1.1 | Desktop and 320 px Chromium fixtures held a selected draft read, verified one active header and main with a direct status, then exercised failure, keyboard skip, retry and Back. Workspace and private editor cases retained their header, companion and sticky controls. |
| P1.2 | The nine previous private loaders and the selected-site fallback use the shared localized PageState. The desktop and 320 px pending-read cases verified one loading status and no editor controls while pending. Workspace and loader unit coverage passed. |
| P2.1 | Unit coverage passed for job errors, unknown templates, unreadable drafts and board failures. Desktop and mobile Chromium verified unavailable draft and mocked board recovery. Six Job Hunter workflows passed on each viewport. |
| P2.2 | Unit coverage passed for site and managed lists and Trello directory/card states. Desktop and mobile Chromium verified the managed empty list and the mocked board remaining mounted during card open, Escape, return and focus restoration. |
| P3.1 | Privacy and terms had a sticky side title on desktop and a stacked title on mobile. Legal unit and translated stories passed. Desktop and mobile production fixtures edited, published, withdrew and transferred the managed draft with its shared inset, while a signed-out request could not read private PDFs. |
| P3.2 | Both production viewport projects verified persistent platform landmarks, login overlay and Back, localized search and skip, public chat, direct login, legal recovery and missing examples. The gallery and all five fictional portfolio types opened in the shared frame with a sample PDF link. |
| P5.1 | Updated affected stories and both fixture suites, including delayed private reads, retry, localization, focus and narrow viewports. Production Chromium verified the 36 focused Studio cases across reruns and both DevPortfolio viewports. Reviewed local screenshots and documented observed walkthroughs with hosted and live Trello checks pending. |
