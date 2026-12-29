# design-implementation in this repository

- For layer details missing from `figma inspect` and `figma tokens`, load `figma:figma-use`, run `node public-packages/devtools/mystudio/design-library/figma-design-library.mjs --effects "<page or family>"` and execute its output with `use_figma`. See the [extractor guide](../../../../public-packages/devtools/mystudio/design-library/design-library.md#run-a-category-check).
- `DESIGN.md` sections: [tokens and effects in code](../../../../docs/designs/ui-review.md#tokens-and-effects-in-code), [spacing conversions](../../../../docs/designs/theme-reference.md#spacing-conversions), [effect recipes](../../../../docs/designs/theme-reference.md#effects-and-motion-variables), [visual verification](../../../../docs/designs/ui-review.md#visual-verification-and-checks) and the [family register](../../../../docs/designs/ui-review.md#look-up-a-record).
- Code Connect follows the [mapping procedure](../../../../public-packages/ui/docs/storybook.md#code-connect-migration). The root scripts `pnpm figma:parse --ai`, `figma:preview`, `figma:check`, `figma:publish` and `figma:diff` run the `devtools figma` commands. The [release comparison guide](../../../../public-packages/devtools/README.md#figma-release-comparison) is in the devtools README.
- Public exports are listed in the [UI manifest](../../../../public-packages/ui/package.json). Shared parts go in `@mystudio/ui`.
- Storybook and test commands are in [AGENTS.md](../../../../AGENTS.md#verification-gates).
- When testing or changing this skill, use the [evaluation cases](evaluation.md).

## Map and sync tokens

- Before mapping a Figma value, use the [DTCG workflow](../../repo-ui-theme-audit/references/token-workflow.md) to identify its owner in the manifest. Record the path or runtime recipe in the property sheet. Keep the authored alias, unit and rendered value distinct.
- For release comparisons, `pnpm figma:diff --ai` covers component trees. Check variable snapshots for both pinned versions separately, even when masters match. Mark missing historical coverage **Not verified**. Keep release reports read-only.
- For an approved token-only sync, edit the owning JSON or hand-written shared rule and regenerate dependent outputs. Never patch managed CSS or generated TypeScript by hand. Check the diff for unrelated changes, run the workflow checks and verify the affected consumer at matching settings. Report component gaps separately.
