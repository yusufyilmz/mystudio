---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace `SegmentedControl` from `@mystudio/ui/segmented-control` with `ToggleGroup` from `@mystudio/ui/toggle-group`. Pass `type="required"` and keep your options and value props. Change `presentation="toggle-group"` to `presentation="buttons"` for pressed buttons. The default segmented presentation keeps arrow selection and form submission.

Use `ToggleGroupOption` for option types and `Extract<ToggleGroupProps, { type: "required" }>` for required groups. The root, item and indicator slots are now `toggle-group`, `toggle-group-item` and `toggle-group-indicator`. The UI skill now explains required selection.
