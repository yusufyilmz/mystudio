---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace `Chip` from `@mystudio/ui/chip` with `Tag` from `@mystudio/ui/tag` and set `presentation="chip"`. The same selection, focus and removal props apply. Replace `ChipProps` with `Omit<TagProps, "presentation">` for props that callers supply.

Badge and Tag share regular-weight text and compact sizing. Tag buttons no longer cast an inner shadow. A filter shows one focus outline, and tags with two actions keep separate keyboard focus for selection and removal.

The shared UI guide now recommends this Tag presentation for selectable filters.
