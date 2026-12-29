# Figma craft

## Inspect

Set `FIGMA_NODE_URL` to the requested node link. For a read-only check, run `pnpm exec devtools --ai figma inspect --url "$FIGMA_NODE_URL" --limit 15`. For offline review, replace `--url` and its value with `--snapshot "$capture"` for an authorized capture. Keep artifacts private and omit `--output` for no-write requests.

Check status, file, revision, scope, coverage and warnings even on exit 0. Continue with `--cursor` for the same revision and filters. Follow the instance to its main component, set, page and library. Check variants, properties, swaps, slots and nested instances. For variable and style inventory run `pnpm exec devtools --ai figma tokens --snapshot "$capture"` on a capture with variable data, or use the authorized live URL.

If the command is unavailable or fields are missing, use authorized Figma tools to verify exact layer values, overrides, reactions and renders. Mark uncovered states **Not verified**. Before edits confirm identity and current values in the live file.

## Recover missing values

- If text was omitted, recapture the approved live node with `--include-text`. Keep private text out of logs. For intentionally excluded copy, preserve the slot.
- For a current live task with permission, request `--include-variables` on `figma snapshot`. A 403 can leave node and text coverage intact. Keep the original capture. Load `figma:figma-use` before using an authorized read-only `use_figma` session on the same file. For offline or historical work use matching evidence only.
- Read the target and descendants, including hidden instances. Collect variable IDs recursively from `boundVariables`, fills, strokes, effects, text runs and component properties. Fetch each ID with `figma.variables.getVariableByIdAsync` and each collection with `getVariableCollectionByIdAsync`. Read in bounded batches. Follow aliases recursively in every mode, including color inside opacity expressions, with a visited set. Confirm final values via `resolveForConsumer` on the actual layer. Reconcile all referenced IDs even if the inventory reports zero external aliases. Preserve names, types, WEB syntax, values by mode, collection defaults and resolved modes per consumer. Check each style, individual stroke weight and prototype reaction separately.
- For generation prefer a fresh plugin snapshot. For a scoped replay, confirm the same nodes, bindings, modes and values against the current capture. In a separate private copy, record plugin provenance and a distinct sample revision. Populate `resources.variables` and `resources.variableCollections` keyed by ID. Set `coverage.variables` to `partial` with the scope and reason. Rerun `inspect`, `tokens` and `tsx --explain` on that copy. Never use a combined sample for plan validation, release comparisons or file-wide parity. If inputs disagree, refresh or mark the gap **Not verified**.

## Build

- Search the library by purpose before making anything. Reuse, then compose, then add a variant, then create.
- Use semantic variables and text and effect styles. A matching colour can still be the wrong token.
- A missing value is a foundation gap. Check existing collections and code first, then add the smallest semantic variable with scopes, modes and WEB syntax when allowed.
- Use Auto Layout for content with deliberate hug, fill and fixed sizing. Layered artwork may be positioned.
- Keep editable text, icon instances and exposed properties. Prefer a boolean, text, swap or slot to multiplying variants.
- Name layers by role. Remove scratch layers.
- Cover only states the component really has. Do not invent behavior the product lacks.
- Keep sample data and prototype-only states separate from production masters.

## Verify

Read back identities, bindings, properties, nested instances and reactions. Compare renders at the same content, size, state and theme. Check a real consumer, local overrides, long labels, missing optional content, focus and clipped effects. Structure and appearance are separate results.
