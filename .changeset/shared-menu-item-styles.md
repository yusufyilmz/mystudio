---
"@mystudio/ui": major
---

Replace `MenuItems` from `@mystudio/ui/menu-items` or `@mystudio/ui/navigation-menu` with `Menubar` from `@mystudio/ui/menubar`. Pass the same `items`, `aria-label`, `layout`, `linkAs` and `withBackground` props. The `items` prop enables navigation automatically. Use `MenubarEntry` for each entry and `MenubarProps` for the component props.

Header links, navigation triggers, tabs and toolbar preview choices use a ghost Button with a gradient along the bottom for current, open, hovered and keyboard-focused items. Headers keep their compact typography. Use `withBackground` on Menubar or NavigationMenu to show a tinted panel around the group. Only the tabs layout shows it by default.

Dropdown links sit flat inside the panel, with subtle separators between stacked destinations.

MenuItem accepts Button’s `effect`, `hoverEffect` and `borderEffect`. To customize one edge on MenuItem, Background or Card, pass `borderAccent` an edge name or an object with `position`, optional `size` in pixels and optional `gradient`. Set it to `"none"` to remove the stripe independently of the full border.

Horizontal menu items and dropdown triggers now have a 36px minimum height. Phone drawer links keep their 44px minimum and stacked tabs keep room for icons.
