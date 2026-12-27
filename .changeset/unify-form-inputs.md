---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Use `Input` from `@mystudio/ui/input` for all text fields. Replace `TextField` with `Input` and keep its label, helper text, error and class props. Replace `Textarea` with `<Input textarea />`. Pass `rows` to fix the visible line count or omit it to grow with the content. Multiline fields use the Input styles and the `input` slot. Use `className` for a custom minimum height or resize handle.

Use `InputProps` for both modes, `InputFieldProps` for a single line and `InputTextareaProps` for multiline fields. The two former package paths are removed. The shared UI guide now points to Input.
