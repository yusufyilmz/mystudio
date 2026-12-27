---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace `ErrorPage`, `NotFoundPage`, `NotFound` and `PublicPageUnavailable` with `PageState` from `@mystudio/ui/page-state`. Use `load-error`, `not-found` or `unavailable`. Full-page errors include Back and Home. Configure destinations, handlers and labels through `defaultActions`, set it to `false` to hide the controls, or pass custom `actions`. Translate the defaults in `messages.ui.pageState`. Use `layout="standalone"` for a full viewport.

Use `ViewState` from `@mystudio/ui/view-state` for custom messages. Both components accept static Card options, `level` for heading rank and `headingSize` for the SectionHeading size. Local messages use compact text by default. Replace the `placeholder` prop with `loading` for custom messages. The `loading` preset and `ViewState loading` share Card’s skeleton and keep the heading visible while actions are hidden.

Replace `EmptyState` from the removed `@mystudio/ui/empty-state` entry with `<ViewState layout="stack" type="ghost" title={labels.empty} />`. Pass strings for `title` and `description`. Pass an optional `icon` above the message and `actions` below it.
