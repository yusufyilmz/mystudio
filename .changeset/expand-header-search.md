---
"@mystudio/ui": major
---

Header and PageHeader replace the `search` slot with optional `onSearch(query)`. Pass a handler to show a search icon before the actions. The icon opens the shared SearchBar and Enter submits the query. Use `searchLabels` to translate the search and close labels. Move custom search controls into `actions`.

Open navigation menus stay above neighboring floating headers. Menu columns now fit the available panel width, and centered headers reserve room for the brand and actions.

MobileMenu opens a full-height drawer from the left by default, including for the legacy `center` alignment. Use `align="end"` for a right-hand drawer. Selecting a link closes the drawer.

PageHeader shows the drawer trigger below 768px. From 768px up, it closes any open drawer and shows the links inline.

Header and PageHeader keep navigation centered when search is available. Set Header’s `navigationPosition` or PageHeader’s `navigation.position` to `"left"` or `"right"` to place the links beside the brand or controls with a divider. On phones, PageHeader opens the drawer from the right when you choose `"right"`.
