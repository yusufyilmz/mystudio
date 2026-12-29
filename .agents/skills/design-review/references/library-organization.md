# Library organization and reuse

## Reuse before new

- Count by component family, not by screenshot or instance. Mark each reuse, revise, compose, new, retire, reference or blocked.
- Search the whole library first. A similar name does not prove a duplicate, and different names can share one contract.
- Merge families with the same contract and make content, actions and layout configurable. Keep truly different roles separate. Data, permissions and callbacks stay with the host.
- Do not detach healthy instances or rebuild primitives locally.

## Preview with Devtools

For an authorized file-wide review, set `FIGMA_FILE_KEY` to the library key. Otherwise use the selected node link or an approved snapshot and report the narrower scope.

```sh
pnpm exec devtools --ai figma audit --file "$FIGMA_FILE_KEY" --scope file --duplicates --unused
pnpm exec devtools --ai figma clean --file "$FIGMA_FILE_KEY" --scope file --unused --archived --dry-run
```

Check coverage and blockers. Count hidden and nested references, including archives and test frames. Report active usage separately. Only complete file coverage can establish zero references in that file. Check other libraries, publication, mappings and code consumers before retirement. Never delete automatically. Archive only explicitly approved candidates to a verified destination with reviewed evidence.

For a category, set `FIGMA_NODE_URL` to its link. Pick one preview. To replay offline use `--snapshot "$capture"` from a capture with `--geometry` and the surrounding siblings.

```sh
pnpm exec devtools --ai figma layout --url "$FIGMA_NODE_URL" --mode grid --columns 5
pnpm exec devtools --ai figma compact --url "$FIGMA_NODE_URL" --target children --depth 2 --order longest-first
pnpm exec devtools --ai figma organize --url "$FIGMA_NODE_URL" --find 'Old/' --replace 'New/'
```

`squash` aliases `compact`. For selected peers use `--file` with `--target siblings` and repeated `--node`. Check labels, bounds, collisions, skipped layers and blockers. Stop here for report-only work.

To save a preview, add `--output "$plan"` with a fresh private path. Run `pnpm exec devtools --ai figma validate --plan "$plan" --file "$FIGMA_FILE_KEY"` against the current source, including `--evidence` for archive plans. For offline validation replace `--file "$FIGMA_FILE_KEY"` with `--snapshot "$capture"`. This checks only the capture. Regenerate stale plans. In the organizer plugin verify file identity, review the live preview and explicitly confirm only approved operations. Recheck the affected nodes and consumers.

## Merge or move

1. Review `figma audit` candidates against actual contracts. Investigate empty or partial scans.
2. List consumers and snapshot them.
3. Map each old property, default, variant, override and reaction to its new place.
4. Move original nodes so IDs and keys survive. Test one customized consumer before the rest.
5. Read back links and compare renders. Retire or delete only with a yes.

## Layout

Follow the library rules in [DESIGN.md](../../../../DESIGN.md), or by default: one category layer, component family sections, masters with their Light and Dark examples beside them and QA frames apart. Keep canvases compact without resizing the components themselves. Never delete evidence or hide open gaps.
