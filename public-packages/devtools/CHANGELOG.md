# @mystudio/devtools

## 4.0.0

### Major Changes

- fd0bcd5: Run staged checks or affected root scripts with `devtools check --staged` and `devtools check --changed=<ref>`. Push hooks can use the refs supplied by Git.
  
  Replace `devtools pr precommit` and `devtools check --precommit` with `devtools check --staged --fix` in commit hooks. For read-only staged checks, use `devtools check --staged`. Replace `devtools pr prepush` with `devtools check --changed=origin/main <scripts...>` and keep `--hook <remote>` in Git push hooks.

## 3.0.0

### Major Changes

- 0c1e762: Remove `save-tokens` from the shared skill installer. Remove it from install commands, keep session rules in your project's `AGENTS.md` and use `devtools skills install compact-context` for handoffs.

### Minor Changes

- fd0bcd5: Run staged checks or affected root scripts with `devtools check --staged` and `devtools check --changed=<ref>`. Push hooks can use the refs supplied by Git.
- df957eb: Add `--json` and `--ai` output shortcuts to Devtools and use the shorter flags in shared agent guidance. Use `--pretty` for the workspace check scripts.
- df957eb: Include the `@mystudio/figma` plugin for arranging labeled layers, auditing components and design tokens, and previewing bulk name changes.
- df957eb: Add the `@mystudio/figma-to-tsx` plugin for generating React TypeScript from selected layers using the UI package's public components and theme tokens. Import `dist/design/figma/tsx/manifest.json` in Figma Desktop.
- df957eb: Expose dependency-free Git change detection and affected Playwright journey selection through `@mystudio/devtools/ci`. Consumers supply their own feature and spec mappings.
- 0c1e762: Configure design.reference to generate and check theme presets, shadows, borders, effects and animation recipes alongside DESIGN.md.
- 0c1e762: Add agent-facing Figma snapshots, TSX generation, library audits, and reversible layout and archive previews. Ship both Figma plugins with the shared planning and component catalog code.
  
  Guide agents through node inspection, TSX review and safe library previews in the installable design and UI skills.

### Patch Changes

- 0c1e762: Protect published Figma component families during renames, align CLI and editor plan validation, persist archive destinations and paginate plugin reviews. Share file-scoped component mappings and fix TSX generation for glass Cards, nested effects, multiline Inputs and visible paint bindings. Clear generated TSX when the active page changes.
- 0c1e762: Keep per-node effect baselines and exceptions when multiple Code Connect batch entries share a React component. Set each entry's `name` to the previous standalone template basename.

## 2.9.0

### Minor Changes

- dbe7abb: Configure convention rule levels and path ignores by project or workspace. Inspect the active policy and preview exact filename, companion and import changes before applying them. Changed and staged checks account for deleted modules and use the selected snapshot's settings.
- dbe7abb: Add offline DTCG export, validation, comparison and generation commands. Provide the generated effect recipe index through the UI motion entry point.
- dbe7abb: Add a read-only token audit that follows local CSS imports and checks ownership, export paths and required references.
- dbe7abb: Export semantic colors for each configured theme, mode and brand. Compare resolved roles and alias targets with the compiled stylesheet and expose the token resolver for verification tools.

### Patch Changes

- dbe7abb: Keep Devtools check commands compatible while moving their check logic into modules that can be tested independently.

## 2.8.0

### Minor Changes

- 6dcc0b7: Generate typography and motion roles from project settings and CSS. Check nested references, component contrast, section order and local anchors before writing DESIGN.md. Report document budgets on stderr.
- 6dcc0b7: Add shared text, JSON and AI output controls to every Devtools CLI command. Keep existing native report schemas and exit statuses, stream stdout for tools without a report, and highlight terminal JSON without jq.
- 6dcc0b7: Add scope-aware skills inventory export, batch toggles, confirmed removal, and cleanup plans. Add registry discovery and external installation with exact previews. Extend the local dashboard with scope colors, source and agent badges, multi-selection, and shared and external installs. Update the reusable manage-skills skill and command guides.
- 6dcc0b7: Add the portable `manage-skills` skill and `devtools skills install --update`. Refresh enabled shared skills and their catalogs in one command, with `--dry-run` for preview. Keep project notes in `references/host.md` because updates replace edits to bundled files.
  
  Show installed project skills in the local inventory even outside a Git checkout.
- 6dcc0b7: Add `devtools check security-scan` for local checks of credentials, npm publishing settings and GitHub workflow permissions. Limit checks by path or Git changes, emit a redacted JSON report, or opt into a repository dependency audit.
  
  Use `--extended` for Gitleaks, Biome, zizmor and npm pack checks. Add OSV-Scanner with `--osv-offline` or `--osv`. Each repository can define file, dependency and publishing rules in `repo-cli.json`.

### Patch Changes

- 6dcc0b7: Teach the shared create-plan skill to verify archived plans, preserve open tasks and update links before removing local copies.
- 6dcc0b7: Clarify when to use PageLayout or PageShell with PageFrame, prevent nested page landmarks and update PageHeader examples for guests and members.
- 5b16a9b: Sandbox map and video embeds. Keep informational Biome security diagnostics separate from warnings, including in strict scans.
- 6dcc0b7: Add responsive inline groups and native GET search to PageHeader. Add a themed footer surface that uses the current palette's footer colors. Document how host apps can use these options and keep routes, copy and persistence in the app.

## 2.7.1

### Patch Changes

- 7f20fa6: Refactor

## 2.7.0

### Minor Changes

- 7bbbfcd: Browse local skills and agent instructions, toggle files and inspect Claude Code and Codex usage from the browser or terminal.
- 7bbbfcd: Set `supabase.workdir` in repo-cli.json to share one database directory across apps. Setup still writes the host app’s local environment file. Existing projects default to the host directory.

### Patch Changes

- 7bbbfcd: Update the UI and page skills with examples of shared `BackgroundOptions`, static and linked cards, named provider defaults and fixed page artwork. Explain delayed motion and how to swap images with CardContent. Describe catalog media and icon actions. Show shared Button options for links, hover and border effects, and accessible icon sizes. Document how `PageShell` and `PageFrame` share layout responsibilities and how to group floating controls in `foreground` on page frames and local backgrounds. Cover the two foreground effects available on Card. Explain which scroll props stay on the frame and how to preserve supplied JSON-LD.
- 7bbbfcd: Replace `AlertDialog` from `@mystudio/ui/alert-dialog` with `<Dialog variant="alert">` from `@mystudio/ui/dialog`. Use `DialogTrigger`, `DialogContent` and `DialogContentProps`. Omit the old `size="default"` or use `size="md"`. Small alerts still use `size="sm"`.
  
  Pass buttons in the `actions` prop of `DialogContent`. Use `DialogCancel` for Cancel and `DialogClose` for confirmation. Cancel gets initial focus and outside clicks leave the alert open.
  
  The shared UI guide now documents the alert variant.
- ec92947: Update the shared UI skill to recommend the shared glass finish on Button and Card and the `unstyled` flag for custom Button layouts. Document Aurora as a fill effect and Luminous as a shared border effect. Replace Reflective and Shimmer borders with Gradient and Beam in the examples.
- ec92947: Use `Toolbar` from `@mystudio/ui/toolbar` for all three variants. Replace `EditorToolbar` with `<Toolbar variant="editor" ... />` and `PreviewToolbar` with `<Toolbar variant="preview" ... />`. Keep the other props. Existing custom toolbars default to `variant="default"`.
  
  The separate editor and preview toolbar imports have been removed. Import preview types and save statuses from `@mystudio/ui/toolbar`. Use `ToolbarEditorProps`, `ToolbarEditorSize` and `ToolbarPreviewProps` for variant types. Both variants use `data-slot="toolbar"` with `data-variant` set to the variant name.
  
  The default variant accepts `label` and `icon` on the left and `actions` for named icon buttons on the right. Supply `tabs` and `tabsLabel` for a second row. Set `separator` to show a line between the rows. The editor variant supports the same separator above its pages.
  
  The shared UI guide now documents the three variants and their controls.
- 8edd85a: Accept Next.js intercepting route folders, such as `(.)sign-in`, in the conventions check.
- 7bbbfcd: Replace `Chip` from `@mystudio/ui/chip` with `Tag` from `@mystudio/ui/tag` and set `presentation="chip"`. The same selection, focus and removal props apply. Replace `ChipProps` with `Omit<TagProps, "presentation">` for props that callers supply.
  
  Badge and Tag share regular-weight text and compact sizing. Tag buttons no longer cast an inner shadow. A filter shows one focus outline, and tags with two actions keep separate keyboard focus for selection and removal.
  
  The shared UI guide now recommends this Tag presentation for selectable filters.
- 7bbbfcd: Document how pages inherit companion storage and use the shared locale provider for translated controls.
- ec92947: PageHeader now takes one optional `navigation` object. Move `links` to `navigation.items`, `navigationLabel` to `navigation.label`, `navigationPosition` to `navigation.position`, and the trailing link to `navigation.action` with `href`, `label` and optional `linkAs`. Move the shared `linkAs` to each destination that needs the router. Move `menuGroups`, `menuLabel` and `closeLabel` to `navigation.mobile.groups`, `navigation.mobile.label` and `navigation.mobile.closeLabel`. Omit `navigation` for a brand-only header.
  
  Each item can be a direct link or a named group with links and an optional custom `panel`. PageHeader uses the links for the phone drawer and the current page. NavigationMenuItem also accepts `href` and `linkAs` for direct links.
  
  Replace `account` with `signedIn`, `signIn` and `profileMenu`. A signed-in header shows a circular photo from `profileMenu.imageSrc` or initials. Pass `theme` for header appearance controls. Pass `language` to PageHeader and PageFooter. Use `appearance` for a footer shortcut to theme settings. The highlighted action now joins the navigation as an underlined link with a trailing icon.
  
  Header links use medium weight and the current link uses semibold. Compact language selectors accept `variant="ghost"`, used in the header and footer. Hover or activate the current theme to expand a vertical list with system, dark and light modes and the palette. Theme quick actions show hints beside the buttons and close after selection, Escape or an outside click. System follows the device immediately and marks the current sun or moon with a monitor badge. LibraryPicker accepts a controlled catalog filter for searches submitted from the header.
- ec92947: Replace `SegmentedControl` from `@mystudio/ui/segmented-control` with `ToggleGroup` from `@mystudio/ui/toggle-group`. Pass `type="required"` and keep your options and value props. Change `presentation="toggle-group"` to `presentation="buttons"` for pressed buttons. The default segmented presentation keeps arrow selection and form submission.
  
  Use `ToggleGroupOption` for option types and `Extract<ToggleGroupProps, { type: "required" }>` for required groups. The root, item and indicator slots are now `toggle-group`, `toggle-group-item` and `toggle-group-indicator`. The UI skill now explains required selection.
- 7bbbfcd: Update the shared page and UI guides to describe ScrollMotion variants, flat page scroll props and collection defaults.
- ec92947: Replace `SectionHeadingVariant` with `SectionHeadingSize` and `variant` with `size` on SectionHeading. Use `sm` for compact headings, `md` (default) for standard and theme-accent headings, and `lg` for display, library and landing headings. Pass `accent` and `stat` directly. Use `layout="split"` on SectionHeading for a side-by-side description.
  
  Replace `SectionHeader` and its import with `SectionHeading` from `@mystudio/ui/section-heading`. Move the former `layout` value to `actionLayout` (stacked, inline or compact). For types, use `SectionHeadingProps` and `SectionHeadingProps["actionLayout"]`.
  
  Rename `headingVariant` to `headingSize` on PageState and ViewState. Update selectors to use `data-heading-size`. The shared UI guide covers the new sizes.
  
  Use `<SectionHeading sticky />` to keep a heading beside scrolling content from 48rem up. SectionSplitLayout uses this behavior for `stickyHeader`.
- 7bbbfcd: Replace `ErrorPage`, `NotFoundPage`, `NotFound` and `PublicPageUnavailable` with `PageState` from `@mystudio/ui/page-state`. Use `load-error`, `not-found` or `unavailable`. Full-page errors include Back and Home. Configure destinations, handlers and labels through `defaultActions`, set it to `false` to hide the controls, or pass custom `actions`. Translate the defaults in `messages.ui.pageState`. Use `layout="standalone"` for a full viewport.
  
  Use `ViewState` from `@mystudio/ui/view-state` for custom messages. Both components accept static Card options, `level` for heading rank and `headingSize` for the SectionHeading size. Local messages use compact text by default. Replace the `placeholder` prop with `loading` for custom messages. The `loading` preset and `ViewState loading` share Card’s skeleton and keep the heading visible while actions are hidden.
  
  Replace `EmptyState` from the removed `@mystudio/ui/empty-state` entry with `<ViewState layout="stack" type="ghost" title={labels.empty} />`. Pass strings for `title` and `description`. Pass an optional `icon` above the message and `actions` below it.
- 7bbbfcd: Replace DropdownMenu, ContextMenu, HoverCard and Popover with FloatingPanel and unify menu rows under MenuItem. Update the UI usage guide.
  
  Import `FloatingPanel` from `@mystudio/ui/floating-panel`. Replace the old root, trigger and content with one panel. Pass the trigger element as `trigger`, put the body inside the panel and move the root and content props onto it. All four modes now share positioning, motion and scoped theme handling.
  
  - Replace `@mystudio/ui/dropdown-menu` with `mode="menu"`.
  - Replace `@mystudio/ui/context-menu` with `mode="context"` for a right-click target.
  - Replace `@mystudio/ui/hover-card` with `mode="hover"`. The trigger must accept focus for keyboard previews.
  - Replace `@mystudio/ui/popover` with `mode="popover"`. Use `FloatingPanelClose` for a close button.
  
  Use `MenuItem` from `@mystudio/ui/menu-item` for both menu modes and Menubar. Replace the old item components with a plain `MenuItem` for actions or set `kind="checkbox"`, `kind="radio"` or `kind="submenu"` for choices and submenu triggers. Pass shortcuts as `shortcut` and destructive styling as `state="destructive"`. Use the `FloatingPanel` prefix for labels, separators, groups and submenu containers in panels. Keep the `Menubar` prefix for those parts in a menu bar.
  
  ```tsx
  <FloatingPanel mode="menu" trigger={<button type="button">Actions</button>}>
    <MenuItem onSelect={archive}>Archive</MenuItem>
  </FloatingPanel>;
  ```
- 7bbbfcd: Generate missing Storybook titles from the story path and report unsupported metadata separately in previews.
- ec92947: PageHeading now uses one responsive homepage style. Remove `role` and `PageHeadingRole`. For app pages and smaller headings, use SectionHeading with an `id` and the appropriate `level`. For a header without a title, omit `heading`. PageBanner uses PageHeading in both layouts. Remove `headerProps.role` and pass any PageHeading options through `headerProps`. Supply `heading.accent` for a gradient second line or `phrases` for rotating text with localized pause and play controls. HeroBlock now uses PageHeading for all layouts. The shared UI guide documents the new default.
- 7bbbfcd: Explain that PageProviders already displays notifications in the shared app layout guide.
- ec92947: Use `Input` from `@mystudio/ui/input` for all text fields. Replace `TextField` with `Input` and keep its label, helper text, error and class props. Replace `Textarea` with `<Input textarea />`. Pass `rows` to fix the visible line count or omit it to grow with the content. Multiline fields use the Input styles and the `input` slot. Use `className` for a custom minimum height or resize handle.
  
  Use `InputProps` for both modes, `InputFieldProps` for a single line and `InputTextareaProps` for multiline fields. The two former package paths are removed. The shared UI guide now points to Input.

## 2.6.0

### Minor Changes

- 60d199a: Refactors

## 2.5.1

### Patch Changes

- 25f3e47: The `developing-page` skill now explains how to build an app layout, every `PageProviders` and `PageLayout` prop, and how to pass backgrounds and effects.
- 25f3e47: `devtools check conventions` now accepts Next.js route folders and file names in an app at the repository root (`src/app`).
- 25f3e47: The `using-mystudio-services` skill now has a guide for each area: sign-in, billing, request limits and cache, browser storage and notifications. Each lists the functions, options, results and a full example.
- 25f3e47: The `using-mystudio-ui` skill now explains every component category, the card and button variants, section, layout and typography components, and how the theme works. It also names the right import paths for the theme provider and scope.

## 2.5.0

### Minor Changes

- 685b7a1: Restructure and formats

## 2.4.0

### Minor Changes

- 86d262e: Catalog generation reads each package's `package.json` exports and source JSDoc. `CATALOG.md` is now the file you edit: only its `BEGIN`/`END` blocks are rewritten, and `catalog.guide.md` is no longer read. Move guide content into `CATALOG.md`, and turn `<!-- registry:name -->` markers into `BEGIN:registry:name` / `END:registry:name` blocks.
- 3b869a9: Add `devtools testing transform-mocks`, which rewrites `vi.mock("path")` to `vi.mock(import("path"))` so that a moved module fails the typecheck.

### Patch Changes

- ecdb6e5: Document that `pnpm verify` runs its checks, affected typechecks and the cached tests of affected workspaces together.

## 2.3.0

### Minor Changes

- e9cb864: Refactor tools
- f5f8dd3: `devtools skills install` can also install the repository, design and agent skills: `compact-context`, `create-plan`, `create-skill`, `create-subagent`, `design-implementation`, `design-review`, `repo-development`, `repo-pr`, `repo-review`, `repo-storybook`, `repo-ui`, `repo-workflow`, `repository-lookup` and `save-tokens`. Skills that a named skill links to are installed with it. Project notes belong in each skill's `references/host.md`, which is never replaced.

### Patch Changes

- 64f3654: The `developing-page` skill describes the shared page frame: `PageLayout` owns the one `main`, and pages render their content alone.

## 2.2.0

### Minor Changes

- 1a94455: `devtools check conventions` now checks naming and imports in every source root listed in `sourceFolders`, including roots without `src/`. It also fails on an unknown `--rule` name instead of reporting zero findings. Fix or remove any script that passes one, such as `--rule barrel-imports`.
  
  It also accepts `--changed --all`, which checks every file that a branch changes, including committed ones.
- 1a94455: Add `devtools generate exports`. It fills `exports` and `publishConfig.exports` from a package's source folders and its `exports.config.json`. `devtools check exports` now fails when those lists are out of date. Packages without the config file are unaffected.

### Patch Changes

- 1a94455: `devtools skills install` and `devtools generate catalog --ui` add a "Component index" heading to a new UI catalog, so markdownlint accepts its heading levels.
- 1a94455: The `developing-page` skill now starts by naming the page's job and ends with checks of the running page: main action, long text, states, next steps and narrow layout. The `using-mystudio-ui` skill also asks for every real state of a control and one shadow level per surface.
  
  `using-mystudio-ui` now keeps its rules and export table in `SKILL.md` and moves its steps into four workflows: choose a control, fix missing styles, change a theme preference and scope a preview. `devtools skills install using-mystudio-ui` copies them too. An app with an earlier copy needs `--force` once.

## 2.1.0

### Minor Changes

- ccc22b9: Add `devtools skills install <name>`, which copies the shared `using-mystudio-ui`, `using-mystudio-services` or `developing-page` skill into an app. The command also writes the installed package's catalog into the skill as `references/CATALOG.md`. Edited skills are left alone unless `--force` is set.
  
  `devtools generate catalog` and `devtools check catalogs` now cover those skill catalogs too, and `devtools lookup` searches them.

### Patch Changes

- ccc22b9: `skills scaffold` now writes a `SKILL.md` with the sections a complete skill needs, each marked to fill in, instead of only a title and description. The reference and workflow drafts are marked too, so an unfilled file fails validation.

## 2.0.0

### Major Changes

- 652b10a: The default `checkConfigDirectory` is now `.config` instead of `tools/configs`. Move your check overrides and data from `tools/configs/` to `.config/`, or set `"checkConfigDirectory": "tools/configs"` in `repo-cli.json` to keep the old location.

### Minor Changes

- de092e7: Refactors
- 108d09f: Make `catalogs` and `check-catalogs` fail when a `catalog.guide.md` names a package import missing from `exports` or a `src/` path that does not exist.
- 108d09f: Add the `catalogOutputs` setting to write a package catalog outside its folder. Catalog generation, lookup and affected lint follow the configured file.
- cf4d5fc: Add a read-only source convention checker with workspace scoping and JSON diagnostics. It reports dotted module roles and companions whose basename differs from their source, and renames both with `--fix`.
- cb4474f: `check duplicates` also reads a project override named `jscpd.json`, the new name of the bundled preset. `check ui-effects` also reads its data as `ui-effects-` prefixed files directly in `checkConfigDirectory`.
- cb4474f: `devtools check skills` now also checks the documents agents read, runs Biome formatting and markdownlint when installed, and accepts `--external`. `--affected` checks the affected files itself instead of running the `check:skills` script.

  The skill file size warning drops from 65,536 to 8,000 bytes.

  It also rejects `pnpm --filter` commands that name no package or a missing script.
- 5e89385: Let `check-conventions` limit the top folders of a source root through `sourceFolders` in `repo-cli.json`, add `--root`, and run its errors on the staged snapshot with `devtools check conventions`.

### Patch Changes

- 652b10a: `check conventions` treats icons built with `createLucideIcon` as React components, so their files use PascalCase.
- 5e89385: The Vitest preset no longer resolves the removed `runtime` workspace.

## 1.3.0

### Minor Changes

- 549bad7: Generate `AGENTS.md` as one marked block per topic. Text outside blocks is preserved, `skipTopics` drops a topic, and existing generated guides convert on the next run.
- 549bad7: Add `devtools design` and `devtools check-design`, which fill the color, spacing and corner values in the `DESIGN.md` header from project CSS. Install `jsdom` and `@tailwindcss/node` to use them.
- 549bad7: Add `devtools lookup --pretty` for indented results, colored in a terminal when `jq` is installed.

## 1.2.0

### Minor Changes

- 32a9a2f: Set `agents.workspaceGuides` to `false` in `repo-cli.json` to leave the workspace guides out of the generated `AGENTS.md`.

## 1.1.0

### Minor Changes

- a25058f: `devtools --help` now describes every check, uses color in the terminal and shows examples. `devtools help <command>` opens the help of one command, and `devtools --version` prints the installed version.
- a25058f: `@mystudio/ui` now includes its component catalog. `devtools catalogs --ui` copies it into `UI-CATALOG.md` when the UI package is installed from npm, and keeps text outside the `component-catalog` markers.

## 1.0.0

### Major Changes

- 42a217f: Initial package versions

## 0.3.0

### Minor Changes

- c74c558: Restructure

## 0.2.0

### Minor Changes

- 132cd71: Expose shared section frames, categorized templates and the portfolio layouts and controls used by PageForge. Existing section component imports keep working. Share `MoveButtons` and the immutable `moveItem` helper through the sortable list entry.

  Reuse shared form fields, tabs, carousels, cards and steps in section templates and portfolio editors. Support visible labels on select fields, rich content in read-only steps, links in wizard steps and accessible labels on carousel controls.

## 0.1.2

### Patch Changes

- e9f36df: Update changesets

## 0.1.1

### Patch Changes

- a13d487: Include the missing `devtools ci changes` command in the npm package and fix the generated package manifest template. Generated internal packages now include a private Turbo tag.

## 0.1.0

### Minor Changes

- 6687a2b: Add `devtools ci changes`. It tells CI whether an app is affected by a push, pull request or manual run, using `--app`, `--app-path`, `--shared-path` and `--shared-file` for your own layout. It uses only Node built-ins, so it also runs before dependencies are installed.
- a5b80c3: The CLI and shared presets now use `@mystudio/devtools`. Replace `@mydevstudio/dev-tools` in your development dependencies and preset imports. The `devtools`, `cli-agents` and `cli-lookup` commands keep their names.
