# MyStudio token workflow

Use this for shared token changes and DTCG comparisons. Run commands from the MyStudio root. Comparisons leave Figma and the checkout unchanged. Keep snapshots, reports and exports in private scratch storage.

## Find the owner

1. Find the CSS property and scope in the [manifest](../../../../public-packages/ui/tokens/manifest.json). Record its role, token path if mapped, type, unit, authored alias and effective context. Follow the [ownership map](../../../../public-packages/ui/tokens/README.md#maintain-the-map). An `exported` property can still be authored in CSS.
2. Match the family, property filter and context in `authoring.layers` to its file and optional pointer. Check `authoring.regions` for the corresponding generated block. Without a matching layer, trace the existing CSS, runtime or external owner. Keep pending roles with their current owner. Report an ambiguous mapping before changing it.
3. Follow the variable through selectors, scope overrides and the consuming rule to the computed style. Preserve separate semantic roles even when their values match. Guide display values can lose units and alias identity.

For example, [radius.css](../../../../public-packages/ui/src/styles/tokens/appearance/radius.css) contains both kinds. Edit `radius.radius-m` in [radius.tokens.json](../../../../public-packages/ui/tokens/source/radius.tokens.json) for the fixed `--radius-m`. The scaled `--radius-md` calculation belongs to the hand-written CSS. Test both with a changed radius scale.

For shared timings, edit [motion.tokens.json](../../../../public-packages/ui/tokens/source/motion.tokens.json). Keep the saved `motionEasings.emphasized` mapping to `motion.easing-bouncy` distinct from the design curve `motion.easing-emphasized`. Verify both after regeneration.

## Check the Studio export

Run the inventory and managed output checks first. For parity work, export into a fresh directory, validate the resolver and compare it with the local source.

```sh
config=public-packages/ui/tokens/manifest.json
pnpm exec devtools --ai tokens audit --config "$config"
pnpm check:tokens --ai
scratch="$(realpath "$(mktemp -d)")"
pnpm exec devtools --ai tokens export --config "$config" --out "$scratch/export"
input="$scratch/export/studio.resolver.json"
pnpm exec devtools --ai tokens validate --config "$config" --input "$input"
pnpm exec devtools tokens diff --config "$config" --input "$input" --json
```

Check exit codes, compared paths, contexts and differences. The Studio matrix covers mode, density and intensity. Run `pnpm test public-packages/ui/src/styles/token-parity.test.ts` for an independently compiled foundation. Verify brand overrides, nested theme resets, portals, motion permissions and final paint separately in the [browser matrix](../../../../docs/plans/2026-12-29-ui-dtcg.md#e--browser-and-manual-matrix).

## Compare Figma variables

For a current read with variable access, run `pnpm exec devtools --ai figma snapshot --url "$FIGMA_NODE_URL" --include-variables --output "$scratch/frame.json"` for the approved node. Set `capture` to that file or an existing authorized capture. Inspect the same revision and check variable coverage. On a 403 follow [Recover missing values](../../design-review/references/figma-craft.md#recover-missing-values) for a scoped component check. Without complete variable data or reviewed mappings, run `pnpm exec devtools --ai figma tokens --snapshot "$capture"` for inventory only and leave parity **Not verified**.

Set `mappings` to a private, reviewed JSON file with `schemaVersion: 1`, the matching `fileKey`, `mappings` and optional `exceptions`. See the [fictional mapping example](../../../../public-packages/devtools/design/figma/core/tokens.test.ts). Use the [snapshot format and fixtures](../../../../public-packages/devtools/design/tokens/figma-snapshot.test.ts). Map collection, variable and mode IDs to a reviewed token path and context. Retain the original values, alias targets, units and alpha. For a Figma `FLOAT` mapped to a dimension or duration, supply a reviewed conversion such as `"conversion": "px"` for a fixed pixel radius. Report unknown units instead of guessing. Export a separate token snapshot for the resolver above. If you already have a compatible mapped token snapshot, set `snapshot` to that path and run just the diff.

```sh
snapshot="$scratch/figma.json"
pnpm exec devtools --ai figma tokens --snapshot "$capture" --mappings "$mappings" --output "$snapshot"
```

Check for `ready-for-comparison` before comparing. Local REST variable values cover the current file only.

```sh
pnpm exec devtools tokens diff --config "$config" --input "$input" --figma "$snapshot" --json
```

- Report source file, revision or capture time, covered paths and modes, and counts on both sides. Inspect `figma.entries` for value, alias and unit drift, missing or ambiguous mappings, unpaired records on each side and documented exceptions. Separate exceptions from exact matches. Count unique variables separately from repeated context and drift rows. A nonzero exit needs investigation even when the local diff is clean.
- For a [published comparison](../../design-implementation/workflows/compare-and-sync.md#published-releases), pin both releases. Compare their versioned values, bindings and mode provenance separately from the component trees. The command above compares one snapshot with code. Editable data covers only the observed sample. Synthetic data tests the tool. Mark missing revisions and uncovered records **Not verified** and specify the missing input. Never infer historical parity from matching pixels.

## Change an approved token

1. Record existing drift before editing. Follow the [family table](../../../../public-packages/ui/tokens/README.md#edit-authored-values). Edit only the owning input. Never hand-edit `dtcg:begin` blocks, generated motion constants or the Storybook recipe index. For a new role update its manifest mapping and tests in the same change.
2. For managed inputs run `pnpm generate:tokens --ai`, review the diff and run `pnpm check:tokens --ai`. Resolve unexpected drift at its source. Preserve existing edits, public CSS names, cascade order and saved preferences.
3. Preview `pnpm generate:design-md --ai --dry-run` after the CSS is current. If values changed, run `pnpm generate:design-md --ai` and review the managed blocks. Run `pnpm check:design --ai`, repeat affected parity checks with a fresh export and verify the [design values](../../../../docs/testing/manual-testing.md#design-values) in a real consumer and an unaffected sibling. Report local, Figma and browser results separately.
