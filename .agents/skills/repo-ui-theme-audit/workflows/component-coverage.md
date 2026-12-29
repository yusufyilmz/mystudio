# Review every UI component

Use the [family checklist](../../../../docs/designs/ui-token-effect-audit.md) for individual reviews. Use this procedure to prove the whole package was covered.

## Inventory

1. Record `git rev-parse HEAD` and `git status --short`. Generate a fresh list from the root, retaining the previous one for comparison. The following prints a checksum and path per source file.

   ```sh
   git ls-files --cached --others --exclude-standard -z -- public-packages/ui/src | xargs -0 shasum
   ```

2. Reconcile missing or deleted files explicitly. Compare [exports](../../../../public-packages/ui/package.json), [catalog entries](../../using-mystudio-ui/references/CATALOG.md#component-index), family barrels and the source list. Assign every file to a component, a shared dependency or a documented exclusion. Include private parts, multiple components per file, templates, CSS, utilities, icons and inline SVG. Separate tests, fixtures, mocks, story-only examples and mappings from shipped code. Check assets that supply themed paint.
3. Keep a file list and a component list with one stable `path#symbol` per implementation. Attach exported aliases, styles, stories, Figma IDs, callers and private slots. Count aliases once and give each private part an owner and covered state. A file count is never a component count. For read-only work return the lists in the report. When tracking is requested, keep them beside the owning plan.
4. Work by dependency, starting with shared recipes and primitives, then families, compositions and templates. Log the last reviewed ID per batch. Regenerate the inventory on resume and at the end. Reopen changed files, new components and all dependents of changed tokens. Reconcile removals explicitly.

## Review and decide

For every row, follow the rendering path through variant maps, merged classes, wrappers, pseudo-elements, inline style objects, custom properties, SVG attributes and JS animation values. Inspect fallback chains, local redefinitions, unreferenced overrides and motion bypasses. A literal search misses dynamic values and indirect aliases. Use the [property sheet](../../design-review/references/property-sheet.md) and check a real caller alongside its story.

| Finding | Decision |
| --- | --- |
| Same role, states, modes and units | Reuse the token or utility. Verify the selector compiles and caller overrides still win. |
| Different role with the same current number | Preserve the distinction. Compare other modes, density and accessibility settings. |
| Token exists but the component ignores it | Trace the loaded CSS, scope, cascade and consuming recipe. Fix the earliest broken link in scope. |
| Intentional fixed geometry, measured runtime value or animation progress | Keep it local and record why. Prefer a local variable derived from a shared token for a component-specific calculation. |
| No matching role | Search CSS, aliases, named utilities, effect presets, JS timings and live Figma. Propose a semantic variable for a reusable need or an approved independent design role. |

For a proposal record the role, evidence of reuse, alternatives ruled out, owner, units, defaults, mode values, fallback, reduced-motion behavior, consumers and test. Check whether it needs provider control. For authorized changes, add the shared definition before migrating consumers. Validate a pilot, then the remaining callers. If a change breaks another theme, undo only that batch's edits, preserve existing work and reopen the affected rows.

## Close a batch

Record each component, source location, variant and state, expected role, current value, proposed action, computed evidence and result. Treat `pnpm check:ui-effects --ai` as leads. Keep its saved baseline fixed. Inspect all manual findings and existing exceptions.

Report total implementations, reviewed, pending and blocked. Each implementation must have exactly one review status. List findings separately as reused, fixed, intentionally local, proposed or unresolved. Count shared causes once and attach every affected component. Completion requires no unassigned files, no unexplained exclusions, no pending or blocked implementations, and passing checks for each claimed fix.
