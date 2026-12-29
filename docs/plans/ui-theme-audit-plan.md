# Shared UI theme audit plan

**Goal** — A developer can choose an effect or motion setting once, see it work on the page and in previews, and tell which Figma variable controls the result.

## Resume a review

Use the [shared UI audit record](../designs/ui-theme-audit-plan.md) for the current phase, checksums and evidence. Record changes there so the plan and the design review stay in sync.

1. Compare the [source checksums](../designs/ui-theme-audit-plan.md#checksums) with the checkout and recheck affected consumers.
2. Resume the first open item in the [execution checklist](../designs/ui-theme-audit-plan.md#execution-checklist). Follow the [phase register](../designs/ui-theme-audit-plan.md#phase-register) in order.
3. Run the [verification steps](../designs/ui-theme-audit-plan.md#verification), record [completion evidence](../designs/ui-theme-audit-plan.md#completion-evidence) and [update DESIGN.md](../designs/ui-theme-audit-plan.md#update-designmd-after-each-phase).

## Figma baseline and migration gates

The [December comparison](../designs/ui-theme-audit-plan.md#figma-baseline-and-migration-gates) covers 961 editable variables. Keep the 620 WEB fallback differences separate from the 159 direct differences. Check the ambient shadow swatch, Hero clear scrim and Serif preference against their rendered results before changing values.

### Figma organization check

Before the cleanup, Actions had 4,929px of unused space and Chat & AI had 16,551px. Site Editor had 242 page-level frames alongside six sections. Mezatonline had 34 top-level sections and 20 repeated master names. See the [subsequent organization checks](../designs/ui-theme-audit-plan.md#figma-organization-check) for what changed and which masters were retained.

## Completion evidence

The [continuation on 091a8c03b](../designs/ui-theme-audit-plan.md#continuation-on-091a8c03b) records the source fingerprints, 916 focused unit tests, 478 Chromium stories, the 1,863-path inventory, production fixture appearance checks and Royal Indigo Light Footer contrast measurements. Use the [current findings](../designs/ui-theme-audit-plan.md#december-audit-findings) to identify remaining design, hosted account and component reviews.
