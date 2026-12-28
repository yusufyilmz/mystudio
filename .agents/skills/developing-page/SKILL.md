---
name: developing-page
description: "Use when adding or restructuring a page, choosing PageState or ViewState for loading, errors, 404s, empty results or custom messages, setting a page width, heading or background, building an app's root layout or AppLayout, configuring PageLayout, PageShell, PageFrame, PageMain, PageProviders or JSON-LD, a site header or footer, adding page effects such as confetti, scroll progress or a mouse glow, or replacing hand-written main and header markup, in Studio, product pages, public sites or another app that uses @mystudio/ui."
---

# Develop a page

Trace the root and every parent layout before adding a wrapper. Use one `PageProviders` for context. Choose one composition from `@mystudio/ui/page-shell` for the active page.

- For shared navigation, render `PageLayout` once at the root. It combines `PageShell` and `PageFrame`.
- For different route frames, render one root `PageShell` and one active `PageFrame` in the route tree. Nested layouts and parallel slots reuse that frame.
- Inside the frame, use the host's content wrapper or `PageMain` only if the parent has not supplied spacing. `PageMain` renders a div. Full-width sections can own their spacing.

## Name the job

Before choosing a layout, write one sentence: who reads this page, what they decide first and what they need to see. That decides what leads and which action is primary.

## Choose the workflow

1. If this skill's folder has `references/host.md`, read it for this repository's page types, layouts and the workflow for each.
2. Without that file, or if no page type there matches, use the [generic page](workflows/generic-page.md) workflow. It works in any app that installs `@mystudio/ui`.

Then open a reference only when the task needs it:

| Task | Read |
| --- | --- |
| Create or change the root layout, `AppLayout`, providers, structured data, header or footer, or look up a `PageLayout` prop | [App layout](references/app-layout.md) |
| Choose a loading, recovery, offline or empty state for a route or part of a page | [Page states](references/app-layout.md#page-states) |
| Add a background, light, scroll, pointer, navigator, confetti or marquee effect | [Backgrounds and effects](references/backgrounds-and-effects.md) |

Find a page component's import and story in the catalog of the `using-mystudio-ui` skill, or in the installed package's types. Take spacing, backgrounds and heading styles from the [design guide](../../../DESIGN.md).

For page chrome, check shared options and existing callers first. Keep routing, labels and session decisions in thin app adapters. Add missing reusable behaviors and variants to the UI package. Style chrome through public props and tokens.

## Who renders what

| Part | Component | Used in |
| --- | --- | --- |
| Document and page frame | `PageProviders` around `PageLayout`, or a root `PageShell` with one `PageFrame` per route | `PageShell` owns the document. `PageFrame` owns the skip link, `main` and effects |
| Header and footer | `header` and `footer` props | Root layout or route layout when they differ by URL |
| Width and spacing | `StudioPage` or `PageMain` | Regular page content |
| `h1`, description, back link, actions | `StudioPage` props or `SectionHeading` | Regular page content |
| Background | `background` takes `BackgroundOptions` | `StudioPage` or `PageMain` for one page, `PageLayout`, `PageShell` or `PageFrame` for a shared backdrop |
| Floating controls and effects | `foreground` takes `ForegroundOptions` for scroll controls, the mouse circle and confetti | `PageLayout` or `PageFrame` for the whole page, `Background` or `SectionBackground` for a panel |
| Section rail and content motion | `navigator` and `scrollVariant` | Direct props on `PageLayout` or `PageFrame` |
| Loading, recovery or a custom message | `PageState` for a localized preset, `ViewState` for custom content | Direct child of the frame for a route, `panel` or `inline` inside a page |
| Document JSON-LD | `structuredData` with the complete object or array | `PageLayout` or `PageShell` |

## Rules for every page

1. One `h1` per page. The shared frame owns the only `main`.
2. Never put `PageLayout`, a site header or a footer inside a page.
3. Pick a named width: `sm` forms, `md` reading, `lg` default, `xl` lists and tables, `2xl` boards and calendars, `full` for full-width sections. Do not write `max-w-*` on the page.
4. Set fixed page artwork once through `background`. Give individual cards their own visual props. Keep working screens plain unless asked. Check text in light and dark.
5. Keep `<header>` for a card, dialog or section that has its own heading below `h1`. It is correct HTML, so do not replace it with `PageHeading`.
6. The route file loads data and checks access. The screen receives data, links, actions and translated text as props.
7. Leave full-screen tools alone, such as an editor or chat. They render no `main` either.

## Finish

Add or update the screen's story, then run the matching checks from the repository's `AGENTS.md`. Check desktop and mobile widths, keyboard focus after "Skip to content" and any changed background in both modes. Then look at the running page and fix what fails:

- One thing leads and the main action is clear at actual size.
- The longest text in every language, empty values and a missing image fit.
- Route fallbacks fill the space between header and footer. Local states leave the surrounding page usable. Long messages and actions stay reachable.
- The next step, back and retry work, and entered values survive.
- The narrow layout is composed on purpose, without sideways scrolling.

Report the result and any check you could not run.
