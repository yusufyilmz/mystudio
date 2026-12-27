---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace DropdownMenu, ContextMenu, HoverCard and Popover with FloatingPanel and unify menu rows under MenuItem. Update the UI usage guide.

Import `FloatingPanel` from `@mystudio/ui/floating-panel`. Replace the old root, trigger and content with one panel. Pass the trigger element as `trigger`, put the body inside the panel and move the root and content props onto it. All four modes now share positioning, motion and scoped theme handling.

- Replace `@mystudio/ui/dropdown-menu` with `mode="menu"`.
- Replace `@mystudio/ui/context-menu` with `mode="context"` for a right-click target.
- Replace `@mystudio/ui/hover-card` with `mode="hover"`. The trigger must accept focus for keyboard previews.
- Replace `@mystudio/ui/popover` with `mode="popover"`. Use `FloatingPanelClose` for a close button.

Use `MenuItem` from `@mystudio/ui/menu-item` for both menu modes and Menubar. Replace the old item components with a plain `MenuItem` for actions or set `kind="checkbox"`, `kind="radio"` or `kind="submenu"` for choices and submenu triggers. Pass shortcuts as `shortcut` and destructive styling as `state="destructive"`. Use the `FloatingPanel` prefix for labels, separators, groups and submenu containers in panels. Keep the `Menubar` prefix for those parts in a menu bar.

```tsx
<FloatingPanel mode="menu" trigger={<button type="button">Actions</button>}>
  <MenuItem onSelect={archive}>Archive</MenuItem>
</FloatingPanel>;
```
