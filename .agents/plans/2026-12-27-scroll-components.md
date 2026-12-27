# Simpler scroll components

**Goal** Make it easy to choose a scroll component and change one behavior without having to understand every animation.

**Status** All six steps are implemented locally. The scroll components live with their UI categories.

**Scope** ScrollMotion owns the four motion choices. PageLayout and Background share flat controls. ItemCollections sets its own defaults and works on its own.

**Starting point** MyStudio branch `feat/studio-page-navigation` at `4cededea1b3fe70b21df03af6e7a89c7841c7f7e`. The scroll folder was clean. Other staged and unstaged work includes page changes and a modified PageLayout story. Preserve it.

[PageLayout options, examples and collection defaults](#pagelayout-and-collection-settings)

## Implemented scroll API

```tsx
import { ScrollMotion } from "@mystudio/ui/scroll-motion";

<ScrollMotion variant={["reveal", "parallax"]}>
  <h2>Field notes</h2>
</ScrollMotion>
```

Use `variant="reveal"` for a rise, `"sweep"` for a wipe, `"staggered"` for direct children or `"parallax"` for movement. Arrays combine effects. Sweep wins over reveal, and staggered adds timing to either. An explicit index identifies a single item in a staggered sequence. The delay stops growing after six items. The old Unveil default maps to `variant="sweep"`.

## What to use

| I want to… | Use | Where it goes |
| --- | --- | --- |
| Run a custom up or down action | `ScrollButton` with `onClick` | Inline, with the caller in charge of scrolling |
| Move through known sections | `ScrollButton` with `sectionIds` | Last in the scroll area. Add `backToTop` for one button that turns around at the end |
| Offer a separate way back | `ScrollToTop` | Last in the scroll area. Use `offset` and optional label content |
| Show reading progress | `ScrollProgress` | First in the scroll area |
| Reveal content once | `ScrollMotion` | Use `variant="reveal"` or `variant="sweep"`. Add `"staggered"` or `"parallax"` in an array. |
| Explain a sequence | `ScrollProcess` | Use orbit for one step at a time, continuous orbit for tall content, sidebar for an independent panel |

Selection is shared by the sidebar and both orbit variants. The [folder map](#design) shows where each behavior lives.

## Codebase findings

The following findings and source line numbers describe the pre-refactor baseline. Paths use current locations relative to `public-packages/ui/src/` unless prefixed with `src/` (UI package) or given from the repository root.

### Files read

| File and lines | Finding | Step |
| --- | --- | --- |
| `collections/scroll-process/index.ts:1–2`, `collections/scroll-process/types.ts:3–37` | Internal helpers and public process types have different audiences. The ID comment promises selection across reorders. | 1 |
| `collections/scroll-process/ScrollProcess.tsx:11–70`, `collections/scroll-process/StaticSteps.tsx:14–52` | Empty returns null. Only orbit variants use the media query, motion gate and single-step fallback. Static is an ordered list. | 1 |
| `collections/scroll-process/ScrollProcessSidebar.tsx:21–131` | Owns a focusable panel. Reads actual offsets, releases a pending jump on user input and uses the initial default again when count changes. | 1 |
| `collections/scroll-process/orbit/ScrollProcessPinned.tsx:22–155,157–276` | Combines state, root resize, Framer Motion progress, click targeting, a 1.5 s guard, wheel and two layouts. Uncontrolled index can outlive a removed step. | 1–2 |
| `collections/scroll-process/orbit/scroll-process-math.ts:1–43`, `collections/scroll-process/orbit/OrbitNode.tsx:6–62` | Equal intervals, rotation and centered targets already have pure helpers. Nodes counter-rotate and expose current step and keyboard focus. | 2 |
| `navigation/scroll-controls/ScrollButton.tsx:19–151`, `navigation/scroll-controls/ScrollToTop.tsx:14–95`, `navigation/scroll-controls/styles.ts:1–8` | Floating controls share glass styling, root choice and top action. Section midpoint and end-of-content visibility are different policies. | 3 |
| `hooks/scroll/useScroll.ts`, `feedback/progress/ScrollProgress.tsx:14–44`, `hooks/scroll/testing.ts:1–17` | Nearest vertical auto/scroll ancestor or window. Initial read, passive scroll and window resize per subscriber. Only the upper progress bound is clamped. | 3 |
| `effects/scroll/ScrollMotion.tsx`, `effects/scroll/ScrollTracker.tsx`, `src/styles/tokens/effects/interactions.css:53–94` | Wrapper supplies variant and stagger. Hidden client anchor updates its parent’s seen flag once and parallax distance continuously. CSS owns presentation. | 3–4 |

### Contracts and excerpts

- `collections/scroll-process/types.ts:3–37` requires `steps: ScrollProcessStep[]` and `label: string`. Each item has `id`, `title` and optional `icon`, `description`, `media`. Selection uses zero-based `step?: number`, `defaultStep?: number`, `onStepChange?: (index: number) => void`. Display uses one-based `getStepLabel?: (step: number, count: number) => string`.
- `collections/scroll-process/ScrollProcess.tsx:11–46` defaults to `orbit` and `(min-width: 48rem) and (min-height: 36rem)`. Orbit accepts a positioned `container?: RefObject<HTMLElement | null>`. Sidebar owns its own scrolling element even with reduced motion.
- `navigation/scroll-controls/ScrollButton.tsx:19–41` makes `sectionIds: readonly string[]` and `onClick: () => void` mutually exclusive. Preserve both. `navigation/scroll-controls/ScrollToTop.tsx:30–61` defaults to 300 px, uses strict greater-than for visibility and 8 px of end tolerance.
- `hooks/scroll/useScroll.ts` accepts `read: (scroller: HTMLElement | null, anchor: T, scrolling: boolean) => void` and returns a ref. Keep that signature, `data-seen`, `--scroll-top`, `--stagger-index` and `--scroll-progress`. Avoid turning the server-compatible ScrollMotion wrapper into a client component.

### Patterns to follow

- Use `collections/scroll-process/ScrollProcess.test.tsx:10–33,81–151` for media stubs, controlled rerenders and root-only resize. Extend `collections/scroll-process/orbit/scroll-process-math.test.ts:5–63` with deterministic boundaries.
- Use `hooks/scroll/testing.ts:4–17` and `feedback/progress/ScrollProgress.test.tsx:13–35` to fake a 200 px panel with 1,000 px of content. Reuse `navigation/scroll-controls/ScrollButton.test.tsx:80–107,168–184`, `navigation/scroll-controls/ScrollToTop.test.tsx:33–84` and `effects/scroll/ScrollMotion.test.tsx`. The nested button test checks positioning and the target.
- `collections/scroll-process/ScrollProcess.stories.tsx:72–183` covers variants, long text and two previews. Reordered now moves the first item after a selection. Retain the five colocated story modules and their exported names.

### Callers and side effects

- `public-packages/ui/exports.config.json:92–95,127,143` and `public-packages/ui/package.json:233–236,327,616–619,710` expose `@mystudio/ui/{scroll-button,scroll-process,scroll-progress,scroll-to-top,scroll-motion}` as individual imports. The old internal aggregate has been removed. `navigation/scroll-controls/ScrollButton.figma.ts:1–18` names its source path.
- `src/layout/page-shell/PageLayout.tsx:8–10,67–69,91–92,144` imports files directly and allows separate controls. `src/layout/background/Background.tsx:188–196,315` combines next and top into one button and uses ScrollTracker for reveal or parallax. Keep both compositions. Its test imports `hooks/scroll/testing.ts`.
- `src/layout/portfolio/pages/EngineerLayout.tsx:63` gets IDs from `packages/pageforge/src/editor/portfolio/EngineerPage.tsx:95`. `src/section/section/LayoutReview.fixtures.tsx:417–426` also uses ScrollButton. `src/effects/text/StatCounter.tsx:43–48` consumes the watch hook.
- `src/sections/help/HowToSection.tsx:9–42` opts into default orbit. `src/theme/appearance/appearance-options/AppearanceSteps.tsx:28–53` uses sidebar or continuous orbit in a positioned box with a 30rem query and translated counts. Its `appearance-options.css:15–35` targets stage, step and heading slots. Preserve their nesting.
- Recheck with `rg -n 'effects/scroll|from "../scroll"|@mystudio/ui/(scroll-button|scroll-process|scroll-progress|scroll-to-top|scroll-motion)' apps packages public-packages/ui/src -g '*.ts' -g '*.tsx'`. No direct use of those package subpaths found in MyStudio apps or sibling packages. External consumers are unknown.

### Rules that apply

Follow [ownership](../../docs/architecture.md#workspace-ownership), [UI conventions](../../docs/conventions.md#shared-ui-and-pageforge) and [verification](../../AGENTS.md#verification-gates). Keep support modules private and colocated. Follow [Storybook prerequisites](../../AGENTS.md#storybook) before UI edits. Refresh generated catalogs from JSDoc. Preserve Code Connect, public types and existing import paths.

### Commands already run

| Command | Observed result |
| --- | --- |
| `pnpm --silent lookup ScrollProcess --package @mystudio/ui --limit 1 --max-tokens 1000` | Resolved the public process entry on the pinned Node v26.13.1 and pnpm 12.30.1. The default Node 16 could not load the TypeScript CLI. |
| `pnpm exec vitest run --project @mystudio/ui public-packages/ui/src/effects/scroll` | 32 passed in 6 files |
| Expanded unit command under Verification | 90 passed in 10 files, including those 32 |
| Page and collection command under Verification | 35 passed in 7 files. PageLayout overlaps the expanded run. |

### Ruled out and unknown

- [UI restructure P4](ui-restructure.md) lists moving ScrollButton to navigation as a candidate. ScrollButton and ScrollToTop now share navigation/scroll-controls.
- A global scroll provider would mix the window, nearest overflow box, explicit orbit container and sidebar panel. Keep those responsibilities local. Listener cost is unmeasured. Profile a large reveal gallery before introducing subscription pooling.
- Unit tests cannot establish actual sticky positioning, interruption timing or visual parity. See Verification for the Chromium results.

### PageLayout and collection settings

The scroll controls work the same on PageLayout and Background. Optional motion applies to direct children of main in the page layout. In Background, parallax moves decorative layers. A staggered entrance applies to direct children, and other entrances apply to the surface.

```tsx
<PageLayout scrollProgress scrollButton={["history", "guide"]} scrollToTop>
  <section id="history">
    <ItemCollections renderer="timeline" items={events} label="History" />
  </section>
  <section id="guide">
    <ItemCollections renderer="steps" items={instructions} label="Guide" scrollVariant={false} />
  </section>
</PageLayout>
```

The example shows one progress bar and a button that returns to the top at the last section. Supply section IDs only where those anchors exist. Use standalone controls for more detailed options.

| Owner | Default | Override |
| --- | --- | --- |
| PageLayout and Background | No motion or controls | Pass `scrollVariant`, `scrollProgress`, `scrollButton` or `scrollToTop` independently |
| ItemCollections timeline and steps | Staggered bodies with steady markers | `scrollVariant={false}` disables motion. Use any variant or array for another effect. |
| Other renderers | No new motion | Cards keep `animateIn` |
| Standalone Steps and Timeline | Stagger read-only step bodies and direct TimelineItem children | Use `scrollVariant={false}` to opt out. Navigation and markers stay still. |
| PageForge ordered cards | Stagger steps and milestones for visitors | Disable entrance effects during editing. |

### Checksums

Before implementation run `grep -E '^[0-9a-f]{40}  ' .agents/plans/2026-12-27-scroll-components.md | shasum -c --quiet` from MyStudio. Recheck changed inputs and rerun the caller search.

<details>
<summary>Reviewed source and references</summary>

```text
b1768664b7539078fa5bd7f314095ea0bacda291  AGENTS.md
7ec75960b60a5a2aba081b9db206258e31d8cb21  package.json
89695a778f16d0e9194367a4f91feff462d99475  docs/architecture.md
01d3f487e82688a955cdfa4bc41df61792fede63  docs/conventions.md
76d5a59ea0d9a5ffb09d3087dc0d07e5ee4d29e3  docs/testing/manual-testing.md
787845faaf5059b3821f1149ce53c1e61ca419c3  .agents/plans/ui-restructure.md
c7ec35aedd38a484b62c55eae4778f6f1db35242  .agents/skills/using-mystudio-ui/references/CATALOG.md
4e5f94a9bcd88c69251f26a43efbc615ff2a5e4f  packages/pageforge/src/editor/portfolio/EngineerPage.tsx
ac7aef2417967627c587b08df479c3c44b12ff3d  public-packages/ui/exports.config.json
7e3cc6fea6c9b56825db2771b51c9c50cd2d6c85  public-packages/ui/package.json
b0f804f5bfc3d141d53c498e537a157e5d194591  public-packages/ui/src/effects/text/StatCounter.tsx
075cc91f76aced61c404440d52f9fa6f62ecdb5b  public-packages/ui/src/effects/text/StatCounter.test.tsx
bfe7205e0d4968cee26205da6c81171ba3f8963f  public-packages/ui/src/layout/background/Background.tsx
9d8b5e12c7b81e5602bc5e7888b7f18abc8fe095  public-packages/ui/src/layout/background/Background.test.tsx
041f2f852648af6462b4d610654372c5850f4d9d  public-packages/ui/src/layout/page-shell/PageLayout.tsx
ded1a33ed5afb277ef0face1e5e0d5d18010c32e  public-packages/ui/src/layout/page-shell/PageLayout.test.tsx
ad34769e2179085fde43ca1f76abd387f357e563  public-packages/ui/src/layout/portfolio/pages/EngineerLayout.tsx
6309100606e66ca0075ebdb3d7f85857efc3a359  public-packages/ui/src/section/section/LayoutReview.fixtures.tsx
624224738ad5a3f4549d7dcb7fdb773e92b3f461  public-packages/ui/src/sections/help/HowToSection.tsx
fee066272a59538a67b499eace10dcc7392ff528  public-packages/ui/src/styles/tokens/effects/interactions.css
8f786c1829c16ef0fa4695f6581e19760e50e7de  public-packages/ui/src/theme/appearance/appearance-options/AppearanceSteps.tsx
deab7a752f4d77d6c06c9bdba5003f8e8444e49b  public-packages/ui/src/theme/appearance/appearance-options/AppearanceOptions.test.tsx
9987146cd0f27ae990d68a4a54392c93a7ef7c8d  public-packages/ui/src/theme/appearance/appearance-options/appearance-options.css
55f14fc7759966f60d90ffd641d0942de9dc3eda  public-packages/ui/src/layout/page-shell/PageLayout.stories.tsx
8e752e3a690b0a5d9c3a8b8d91d07c8d38e63892  public-packages/ui/src/layout/page-shell/PageBackground.tsx
2bbcd1958209d6afd121967be0993d3ab74f5675  public-packages/ui/src/layout/page-shell/index.ts
744878cd31925c628299db69f73e8954be069781  public-packages/ui/src/layout/background/types.ts
7b9237e9415b65adef6e14eb6c167abe16d23a50  public-packages/ui/src/collections/item-collections/ItemCollections.tsx
43b73f76d2a759086420bfd476c7c649710f66d5  public-packages/ui/src/collections/item-collections/ItemCollections.stories.tsx
838e365e76a1b0e06005aba11072a2a2d6b3578a  public-packages/ui/src/collections/item-collections/ItemCollections.test.tsx
ef0988c7b1d0528aa16b04c123dd868fc716a545  public-packages/ui/src/collections/item-collections/index.ts
081b8d19deb90b3e9e5e5f80a408c3990a6d64d2  public-packages/ui/src/collections/list/List.tsx
c83eb565b551f26ac36ca64e2d78b29fe5134c17  public-packages/ui/src/collections/timeline/Timeline.tsx
82e1a51a79b3a58c1aacb0ed198a826abd6cdd9c  public-packages/ui/src/collections/timeline/TimelineItem.tsx
b2a06fe1e570866f356a2cb9d82df456d14dc168  public-packages/ui/src/collections/steps/Steps.tsx
432792c578e48b02f89a092ede8f0204c4b69e6b  public-packages/ui/src/collections/carousel/Carousel.tsx
4d363c60f1d0739af0a39f5df8777b4113bb597b  public-packages/ui/src/collections/masonry/Masonry.tsx
daf596246e190ea8f4cdec277433344cf8e8fe9a  public-packages/ui/src/collections/data-table/DataTable.tsx
55b89a2abbfcb0490da14b7b97f84d22143e8ac4  public-packages/ui/src/sections/preview/ServiceCollection.tsx
7dcecd69c3cda335de507142b69f51baef2152a9  packages/pageforge/src/renderer/ComposedSection.tsx
75fd1a4188e4bbb56dea44c83fb74c1f3519a3cd  docs/designs/page-layout.md
f28a922490235c2154754a66740f2074a9262f2f  .agents/skills/using-mystudio-ui/references/categories.md
cb9775601ed27d723ce3014950cb3f961e88e12e  .agents/skills/developing-page/references/backgrounds-and-effects.md
f4cae54e358baab35ae40f7f7c4e51c29679b07c  .config/ui-effects-component-baseline.json
f8394346d6f40816ce1355ddfffda803f8a84641  public-packages/ui/src/effects/scroll/ScrollMotion.stories.tsx
3e9e7b00b057eccf2b88239e5bb49350ac2a91eb  public-packages/ui/src/effects/scroll/ScrollMotion.test.tsx
33e08526f5385cc25127197acc857b581cd3fa3f  public-packages/ui/src/effects/scroll/ScrollMotion.tsx
c5b736466e3224ae2f72990e2a8096c0c3750295  public-packages/ui/src/effects/scroll/ScrollTracker.tsx
84e1f27396af050cda3c24b167a2f632af97128e  public-packages/ui/src/navigation/scroll-controls/ScrollButton.figma.ts
611cbb57e2762133f1454476950bc1df7edcc90a  public-packages/ui/src/navigation/scroll-controls/ScrollButton.stories.tsx
d424a01a6cba2d2744730850bf394c77b782ceeb  public-packages/ui/src/navigation/scroll-controls/ScrollButton.test.tsx
543ca2a68b9545b1c697a88f562b905611ae2169  public-packages/ui/src/navigation/scroll-controls/ScrollButton.tsx
039e07615ff2943776ca8289804e714e05ab36fe  public-packages/ui/src/navigation/scroll-controls/ScrollToTop.stories.tsx
eb703dda42452c3ad414a731984e9c4a43261f06  public-packages/ui/src/navigation/scroll-controls/ScrollToTop.test.tsx
0b2fdd28d1acfcfe05ebc2356a51c27161cc01c3  public-packages/ui/src/navigation/scroll-controls/ScrollToTop.tsx
a375a7f69d7f3c6a977746a99b0f3adb9e918a57  public-packages/ui/src/navigation/scroll-controls/styles.ts
9b4d0a55691fb98921de62b400503e8c8acedf3c  public-packages/ui/src/feedback/progress/Progress.figma.ts
c8d730f079161c97d36c4fa35544cdaf227ee8a7  public-packages/ui/src/feedback/progress/Progress.fixtures.tsx
fbaf767c50d04e2621af2cb5d89ada96b81d9db0  public-packages/ui/src/feedback/progress/Progress.stories.tsx
756674dd3890cd0c6cecda7f1ff6d716f4ca03fa  public-packages/ui/src/feedback/progress/Progress.test.tsx
f3399d4d41c8d75452a36db7ccfdae6f0260b5a8  public-packages/ui/src/feedback/progress/Progress.tsx
542ca49aa6e79a109a9b9dd3b7c3380af009f974  public-packages/ui/src/feedback/progress/ScrollProgress.stories.tsx
4e5e981aa18a2122f923d98146abe9350c64d1fb  public-packages/ui/src/feedback/progress/ScrollProgress.test.tsx
9b3e9d1b050ea3cb20cc367a0028e02dd77239ca  public-packages/ui/src/feedback/progress/ScrollProgress.tsx
992266955ad33d6d234c2f2630f4d35f956a8d80  public-packages/ui/src/feedback/progress/index.ts
41a9e223ba2991aaa29f3e211392354dbc81a0a6  public-packages/ui/src/collections/scroll-process/ScrollProcess.stories.tsx
21e6f6fc6172cbe1becfe18835a00b89a6338ad5  public-packages/ui/src/collections/scroll-process/ScrollProcess.test.tsx
014ce90a813f249ae3d213aed35f26635808a48b  public-packages/ui/src/collections/scroll-process/ScrollProcess.tsx
dc126051bdad2638ecdd9c6f82009f406c543f18  public-packages/ui/src/collections/scroll-process/ScrollProcessSidebar.tsx
6f5dad7f416e78bb375528a69de50e89c1663fae  public-packages/ui/src/collections/scroll-process/StaticSteps.tsx
8bbcc5d7d39908a178879bdcb5c80ee52914b973  public-packages/ui/src/collections/scroll-process/index.ts
cb243f17c7129eba4a7aec4194018a29b2963001  public-packages/ui/src/collections/scroll-process/orbit/OrbitNode.tsx
9bf69da653465340788eaee1ad4d3937134e5a7e  public-packages/ui/src/collections/scroll-process/orbit/ScrollProcessPinned.tsx
829ced951acf544d2f7e7c8e08f83b871a25d105  public-packages/ui/src/collections/scroll-process/orbit/scroll-process-math.test.ts
a6fdf1606fbfa11d8d25cf4efd9af05436035a16  public-packages/ui/src/collections/scroll-process/orbit/scroll-process-math.ts
e8fb3aff294839c25900b124efbaeaec76e4d12c  public-packages/ui/src/collections/scroll-process/orbit/useOrbitScroll.ts
9edcf0f1ed99fd25261f73892feb489ccf1d1866  public-packages/ui/src/collections/scroll-process/types.ts
5bac0b6aff8af60511700c1a518cdbf7142e851d  public-packages/ui/src/collections/scroll-process/useProcessSelection.ts
a58e5e7c8590c7543785da6a1fcd0f8fcb415960  public-packages/ui/src/hooks/scroll/scroll-metrics.ts
21967262b93421734066ee88d8c858476a93231a  public-packages/ui/src/hooks/scroll/testing.ts
e3e3bd82263c96f21df3dd09c9bab6aca21f639c  public-packages/ui/src/hooks/scroll/useScroll.ts
7e4ce8b414cbd4725c54867e3525a5c230c6463d  public-packages/ui/src/effects/scroll/scroll-variant.ts
6e21de9aa5a0716ab76909213d9788a176f0d18f  public-packages/ui/src/navigation/scroll-controls/WithScrollControls.tsx
2eb0584f3099a7534d7cf6ba8c97299f7da5c198  public-packages/ui/src/layout/background/Background.stories.tsx
d10ef9940825e77917bbd4ffa9e91102d54b4174  apps/storybook-app/src/stories/effects.stories.tsx
b286b5a5829ae396566d7c096c2bc41e5132a817  .agents/skills/developing-page/references/app-layout.md
```

</details>

## Design

Group components by what they do. Keep stories and tests beside their owners. Each public component retains its package import. Keep the two process previews accessible through their existing Storybook IDs.

```text
public-packages/ui/src/
  effects/scroll/             ScrollMotion and its private ScrollTracker
  navigation/scroll-controls/ ScrollButton, ScrollToTop, button styles and Code Connect
  feedback/progress/          ScrollProgress alongside Progress
  collections/scroll-process/ ScrollProcess, sidebar, static list, selection and types
    orbit/                    Pinned stage, wheel nodes, scrolling hook and math
  hooks/scroll/               useScroll, measurements and the scroll box test helper
  layout/scroll-area/         Scrollable containers (unchanged)
```

**Selection** The parent owns a supplied numeric step. Otherwise remember the selected ID and its last position locally. Resolve IDs against current steps. If an item disappears, keep the nearest valid position and adopt its ID. Reordering alone emits no callback. A new user choice emits its current index once. Require stable, unique IDs as documented. No persisted state, storage, network request or migration.

**Scrolling** Each interactive view translates position into an index and passes it to selection. Only a press initiates animated travel. Sidebar retains its own panel and interruption handling. Orbit retains Framer Motion values and its timeout. Keep per-frame rotation outside React state. On list edits, discard obsolete jump targets and realign the affected scroll area instantly when it is in view. Never pull an off-screen page to the process.

**Adding a future effect** Start with the table above. Extend the nearest component when only its presentation changes. For a new scroll-driven behavior, identify the scrolling element, write its boundary test, then connect it to the existing watcher or process logic. Supply a keyboard path, reduced-motion fallback and a nested preview. Introduce a public entry only for an independent user action.

## Steps

### Step 1. Make selection predictable

**Paths** `collections/scroll-process/types.ts:3–37`, `collections/scroll-process/orbit/ScrollProcessPinned.tsx:49–142`, `collections/scroll-process/ScrollProcessSidebar.tsx:21–70`, `collections/scroll-process/ScrollProcess.test.tsx:24–151`, new `collections/scroll-process/useProcessSelection.ts`.

**Uses and provides** A private `useProcessSelection({ steps, step, defaultStep, onStepChange })` returning `{ active, select }`. It owns selection only. Both views keep their own scroll refs.

1. For each interactive variant select B in A/B/C, rerender with B/C/A, then remove B. Expect B, then C. Also select the last item and shrink to two. Assert current marker, visible content, no extra callbacks and no empty stage. Test a controlled parent that keeps its previous value. Use the panel’s actual scroll target in sidebar assertions.
2. Run the focused command below. Expect the current numeric state to follow the wrong item after reorder. Confirm failure before changing behavior.
3. Derive a clamped position from the controlled index or retained ID. Use the default once. Ignore a repeated selection. Keep the public callback numeric. Replace sidebar’s initial-default reset on length change. Cancel stale pending jumps on ID order change and avoid scroll feedback during realignment. Preserve empty and static routing.
4. Rerun focused tests and UI typecheck. Expect green results. Verify a wheel or key interruption in sidebar resumes manual selection.

**Accept when** Reordering keeps the selected item, removal leaves a valid selection, the parent retains control and passive list edits emit nothing.

### Step 2. Separate orbit movement from markup

**Paths** `collections/scroll-process/orbit/ScrollProcessPinned.tsx:22–276`, `collections/scroll-process/orbit/scroll-process-math.ts:1–43`, `collections/scroll-process/orbit/scroll-process-math.test.ts:1–63`, new `collections/scroll-process/orbit/useOrbitScroll.ts`. Preserve `OrbitNode`, `StaticSteps` and sidebar markup.

**Uses and provides** `useOrbitScroll({ container, continuous, count, active, select, ... })` supplies the two refs, viewport height, rotation and `goTo(index)`. Pass the current step IDs for jump invalidation. The view renders wheel, active content or all sections.

1. Test a new pure `continuousProgress(scrollTop, viewport, offsets)` helper. For offsets [0, 1000, 1600] and viewport 600, check the first center at 0, the midpoint between steps at 805, the second center at 1000 and last center at 1600. Cover a zero viewport and empty offsets with a finite result. Run focused tests. Expect a missing helper.
2. Move the current 65% turn calculation into the helper. Measure section offsets in the hook, refreshing on layout and content changes including accordion expansion. Keep fixed orbit’s equal shares and centered targets. Confirm presses use real offsets in continuous mode. Keep the 40° spacing, positioned root, resize cleanup and programmatic guard.
3. Move effects, timers and Framer Motion subscriptions out of the JSX file. Keep a single wheel and existing slots. Avoid a new wrapper per variant. Rerun focused and expanded tests plus typecheck.

**Accept when** Both orbits use one motion hook. The view contains no event subscription or measurement code. A second preview remains still while the first moves. Tall content remains readable.

### Step 3. Share only common measurements

**Paths** New `hooks/scroll/scroll-metrics.ts`, `navigation/scroll-controls/ScrollButton.tsx:60–100`, `navigation/scroll-controls/ScrollToTop.tsx:42–59`, `feedback/progress/ScrollProgress.tsx:14–22`, `feedback/progress/ScrollProgress.test.tsx:13–35`, `navigation/scroll-controls/ScrollButton.test.tsx:168–184`. Rename the watcher to `hooks/scroll/useScroll.ts` and update StatCounter to use the same hook.

**Uses and provides** Private `readScrollMetrics(scroller: HTMLElement | null)` returning `{ top, height, max }` in pixels. Keep midpoint detection, visibility, CSS writes and animation preferences with their components.

1. Drive the fake box to −10, 400 and 900. Expect progress 0, 0.5 and 1. With no overflow expect 0. Verify section clicks target the next element and return to the correct box. Run focused tests. Negative overscroll currently produces a negative fraction.
2. Normalize page and box coordinates once. Bound progress to [0, 1] and guard zero range. Preserve the 8 px tolerance and strict offset. Keep custom clicks free of listeners. Keep the watcher callback compatible with StatCounter. Avoid extra layout reads on the reveal path.
3. Rerun focused and expanded tests plus typecheck. Expect the controls, counter and Background tests to pass unchanged apart from new cases.

**Accept when** The three controls agree on the root and position, existing labels and motion preferences work, and progress stays bounded.

### Step 4. Demonstrate and verify the choices

**Paths** `collections/scroll-process/ScrollProcess.stories.tsx:72–183`, `collections/scroll-process/ScrollProcess.tsx:13–19`, `docs/testing/manual-testing.md` under `ui-scroll-process` and `ui-scroll-effects`. Keep the existing scroll story titles, moving stagger and scrolling-box examples into ScrollMotion.

**Uses and provides** Existing Storybook titles and exports, plus live reorder coverage and accurate guidance on the sidebar exception.

1. Add a play test to Reordered that selects an item and changes the order after mount. On the original implementation the current marker would shift to the wrong item. Cover keyboard selection and scrolling inside Sidebar. Keep existing controls, gallery links and other exported names.
2. Explain all three variants in JSDoc. Add the manual cases below and check story links against the running Storybook. Run `pnpm generate:catalogs` and `pnpm generate:ui-catalog` for `public-packages/ui/CATALOG.md` and `.agents/skills/using-mystudio-ui/references/CATALOG.md`. Review only relevant generated changes. The approved ScrollMotion addition uses the new ./scroll-motion subpath in exports.config.json. Regenerate with pnpm generate:exports.
3. Run the verification table. For a release PR include a changeset covering the planned release and run `pnpm changeset:status`.

**Accept when** Examples show how to choose each component, existing links remain usable, all five subpaths resolve and actual browser checks are recorded.

### Step 5. Share the page and background controls

Use WithScrollControls for the bar and one floating button. Keep page motion inside main and outside the header and footer. Cover next, back to top and combined controls in PageLayout and Background tests and stories.

### Step 6. Stagger the timeline and numbered steps

Timeline applies motion to direct TimelineItem bodies. ItemCollections delegates to Timeline and wraps its own numbered step bodies. Read-only Steps use the same timing. Keep the marker and step number outside the animation. Check default rise, combined variants, disabled motion, reduced motion and responsive layouts in the collection gallery.

## Verification

Run from the MyStudio root using the versions above. These results apply to the scroll work only.

| Check | Command or procedure | Result |
| --- | --- | --- |
| Expanded | Command below | 108 passed locally in 12 files |
| Page and collection integration | Page and collection Vitest command | 35 passed before changes |
| UI types and lint | `pnpm --filter @mystudio/ui typecheck` and scoped Biome | Both passed |
| Stories | `STORYBOOK_SCOPE=combined pnpm test:storybook public-packages/ui/src/effects/scroll public-packages/ui/src/navigation/scroll-controls public-packages/ui/src/feedback/progress public-packages/ui/src/collections/scroll-process public-packages/ui/src/hooks/scroll public-packages/ui/src/layout/background/Background.stories.tsx` | 83 passed in Chromium |
| Manual | [Process](../../docs/testing/manual-testing.md#ui-scroll-process) and [effects](../../docs/testing/manual-testing.md#ui-scroll-effects) plus the cases below | Reviewed the process and parallax previews in Chromium. Full manual guide pending. |
| Public package | `pnpm check:exports`, `pnpm check:imports`, `pnpm check:ui-catalog`, `pnpm --filter @mystudio/ui build` | Passed, including a server render of the built entry |
| Repository | `pnpm check:docs`, `pnpm check:links`, then `pnpm verify` | Docs and links passed. Verification stopped on unrelated formatting in three DevStudio test files. The separate effects check flagged the existing chat gradient. |

```sh
pnpm exec vitest run --project @mystudio/ui \
  public-packages/ui/src/effects/scroll \
  public-packages/ui/src/navigation/scroll-controls \
  public-packages/ui/src/feedback/progress \
  public-packages/ui/src/collections/scroll-process \
  public-packages/ui/src/hooks/scroll \
  public-packages/ui/src/effects/text/StatCounter.test.tsx \
  public-packages/ui/src/layout/background/Background.test.tsx \
  public-packages/ui/src/layout/page-shell/PageLayout.test.tsx \
  public-packages/ui/src/theme/appearance/appearance-options/AppearanceOptions.test.tsx \
  public-packages/ui/src/layout/scroll-area
```

Page and collection checks

```sh
pnpm exec vitest run --project @mystudio/ui \
  public-packages/ui/src/layout/page-shell/PageLayout.test.tsx \
  public-packages/ui/src/collections/item-collections/ItemCollections.test.tsx \
  public-packages/ui/src/collections/list \
  public-packages/ui/src/collections/timeline \
  public-packages/ui/src/collections/steps
pnpm test:storybook public-packages/ui/src/layout/page-shell/PageLayout.stories.tsx public-packages/ui/src/collections/item-collections/ItemCollections.stories.tsx
```

At 1440 × 900 check entry and release, click and reverse scroll, focus visibility, independent previews and reorder during travel. Expand a setting in continuous orbit. At 375 × 800 and with reduced motion, check the orbit list fallback, instant sidebar navigation, readable reveals and no bounce. Compare light, dark and an alternate theme. Verify both standalone and combined next/top controls and translated counts.

## Risk and rollback

Highest risk is a scroll event overwriting a click or moving the outer page. Verify nested roots before moving on. Keep each step separately reviewable. If a change regresses a consumer, restore only that step’s implementation and retain its regression case. No data migration or release action is part of this plan.

## Execution checklist

- [x] **P1.1** Reproduce the reorder and removal failures, then share selection and verify all interactive variants.
- [x] **P2.1** Cover variable-height math and isolate orbit movement from rendering.
- [x] **P3.1** Bound progress and share page and box measurements.
- [x] **P4.1** Exercise live reordering and sidebar controls, update guidance and record the verification results.
- [x] **P4.2** Review visual parity manually across themes and narrow viewports.
- [x] **P4.3** Consolidate reveals into ScrollMotion, organize the folder, update callers and check package exports.
- [x] **P4.4** Move the five components and shared helpers into the owning categories. Update the process gallery and Sidebar examples.
- [x] **P5.1** Share flat controls and motion choices between PageLayout and Background.
- [x] **P6.1** Enable timeline and numbered step reveals by default in ItemCollections and verify standalone opt-out.
- [x] **P6.2** Apply motion to standalone timelines, read-only steps and PageForge ordered cards.

## Completion evidence

| Task | Verified evidence |
| --- | --- |
| P1.1 | Observed failures for all three variants before the fix. All now retain selection on reorder and clamp on removal. |
| P2.1 | Continuous offsets, restored position and resize unit tests passed. Chromium confirmed independent nested previews. |
| P3.1 | 40 scroll tests passed, including overscroll, no overflow and nested button targets. All 98 expanded tests passed. |
| P4.1 | 75 Chromium stories including Background passed after consolidation. Updated the manual guide and UI catalog. Build, types, exports, imports and server render passed. |
| P4.2 | Reviewed Chromium previews at 1440 light, 375 dark and 1200 dark Ink with reduced motion. Orbit followed the middle step, smaller and reduced layouts used static lists, and reduced motion disabled parallax. No horizontal overflow. |
| P4.3 | All five built entry points and type declarations exist. All 659 devtools tests passed. The removed subpath and file are absent. Sweep server rendering, 98 unit tests, 75 browser stories and Code Connect parsing passed. The effects check found an unrelated missing gradient on AISuggestionCard. |
| P4.4 | 108 focused tests, 83 Chromium stories and 659 devtools tests passed. Verified separate scroll positions, built entry points, type declarations, server rendering, catalog and Code Connect source paths. |
| P5.1 | All 1,437 UI tests, 90 Chromium stories and 13 affected typechecks passed. Built exports rendered on the server. PageForge translates saved switches to scrollVariant before rendering. Background and SectionBackground expose only scrollVariant for scroll motion. The follow-up passed 46 focused tests, 61 Chromium stories and 13 affected typechecks. |
| P6.1 | Chromium checked standalone templates at 375, 900 and 1152 px. The reduced motion preview showed no stagger delay. No horizontal overflow. |
| P6.2 | 81 focused tests, 58 Chromium stories and 13 affected typechecks passed. Checked phone, desktop, reduced motion and built server output. |
