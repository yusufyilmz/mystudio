# Design review and handoff

Match the same component, surface and interaction state. For current design decisions start with the [design guide](../../DESIGN.md). Check the [review scope](README.md#choose-the-review-scope) before starting a package audit.

## Review preparation

### AI lookup guide

From the repository root, search once and use a result ID to retrieve the complete section with its prerequisites.

```sh
pnpm --silent lookup "card" --limit 2
pnpm --silent lookup "<result-id>" --max-tokens 4000
```

The [lookup CLI](../../public-packages/devtools/README.md#token-bounded-repository-lookup) returns one JSON response across sources. Add `--package @mystudio/ui` or `--package @internal/pageforge` for package-specific guides and exports. Keep the query and filters when following a cursor. Increase the budget if a section is too large.

#### Look up a record

Search the [Figma family register](../../public-packages/ui/docs/figma/ui-migration-register.csv) by master ID, family or source path. The result can include the guide itself. Select the entry from `ui-migration-register.csv` and use its `ledger:` ID to read the full row. Inspect the live master for individual variants.

```sh
pnpm --silent lookup "118:1103" --package @mystudio/ui --limit 4 --max-tokens 4000
pnpm --silent lookup "<record-id>" --max-tokens 4000
```

Check screens and templates on the [live Figma pages](#figma-library). Start with [CLI inspection](../../.agents/skills/design-review/references/figma-craft.md#inspect). Use the [Plugin API](../../public-packages/devtools/mystudio/design-library/design-library.md#look-up-one-variable-or-frame) for missing layer values and bindings.

### Design principles and sources of truth

| Decision | Check |
| --- | --- |
| What should it look like? | The approved master and the Notion task linked in its [register row](../../public-packages/ui/docs/figma/ui-migration-register.csv). |
| How does it behave? | The component, tests and [Storybook](http://localhost:6006/) interactions in the active theme. |
| Which values can change? | The [semantic tokens](../../public-packages/ui/src/styles/tokens/index.css), [appearance options](../../public-packages/ui/src/theme/variables/options.ts) and [theme presets](../../public-packages/ui/src/theme/variables/presets.ts). |
| Where does saved content belong? | The [PageForge section contract](../../packages/pageforge/docs/section-contract.md) and [app integration guide](../reference/shared-packages.md#mystudio-integration). |

## Interaction states

Show focus, pending work, errors and recovery. Keep actions reachable by keyboard and touch. Respect reduced motion and preserve edits when a save fails.

### Responsive, accessibility and interaction rules

#### Responsive layout and density

Use existing breakpoints and available CSS variables as the source of truth. For new compositions, target:

| Width | Gutters | Layout |
| --- | --- | --- |
| 320–639px | 16px | One-column content; horizontal tabs scroll with visible affordance; drawers for long navigation |
| 640–1023px | 24px | Flexible two-column cards where readable; editors switch between stacked/toggleable preview |
| 1024–1279px | 32px | Side navigation + workspace, bounded content |
| >=1280px | 40px | Limit reading/content width to ~1200–1280px; avoid infinitely stretched text |

Maintain the existing **4px base scale and Compact / Comfortable / Spacious presets**; do not replace them with an incompatible 8px-only spacing model. Composition gaps should generally use multiples of 8px, with 4px for small icon/label alignment. Desktop marketing sections may use the existing 56px published-section rhythm. Prefer 44px usable touch targets for primary mobile interactions; the 24–36px [compact controls](component-recipes.md#button) remain appropriate in dense desktop toolbars when their tap targets are enlarged on touch layouts. Use tabular numerals for hours, workout reps, prices and analytics.

Image handling: avatar 1:1, portfolio/feature preview 16:9 or contained original ratio, card preview 4:3 or 16:9 consistently within its grid; never stretch or crop screenshots to the point that their UI becomes misleading. Reserve media height before loading. Do not show blurred private screenshots in public gallery cards.

#### Motion and interaction language

The established quiet 150ms hover transition and 200ms dialog animation remain the default. **Framer Motion is already a workspace dependency**, but is optional per screen. Use motion sparingly:

- Card hover: static cards have no interaction-driven lift. `interaction="lift"` uses the active motion recipe for movement, strengthens the border on fine-pointer hover and uses `shadow-lg`. Keep nested buttons independently reachable and avoid combined hover effects that obscure labels.
- Section entrance: opacity + 8–12px translation over 220–320ms, once when relevant; no page-wide cascade of dozens of animated controls.
- Dialogs/drawers: focus trapped and restored; no animation that delays interaction. Keyboard Escape closes dismissible overlays.
- Theme switching: no flash of incorrect appearance across route changes; changing palette must not silently reset density or radius settings.
- Calendar/task interactions: direct and predictable drag/drop indicators; completion status is readable without relying on bounce, confetti or color alone.
- Under `prefers-reduced-motion: reduce`: remove decorative transforms, parallax, scroll reveals and autoplay; preserve clear instantaneous state changes. On touch devices, never hide a mandatory action behind hover.

Use the [semantic color pairs](../../DESIGN.md#colors) for the active surface. WCAG AA contrast targets: 4.5:1 for normal text, 3:1 for large text and relevant non-text UI boundaries. Keyboard focus must be visible on both dark studio and light component canvas, ideally using the established outline/ring tokens. Preserve zoom usability at 200%, including dialogs and mobile navigation.

#### Theme and state matrix

Test these as _independent_ dimensions: interface theme (for example Platform, Studio or Paper), mode (light/dark/system), brand palette (`data-brand`), density, radius/text scales, and published portfolio RGB theme (`data-portfolio-theme`). Do not overwrite publication-specific palettes via the editor's component theme. Read [Tailwind and theme reference](../../public-packages/ui/docs/styling.md) and [shared token entry](../../public-packages/ui/src/styles/tokens/index.css) before editing the token pipeline.

Every major block must define:

| State | Expected treatment |
| --- | --- |
| Loading | Skeleton matches final text/media geometry and reserves space |
| Empty | Useful explanation, clear action if allowed, no fabricated sample records |
| Error | Error message + safe retry while preserving user edits |
| Permission denied | Explicit sign-in/access state, without private data fallback |
| Saving/processing | Non-duplicating action, disabled only as needed, status announced |
| Success | Confirmed result and clear next action, not an optimistic promise |
| Offline/notification unavailable | Honest fallback and recovery instructions |

For authentication, billing, AI and saved tasks, **visual polish must not change behavior**: keep the server as authority for access, published snapshots, subscriptions, revisions, and ownership. Do not make disabled integrations look available.

#### Component ownership and reuse

1. Keep reusable controls and section primitives in [UI](../../public-packages/ui/README.md). UI has no workspace dependencies. Pass labels, routes, state and callbacks through its public API.
2. Keep builders, templates and published portfolio rendering in [PageForge](../../packages/pageforge/README.md). Put MyStudio screen composition and server bindings in the app's [screens](../../apps/devstudio/src/features) and [server bindings](../../apps/devstudio/src/lib).
3. Cover reusable controls with [Storybook interactions](../../public-packages/ui/docs/storybook.md) using fictional data. Include a realistic composition and test the same behavior in the host.

### Figma governance and visual acceptance

#### Figma design governance

1. Approved Figma masters define visual appearance. React defines shipped behavior.
2. Reuse shared components and keep their master IDs and editable properties. Never detach a shared component to restyle it.
3. Mark every design as **approved** or **proposal**. Only approved designs drive implementation.
4. Verify desktop, tablet and mobile layouts in Light, Dark and one alternate theme.
5. Never duplicate shared UI components inside section or template libraries. Import the shared master.
6. Track visual approval, React parity and Code Connect publication as three independent states.

Record differences in the [owning review](#active-ui-plans) when authorized. Preserve approved compositions and existing dependencies. Keep review-only work read-only, including mode changes and test frames. [Protect shared work](../../.agents/skills/design-review/SKILL.md#protect-shared-work) before edits.

#### Library organization

Place each family directly under its category. Group the canonical master or set with linked Light and Dark specimens at identical content, state and width. Separate supplementary QA and label simulations. Use two columns for wide examples, three for mixed families or four for compact controls where they fit. Wrap or stack wider groups. Fit outer documentation frames to content plus consistent padding. Inspect neighboring bounds at normal zoom.

Preserve intrinsic dimensions, meaningful responsive widths, master and variant IDs, keys, overrides, bindings and prototype destinations. Count family-owned bindings separately from inherited values, overrides and intentional exceptions. Inspect compositions even when a page has zero local masters.

#### Visual acceptance checklist

For changes to prominent screens, capture and review **375×812 mobile, 768×1024 tablet and 1440×900 desktop**. Include light/dark foundation states; for published portfolios, test light/dark user-selected portfolio themes; include one alternate brand, text scaling and Compact/Spacious density. Check 320px widths and 200% text zoom.

- No horizontal page overflow, clipped headings or scroll-locked dialogs.
- Header, primary CTA, information hierarchy and forms readable without hover.
- Screenshot/preview media displays at stable aspect ratios without layout shift.
- [Measure contrast](../../.agents/skills/design-review/references/visual-quality.md#measure-legibility) after compositing at the weakest point behind text or icons across crops and states. Compare unrounded ratios with the [contrast targets](#motion-and-interaction-language).
- Verify keyboard order, visible focus and return, accessible names, touch targets, reduced motion and long localized text. Activate nested controls with decorative effects enabled to catch blocked hits.
- Compare hierarchy, type, spacing, imagery and depth with an approved example at actual size. A correct binding count cannot clear a visual regression.
- Calendar chronological ordering and task controls remain usable on touch.
- Loading, empty, failure, disabled and permission states have coherent visual output.
- Authentication, private-profile visibility, persisted preferences, billing and state revisions remain unchanged by visual-only work.
- Follow the [verification gates](../../AGENTS.md#verification-gates) for the affected surface and record any checks that still need review.

### Known gaps

Check [open foundation gaps](december-2026-handoff.md#open-gaps) and [Storybook QA](../../public-packages/ui/docs/storybook.md) for known differences. Verify rendered contrast and live associations separately.

## UI review

For a full Figma review, follow the [family workflow](../../.agents/skills/design-review/workflows/component-review.md) and report [one decision per family](../../.agents/skills/design-review/SKILL.md#finish). For a page or section, check the [composition and responsive examples](../../.agents/skills/design-review/workflows/page-art-direction.md#compose-one-frame). Before changing a shared master, verify [who inherits the change and how to recover](../../.agents/skills/design-review/SKILL.md#protect-shared-work).

Review a single family or composition at a time. Start with the [existing master](#look-up-a-record) and compare the same states in its story and a real consumer. Follow the [visual acceptance checklist](#visual-acceptance-checklist) for page changes.

### Figma library

[Open MyStudio in Figma](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/MyStudio).

| Figma page | Review scope |
| --- | --- |
| [DevStudio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=753-10874) | Private [Home Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20010), Calendar, Jobs, Fitness and Reviews. |
| [DevPortfolio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57982) | Onboarding, [Portfolio Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20020), [CV Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20021) and publishing. |
| [PageForge](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57985) | [Templates](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20025), [Create Website](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20026), [Page Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20029), [Preview & Publish](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20030) and [Published Website](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20031). |
| [Mezatonline](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4355-24128) | Marketplace, [Auctions](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20033), moderation and [Live Auctions](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20037). Track design and implementation on its own board. |
| [Shared Packages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041) | [Foundations](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20039), [Components](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20040), [Assets](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20041), [Sections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20042) and [Section Builder](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5751-272182). |

For shared designs, review [Effects & Motion](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-3733), [Scheduling & Planning](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-52035), [Socials](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-26828), [Editors & Customizers](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-72399) and [Chat & AI](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-52061) in Shared Packages.

Confirm live page names, master IDs and approved variants before editing.

Use the [design review mode guide](../../.agents/skills/design-review/SKILL.md#choose-a-mode) for the authorized scope. [Notion](https://app.notion.com/p/43131f7bdb5681de8a07e2d7fa3dfa8f) tracks dependencies and status. Follow the [page review order](#page-review-order) after Sections.

### Page review order

After the [Sections checks](../../docs/plans/2026-12-12-ui-sections.md), trace one Engineer portfolio through the public page, preview, editor and creation flow. Use the [Figma library](#figma-library) for the current designs.

For P1B.5–10, review the homepage, [platform pages](https://app.notion.com/p/5cc31f7bdb56828d806b81a055a07fc1?v=43131f7bdb5681cb953f000cb6909bde), [user sites](https://app.notion.com/p/5cc31f7bdb56828d806b81a055a07fc1?v=43131f7bdb5681a0a939000c4a5db396), templates, user apps and finally the organization of the five Figma pages. Check template previews and starters before guided creation. Record each result on its owning task.

### Editor selection

A page contains ordered layout groups. The page sets defaults, the group arranges sections and controls gaps, and columns own ratios and stacking order. A placement controls visibility and local overrides. The section editor owns the content. Zoom, preview size and open panels affect the editor view only.

See the [archived design reference](https://app.notion.com/p/44431f7bdb56812d8561f6767d8a2c59) for examples and the [builder plan](../../docs/plans/2026-12-24-easy-builder-and-ai.md) for current work.

### Figma UI handoff

When building from a node, [inspect and generate a draft](../../.agents/skills/design-implementation/workflows/build-from-figma.md#inspect-and-generate) from one capture. Verify suggested props, variants and slots against the installed UI package.

For published changes start with [release comparison](../../.agents/skills/design-implementation/workflows/compare-and-sync.md#published-releases) and [`pnpm figma:diff`](../../public-packages/devtools/README.md#figma-release-comparison). Confirm both version IDs and scope. Even an empty master diff requires separate variable evidence for that pair. Mark missing release evidence **Not verified**.

Use [design and code review](../../.agents/skills/design-implementation/workflows/compare-and-sync.md#match-the-same-experience) to separate shared token changes from component differences. Report where code is better and where behavior or structure diverges substantially. Both may apply. Its approved follow-up retained the searchable picker, one System and Page default reset, the readable Footer and the selected card's border and badge.

Before resizing a component, [match its variant and parent width](../../public-packages/devtools/mystudio/design-library/design-library.md#match-the-story-to-the-reference). The 20 December local replay resolved all 11 differences against the 12 December sample by correcting Storybook fixtures. The compact Button and Studio primary keep their distinct sizes. The mobile Cover fits its parent. Check [sidebar focus and phone layouts](../testing/manual-testing.md#ui-design-library-pilot) separately from frame dimensions.

Start with the [current Figma index](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1840-903). Reuse an earlier review only when its master, dependencies and reviewed states still match.

1. Find the master ID in the [family register](#look-up-a-record) or the [owning plan](#active-ui-plans). Check the live variants and shared dependencies.
2. Compare the [public React export](../../public-packages/ui/package.json) in [Storybook](http://localhost:6006/) with the same content, width, theme and state. Use [the shared audit](#ui-review) for effects, motion and accessibility.
3. When authorized, update the existing family record or owning task with the master link, reviewed scope, source, story and remaining gaps. Keep design approval, browser evidence and [Code Connect status](../../public-packages/ui/docs/storybook.md#code-connect-migration) separate.

Keep the [family register](../../public-packages/ui/docs/figma/ui-migration-register.csv) and [Storybook guide](../../public-packages/ui/docs/storybook.md#register-and-id-verification) with the UI package. Record results with the component owner. Publication requires explicit authorization.

### Active UI plans

Choose the plan that owns the master. Use the [same checklist](#execution-checklist) for every plan. Each plan tracks its own progress and links to the existing Notion tasks.

| Plan | Scope |
| --- | --- |
| [Design Library](../../docs/plans/2026-12-12-ui-design-library.md) | Shared foundations, controls, effects, assets and reusable components |
| [Sections](../../docs/plans/2026-12-12-ui-sections.md) | Structure, compositions, templates and Section Builder handoff |
| [Editors & Customizers](../../docs/plans/2026-12-12-ui-editors.md) | Appearance, layout choices, outline, canvas, inspectors and builder integration |
| [Socials](../../docs/plans/2026-12-12-ui-socials.md) | Activity, comments, reactions, notifications and messages |

Track the remaining [UI 6 Figma migration](https://app.notion.com/p/44431f7bdb5681dab537e8bffdd5152f) and [DTCG adoption](https://app.notion.com/p/44431f7bdb5681bc93ccdd5186256631) checks on [UI-FIGMA-DTCG](https://app.notion.com/p/44531f7bdb56816e9163e0e3c258938d). Recheck the audited package version and Figma revision before using earlier results.

#### Shared UI theme audit

Use the [phase register](ui-theme-audit-plan.md#phase-register) for audit status and evidence. Update [DESIGN.md](../../DESIGN.md) only when a verified design rule changes. Follow the [generator guide](../../public-packages/devtools/README.md#designmd-values) for CSS and role changes.

#### Completed local reviews

- [Chat and AI](../testing/manual-testing.md#ui-chat) tracks Storybook and Dev Mode follow-up for [UIV2-033](https://app.notion.com/p/43131f7bdb5681d9a649eb10336205f2) and [UIV2-034](https://app.notion.com/p/43131f7bdb5681c5949bf01a202a173b).
- [Planning](../testing/manual-testing.md#ui-planning) covers calendar and board checks for [UIV2-029](https://app.notion.com/p/43131f7bdb5681c899bdc722554e8e2a) and [UIV2-030](https://app.notion.com/p/43131f7bdb56813b83f9d9fc2837925a).
- [Homepage](../testing/manual-testing.md#home) covers the app composition and its reusable UI controls.

### Scope and reuse

1. Record the task, owner, baseline revision, page and node IDs, allowed edits and exclusions. For a review, collect evidence only. For a Figma or React change, edit the requested side and report differences on the other. For paired work, verify each independently.
2. Check the [Design Library](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041) by purpose, aliases and properties. Compare each visible part with the [catalog](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index), exports, story, tests and actual consumer. Record the master and variant IDs, public import or parent slot, decision and reason. Reuse a variant or compose existing primitives before adding a new contract.
3. Preserve IDs, keys, swaps, properties, overrides, prototype links and reference specimens. Check icon size, stroke, contrast and accessibility on the parent. Keep decorative icons hidden from assistive technology. Report missing states or slots to the owner.
4. For parallel reviews, use one owner per folder and coordinate sequential Figma calls. Follow [checkout and Storybook rules](../../AGENTS.md) for implementation. Keep publication separate from verification.

Give the visible surface its shared elevation and keep embedded content flat. CatalogCard uses the Card surface, Media raises its standalone frame, and the ChatStarters group lets each item own its elevation. Keep the approved `md` exception for MultilineInput and the `sm` minimum for raised tabs. The [layer comparisons](ui-theme-audit-plan.md#manual-elevation-leads) record their Figma values.

Forward the nearest scope attributes to the actual portal surface. SelectContent and the Toast viewport read the same scope as other shared overlays. For an embedded sign-in preview, wrap the screen in `<ThemeScopeProvider appearance={{ animation: "none" }}>` to suppress the decorative entrance and its delay. HeroSurface and Carousel stop automatic activity when their scope opts out and retain direct controls.

Use the shared anchored entrance for tooltips. Closed tooltips unmount immediately so Escape can close their containing popover and return focus. Exercise that sequence in the [Notifications interaction story](../../public-packages/ui/src/socials/notifications/Notifications.stories.tsx).

Use shared Carousel commands and the autoplay toggle when a composed carousel starts automatically. Pause live position announcements while it glides and keep pagination hit areas at least 24px wide and high. Keep plain section item cards static and let buttons and links inside them own their interactions.

| Design Library layer | React folder under `public-packages/ui/src` | Check first |
| --- | --- | --- |
| [Overlays](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-118844) | `overlays` | Menu, dialog and panel surfaces, clipping and keyboard focus |
| [Layout](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-118854) | `layout` | Density, responsive gaps, raised surfaces and resize handles |
| [Feedback](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-118849) | `feedback` | Floating toast versus inline feedback, contrast and motion |
| [Display & Media](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-118864) | `displays` | Media and player frames, nested elevation, Lightbox navigation, density and overflow |
| [Collections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3374-22068) | `collections` | Folder tabs and sheets, unclipped Masonry card shadows |

### Capture the baseline

For details missing from `figma inspect` and `figma tokens`, use the [extraction workflow](../../public-packages/devtools/mystudio/design-library/design-library.md#run-a-category-check). For example, `node public-packages/devtools/mystudio/design-library/figma-design-library.mjs --effects "Overlays"` emits a script to run with `use_figma`. Use `--page` for another page and narrow large reads by family, variant and layer range. Check for truncation. Inspect standalone layers and overrides outside the extractor's master inventory separately.

Capture before screenshots and exact layer values for each affected set or standalone component. Record the state, content, width, mode IDs, variable aliases, style IDs, instance scale, overrides, visible and hidden children, layer order, Auto Layout, fill/hug/fixed sizing, constraints and clipping. Compare the same fixture in Storybook when applicable. Mark unavailable evidence **Not verified**.

Pilot one representative family with a nested surface and meaningful states. Verify the pilot before expanding to related families. Review shared primitives before their consumers, then compositions, compatibility cases and a fresh scan of the original scope.

### Compare Figma bindings with the active theme

For a package-wide theme audit, review the [design guidance and phase register](#shared-ui-theme-audit) at the end of each phase before starting the next one.

Inspect existing modes on a frame in [Foundations](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-3723). In an authorized test scope, apply a local mode and clear it to verify inheritance from the parent.

| Figma control | Choices | CSS |
| --- | --- | --- |
| Theme | Platform, Studio, Paper, Graphite, Bloom, Gloom, Ink, Dune, Harbor or More | `data-theme` selects a named theme. More opens the second collection in Figma. |
| Theme / More | Minimal, Business, Ecommerce, Restaurant, SaaS, Fitness, Editorial, Winter or Royal Indigo | Use the selected theme’s key. Check [implementation status](theme-reference.md#shared-interface-themes-in-figma) for Winter and Royal Indigo. |
| Mode | Light or Dark | `data-mode` |
| Brand | Default follows the theme. A color overrides primary, primary foreground and ring. | Omit `data-brand` for Default |
| Shadow | Soft by default, None, Medium or Strong | `data-shadow` |
| Radius | Base, Square, Small, Rounded or Pill | `data-radius` |
| Spacing | Comfortable, Compact or Spacious | `data-spacing` |

Use a [scoped Figma lookup](../../public-packages/devtools/mystudio/design-library/design-library.md#look-up-one-variable-or-frame) for each relevant layer's collection, variable ID, alias chain, mode and WEB binding. Compare the resolved value with the [theme sources](../../public-packages/ui/src/styles/tokens/index.css) and actual computed style. Verify the default, an inherited value, a local override and its removal.

Record the latest saved Figma version ID when comparing exported mode values. If the read only exposes the editable file, record its file and node IDs and read date as editable evidence. Keep unpaired code and design entries visible alongside equal-value aliases and normalized units. [DTCG comparison evidence](https://app.notion.com/p/44431f7bdb5681bc93ccdd5186256631)

For themed Footer variants, measure the painted surface with heading, body, link and muted text colors. The latest editable Footer master binds its fill to `Mode/card` (`116:798`). Royal Indigo Light uses `var(--card)` for the Footer surface, including when nested within a dark scope. Chromium measured 8.24:1 for headings, 17.49:1 for body text and a primary link, and 6.42:1 for muted text. [Theme audit evidence](ui-theme-audit-plan.md#continuation-on-091a8c03b)

The document RGB fallback has lower specificity than named light-theme selectors. For example, `data-mode="light" data-theme="minimal"` on the document uses the Minimal background channels, just as a scoped Minimal preview does. Resolve Brand replacement and Theme overrides in separate probes. A component recipe such as floating glass needs its recipe attribute before its local variables have values. Figma's opacity wrappers carry a color alias and an opacity percentage. Preserve that alpha when comparing the resolved color.

| Area | Figma checks | Theme and browser checks |
| --- | --- | --- |
| Colour | Select the palette with Theme and, when needed, Theme / More. Use Mode for Light or Dark and Brand for the primary and focus colors. Check text, fills, strokes, icons and gradient stops. | `data-theme`, `data-mode`, `data-brand`, `data-accent`, `data-portfolio-theme` and applicable surface or companion settings. Pair `background`, `card`, `popover`, `primary` and `muted` with their correct foregrounds. Check `border`, `input`, `ring` and status roles. |
| Typography | Inspect mixed ranges separately. Check text styles, family, weight, size, line height, letter spacing and root scale. | `data-font`, `data-font-size`, `data-scale`, `data-weight`, `data-line-height`, `data-tracking`. Check `--font-*`, `--text-*`, `--tracking`, wrapping, truncation, baseline and intentional display type. |
| Layout | Spacing on horizontal and vertical padding, gaps, rows, grids and responsive groups. Inspect negative offsets and zero gaps. | `data-spacing`, `data-container-size` (preference `container`), min/max width, wrapping, stacking and overflow. Test the actual parent width as well as the viewport. |
| Corners and outlines | Radius per corner and Border / Width per side. Preserve asymmetric corners, pills, circles, image masks, fixed strokes and borderless states. | `data-radius` → `--radius-scale`, `--radius-*`. `data-border` → `--border-width`. Check inside strokes and focus outlines independently. |
| Surface | Shadow, Effects / Backdrop blur, Effects / Perspective and Opacity / Level. Check gradient direction, transparency and blending. | `data-shadow` → `--shadow-level`, `data-blur` → `--blur-level`, `data-opacity` → `--opacity-level`, `data-perspective` → `--perspective`. Check `data-gradient` separately from decorative gradient inputs. |

Preserve paint opacity, visibility, blend mode and masks. After using `setBoundVariableForPaint`, read the resolved paint in both modes. Keep the original paint if its alpha changes. Check instance scaling against the intended size before editing it. Read computed RGB with alpha at one, then compare alpha separately to avoid rounding errors.

Use the [UI appearance model](../../public-packages/ui/src/theme/variables/options.ts), [controls](../../public-packages/ui/src/theme/appearance/index.ts) and [scope stories](../../public-packages/ui/src/theme/providers/theme-scope/ThemeScopeProvider.stories.tsx) to check nested previews. For portalled content, read `useThemeScope()`. Verify the document, sibling previews and saved preferences stay unchanged. Compare a default, inherited value, local override and reset.

### Tokens and effects in code

Follow [token ownership and precedence](../../public-packages/ui/docs/styling.md#token-ownership-and-precedence). Use [artwork defaults](../../public-packages/ui/src/styles/tokens/effects/artwork.css) for themed paint, timing and texture. Keep coordinates, geometry and keyframes in the renderer. Resolve derived colors at the consuming element. Pair optional palette roles with a semantic fallback at the point of use.

The timing scale's `--easing-emphasized` has no overshoot. The existing `data-ease="emphasized"` preference and JavaScript `motionEasings.emphasized` retain the historical overshoot through `--easing-bouncy`. Keep these two meanings separate.

- Match type, line height, radius and [spacing](theme-reference.md#spacing-conversions) to the active scope. Keep deliberate geometry where no token matches. Document exceptions. Use semantic pairs for surfaces and text, and distinct roles for inputs, borders, focus and status.
- Trace a [recipe](theme-reference.md#effects-and-motion-variables) from the component to the active attribute, pseudo-element and computed value. Compare `data-effect-<suffix>` with `--effect-<suffix>`. Use [Effect intensity](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3855-39255) for preset names and [Effects & Motion](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-3733) for examples. Verify the actual variable binding on the consumer.
- Test the 40 intensity inputs separately from the six motion accessibility settings. Verify omitted, zero, explicit and reset values. Omission inherits. `none` selects the undecorated preset. Preserve units and the `"0"` and `"1"` switches. Verify preset fallback without typed CSS `attr()`.
- Check [elevation](theme-reference.md#which-components-need-a-shadow), focus rings, glows and directional panel shadows independently. Inspect clipping and layer order.

Dark utilities restart at each named dark scope and stop at its next light boundary in browsers that support CSS `@scope`. The selector fallback provides the original light-inside-dark behavior. A nested `data-perspective="dramatic"` supplies 1200px to descendant tilt stages even when intensity is inherited. An explicit effect perspective can still override it. The cursor spotlight reads the computed pointer permission before following the mouse.

In the Chromium pilot a Balanced glow painted 20px blur by default, 8px after the override and 20px after removal. With typed attribute rules removed, the React writer's inline fallback produced the same 8px shadow. Subtle lift moved the focused link 2px in 150ms. Reduced motion kept the link still despite a nested opt-in, and a touch context kept pointer effects off.

### Additional theme values

Figma WEB bindings describe the connection to code. Verify the [13 shared recipe values](theme-reference.md#shared-recipe-values) separately from editable preferences. Trace the relevant recipe through these variables.

| Source | Values to trace |
| --- | --- |
| Effects / Surfaces | `--floating-glass-*` including highlight and shadow layers, `--button-glow-*`, `--background-pattern-dot-*`, `--background-pattern-grid-spacing`, `--background-pattern-line-width`, `--background-effect-wash-duration`, `--text-gradient-duration`, `--marquee-duration`, `--crossfade-duration` |
| Effects / Background effect, Background image, Lighting and Mask | `--background-effect-tint`, `--background-effect-tint-soft`, `--background-effect-tint-fade`, `--background-effect-detail`, `--background-image-opacity`, `--background-image-duration`, `--lighting-strength`, `--lighting-falloff`, `--mask-solid`, `--mask-clear` |
| Motion / Timing scale and Easing preference | `--transition-fast`, `--transition-base`, `--transition-medium`, `--transition-smooth`, `--transition-slow` (150, 200, 300, 400, 500ms), `--easing-standard`, `data-ease` and `--ease-in-out` |
| Motion / Transition preference and Animation preference | `data-transition`, `--transition-duration`, `--transition-ease`, `--motion-scale` for functional motion. `data-animation`, `--anim-speed`, `--anim-ease`, `--motion-decor` for decoration. The transform scale `--effect-motion-scale` serves a different purpose. |

### Effects in Figma

Inspect inherited effects, instance overrides and the full stack of drop shadows, inner shadows, blur, glow and lighting. For raw effects without `effectStyleId`, compare type, color, alpha, offset, blur, spread, blend mode, visibility and order.

Match the whole stack to an existing shadow, directional panel or background blur style. Preserve gradients, masks, overlays, patterns, shaders and textures. Record missing composite styles and unsupported fields. Leave proposed effects separate. Check the style’s own bindings in every relevant mode, including None. Record intentional React differences for Navigation, Calendar and VideoPlayer.

### Verify interaction and motion

Prefer native reactions on the canonical component. Label any linked simulation and explain the limitation. Record saved configuration, actual prototype playback and runtime behavior separately.

Follow prototype triggers to their destination variants. Inspect Smart Animate, native tracks and keyframes using the [handoff workflow](../../public-packages/devtools/mystudio/design-library/design-library.md#handoff-and-comparison). Record which properties change, trigger, delay, duration, easing or spring, stagger, playback limits and loop. Check hover, focus-visible, press, selected, disabled, loading, enter, exit, disclosure, drag and scroll where supported. Preserve intentional motion and report missing states separately.

Trace `data-hover`, `data-pointer`, `data-motion`, `data-reveal`, `data-parallax`, `data-text-effect`, `data-transition-effect` and `data-marquee` to active handlers or CSS. Inspect computed transforms, opacity and layout during playback with `getAnimations()`. Verify reduced motion, disabled transitions, disabled animations and `data-effect-allow-motion="0"` independently, including nested overrides. Content must remain visible and usable. Check keyboard alternatives, touch without hover, dismissal, focus return and pause or stop controls for continuous movement.

### Visual verification and checks

Compare the same content, assets, fonts, state and component width before and after the change. Include both a standalone story and a composed example.

| Axis | Coverage |
| --- | --- |
| Colour and brand | Platform Light and Dark. Check Sand, Violet and Copper where supported, plus any product-specific theme. |
| Responsive layout | Reference dimensions, 1440, 768 and 375px where available, then the narrowest supported container. Try long translated text, empty and overflowing content. |
| Density and geometry | Compact, Comfortable, Spacious. Check type scale, border, radius, hit targets, wrapping, masks and overflow. |
| Depth and material | None, Soft, Medium, Strong shadow strength. Check backdrop blur and opacity separately, including zero and the strongest supported value. |
| Decoration | None, Subtle, Balanced, Expressive intensity. Check contrast and focus with all decoration disabled. |
| Interaction | Keyboard, fine pointer and touch. Full and reduced motion. Check focus order, accessible names, non-colour cues and action feedback. |

For code changes, reproduce a discrepancy with a focused story or test. Recheck the public API, accessibility and consuming screen after the fix. Replace `<folder>` with the affected family.

```sh
pnpm exec vitest run --project @mystudio/ui public-packages/ui/src/<folder>
(cd public-packages/ui && pnpm exec tsc --noEmit -p .)
pnpm exec biome check public-packages/ui/src/<folder>
pnpm test:storybook public-packages/ui/src/<folder>
pnpm check:ui-effects
pnpm verify
pnpm --filter storybook-app build-storybook:ui
```

`pnpm check:ui-effects` compares components against a [fixed baseline](../../.config/ui-effects-component-baseline.json). Investigate flags against the owning surface before changing styles.

For the Storybook CLI, run `npx storybook tools test run <story-files>` from `apps/storybook-app`. Include focused states and `AllVariants`. Investigate [effect snapshot flags](../../public-packages/devtools/mystudio/design-library/design-library.md#refresh-the-effects-audit-for-this-page) against the actual owner. For mapping changes follow [Code Connect QA](../../public-packages/ui/docs/storybook.md#code-connect-migration). Record local parsing, variant mappings, remote associations, Storybook links and Dev Mode separately. Never infer publication from a local check.

### Batch report

Rescan the same IDs and layers after any changes. Count each affected property or layer once per finding using the same scope before and after. Use **Not run**, **Blocked** or **N/A** with a reason where a measurement is unavailable. Reserve zero for a verified absence.

| Compare before and after | Include with each result |
| --- | --- |
| Missing token bindings for color, typography, spacing, radius and strokes | Layer, token ID, mode and measured value |
| Missing, raw, duplicate or incorrect elevation | Visible owner and complete effect stack |
| Blur, gradient, mask, pattern, clipping and layout | Exact width, mode and before/after captures |
| Reuse, overrides, scaled or detached instances | Master and variant IDs, dependency or missing binding |
| Interaction, motion and accessibility | Reproduction steps, result and remaining risk |

Link the task, master and variant IDs, changed node IDs grouped by fix, source paths, public exports, story URLs, before/after captures, measurements and check results. Record preserved exceptions, unresolved dependencies and the next owner. Keep design, React, browser verification and Code Connect statuses independent. Leave blocked work open.

### Execution checklist

- [ ] **P1.1** Confirm scope, permissions, current IDs and ownership.
- [ ] **P1.2** Check the Design Library and public exports for every reusable part. Record decisions and gaps.
- [ ] **P1.3** Capture the inventory, measurements, screenshots and baseline counts.
- [ ] **P2.1** Verify one pilot across bindings, elevation, effects, interactions and modes before expanding.
- [ ] **P2.2** Complete the remaining in-scope families and compositions in dependency order.
- [ ] **P3.1** Repeat the scan and applicable checks. Confirm no unexplained token gaps, broken relationships, clipped effects, duplicated shadows or regressions.
- [ ] **P3.2** Attach evidence, exceptions and remaining work to the owning record. Mark only verified scope complete.
