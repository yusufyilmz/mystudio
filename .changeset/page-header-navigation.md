---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

PageHeader now takes one optional `navigation` object. Move `links` to `navigation.items`, `navigationLabel` to `navigation.label`, `navigationPosition` to `navigation.position`, and the trailing link to `navigation.action` with `href`, `label` and optional `linkAs`. Move the shared `linkAs` to each destination that needs the router. Move `menuGroups`, `menuLabel` and `closeLabel` to `navigation.mobile.groups`, `navigation.mobile.label` and `navigation.mobile.closeLabel`. Omit `navigation` for a brand-only header.

Each item can be a direct link or a named group with links and an optional custom `panel`. PageHeader uses the links for the phone drawer and the current page. NavigationMenuItem also accepts `href` and `linkAs` for direct links.

Replace `account` with `signedIn`, `signIn` and `profileMenu`. A signed-in header shows a circular photo from `profileMenu.imageSrc` or initials. Pass `theme` for header appearance controls. Pass `language` to PageHeader and PageFooter. Use `appearance` for a footer shortcut to theme settings. The highlighted action now joins the navigation as an underlined link with a trailing icon.

Header links use medium weight and the current link uses semibold. Compact language selectors accept `variant="ghost"`, used in the header and footer. Hover or activate the current theme to expand a vertical list with system, dark and light modes and the palette. Theme quick actions show hints beside the buttons and close after selection, Escape or an outside click. System follows the device immediately and marks the current sun or moon with a monitor badge. LibraryPicker accepts a controlled catalog filter for searches submitted from the header.
