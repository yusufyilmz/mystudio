---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace `ErrorPage`, `NotFoundPage`, `NotFound` and `PublicPageUnavailable` with `PageState` from `@mystudio/ui/page-state`. Use `load-error`, `not-found` or `unavailable`. Configure translations in `messages.ui.pageState` and pass navigation controls through `actions`. Use `layout="standalone"` for a full viewport.

Use `ViewState` from `@mystudio/ui/view-state` for custom messages. Both components accept static Card options, `level` for heading rank and `headingRole` for style. PageHeading now supports `compact`. Replace the `placeholder` prop with `loading` for custom messages. The `loading` preset and `ViewState loading` share Card’s skeleton and keep the heading visible while actions are hidden.

Replace `EmptyState` from the removed `@mystudio/ui/empty-state` entry with `<ViewState layout="stack" type="ghost" title={labels.empty} />`. Pass strings for `title` and `description`. Pass an optional `icon` above the message and `actions` below it.
