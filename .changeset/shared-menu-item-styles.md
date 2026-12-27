---
"@mystudio/ui": major
---

Replace `MenuItems` from `@mystudio/ui/menu-items` or `@mystudio/ui/navigation-menu` with `Menubar` from `@mystudio/ui/menubar`. Pass the same `items`, `aria-label`, `layout`, `linkAs` and `withBackground` props. The `items` prop enables navigation automatically. Use `MenubarEntry` for each entry and `MenubarProps` for the component props.

Header links, navigation triggers, tabs and PreviewToolbar choices share the same selection highlight. Headers keep their compact typography. Use `withBackground` on Menubar or NavigationMenu to show a tinted panel around the group. Only the tabs layout shows it by default.

Dropdown links sit flat inside the panel, with subtle separators between stacked destinations.

Menu items and dropdown triggers now have a 40px minimum height. Phone drawer links keep their 44px minimum and stacked tabs keep room for icons.
