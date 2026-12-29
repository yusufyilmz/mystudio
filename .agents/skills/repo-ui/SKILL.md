---
name: repo-ui
description: "Use when changing a shared UI library itself, such as a control, token, theme or section that every app gets, building app layouts and editors, or reviewing an interface in the browser or Storybook. To use an existing @mystudio/ui component or fix styles or a theme in one app use using-mystudio-ui. For page structure use developing-page."
---

# UI work

If this skill's folder has `references/host.md`, read it for this repository's paths, commands and extra rules.

Find the closest composition with `pnpm --silent exec devtools --ai lookup Button --limit 1 --max-tokens 1000`. Replace `Button` with the target export. Confirm props and imports in the package manifest and source.

## Build or change UI

Before visual edits, check the approved design and affected states in [DESIGN.md](../../../DESIGN.md) and complete the Storybook prerequisites in `AGENTS.md`. For work inside Figma, start with `design-review`.

For a Figma target, check edit scope and use `design-implementation`. Run `pnpm exec devtools --ai figma inspect` for the node and `figma tsx --explain` for implementation. Reuse matching evidence from the same revision. Check the proposed composition against the public API, a story and a real caller.

- Keep portable components in the shared UI package. The app supplies data, navigation, routes and callbacks. Preserve props, variants and type exports.
- Keep contracts, variants and CSS beside the component, following the pattern of its folder. Centralize tokens and resets. Update `DESIGN.md` for changed sizes, variants or paths.
- For new public subpaths, update the barrel, then run the export and catalog generators and their checks.

Run lint, typecheck and affected tests for the owner, following the verification gates in `AGENTS.md`. For visual changes, exercise the affected stories and [review the rendered result](#review-in-the-browser) in light, dark and an alternate theme.

## Shared artwork and page layouts

- Keep visual settings in `BackgroundOptions`. `Card` and `Background` take them directly. A page takes the same object through `background`. Keep HTML attributes, children and scroll controls out of the fixed backdrop.
- Resolve presets and draw shared layers in one place. A `composition` supplies `effect`, `lighting`, `surface` and `borderEffect`. A local override changes only its own layer. Test both omission and explicit `"none"`. Verify that provider defaults reach a nested background while an ordinary card stays plain.
- Keep information cards static. A button inside a card does not make the entire card actionable. For a single link, test `asChild` with artwork, a keyboard focus ring and no nested controls. Use `interaction="lift"` only on an actionable card.
- Share document settings and rendering through `PageShell`. `PageLayout` combines the document and frame. Routes with different headers can mount `PageFrame` inside one root shell. `PageMain` is a content column.
- Share `ForegroundOptions` across `PageLayout`, `PageFrame` and `Background`. Group `pointerCircle`, `celebration` and the three scroll controls in `foreground`. Use `LocalForeground` for the ring and confetti inside `Card` and `Background`. Card accepts only those two effects. Test `asChild` and `allowOverflow`. Render scroll controls beside the background so they stay outside the clipping boundary. Keep `scrollVariant` separate and `navigator` on the frame.
- Render document `structuredData` through `JsonLd` with `preserveContext` in `PageShell`. Test objects, arrays, escaped `<` and script omission in `embed` mode. Keep schema choices in the app and React context in `PageProviders`.
- Check the installed public types before changing a caller. Keep stored document names at the data boundary and translate them when rendering. Cover old saved examples when changing the API.

## Review in the browser

Run the [rendered review](references/rendered-review.md). Use `design-review` only for work inside Figma. Approved Figma masters govern appearance and React governs behavior. Compare the colocated story with the app at desktop and narrow widths. For global styles or providers, check every app surface they reach.

Check keyboard access, visible focus, accessible names and reduced motion. For media, verify the plain fallback, readable text, pause controls and validated embed URLs.
