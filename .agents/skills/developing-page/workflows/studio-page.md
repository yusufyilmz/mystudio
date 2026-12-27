# Studio page

For signed-in screens under `/studio`. The [Studio layout](../../../../apps/devstudio/src/app/(studio-internal)/studio/layout.tsx) supplies the header, footer, form styles and companion. The site layout loads the active site title. Standalone chat and previews use the bare layout.

1. Read the [Studio app workflow](../../repo-development/workflows/studio.md). For a ticket or a new user-facing page, also read [product direction](../../repo-product-direction/SKILL.md).
2. Add the route in `apps/devstudio/src/app/studio/<path>/page.tsx`. Check access on the server, load the data and set `metadata`.
3. Put the screen in `apps/devstudio/src/features/<domain>`. PageForge editor screens belong in `packages/pageforge/src/editor`.
4. For regular content, render `StudioPage` as shown below. If a fallback replaces the whole route, return [PageState](../references/app-layout.md#page-states) directly.

```tsx
import { Button } from "@mystudio/ui/button";
import { StudioPage } from "@mystudio/ui/studio";

export function BoardsView({ labels, links }: BoardsViewProps) {
  return (
    <StudioPage
      actions={<Button href={links.create}>{labels.create}</Button>}
      back={{ href: links.studio, label: labels.studio }}
      description={labels.description}
      title={labels.title}
      width="xl"
    >
      {/* Sections start at h2. */}
    </StudioPage>
  );
}
```

- Keep the default id. Page code and tests find the column by `admin-content`.
- For the card-style heading, leave out `title` and render `PageBanner` from `@mystudio/ui/page-banner` as the first child.
- Add English and Turkish text to the [message catalogs](../../../../docs/conventions.md#interface-text).
- Keep `StudioPage` when its heading, actions or filters still apply. Use `PageState` with `layout="panel"` or `layout="inline"` for the affected area and `<ViewState layout="stack" type="ghost" title={labels.empty} />` for a collection with no items yet. Use the `no-results` preset for a filter with no matches.
- Add the feature to the [manual testing guide](../../manual-feature-guide/SKILL.md).
