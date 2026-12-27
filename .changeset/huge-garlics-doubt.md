---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Use `Toolbar` from `@mystudio/ui/toolbar` for all three variants. Replace `EditorToolbar` with `<Toolbar variant="editor" ... />` and `PreviewToolbar` with `<Toolbar variant="preview" ... />`. Keep the other props. Existing custom toolbars default to `variant="default"`.

The separate editor and preview toolbar imports have been removed. Import preview types and save statuses from `@mystudio/ui/toolbar`. Use `ToolbarEditorProps`, `ToolbarEditorSize` and `ToolbarPreviewProps` for variant types. Both variants use `data-slot="toolbar"` with `data-variant` set to the variant name.

The default variant accepts `label` and `icon` on the left and `actions` for named icon buttons on the right. Supply `tabs` and `tabsLabel` for a second row. Set `separator` to show a line between the rows. The editor variant supports the same separator above its pages.

The shared UI guide now documents the three variants and their controls.
