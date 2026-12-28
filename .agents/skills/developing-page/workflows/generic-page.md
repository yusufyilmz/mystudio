# Generic page

For any app that installs `@mystudio/ui`, inside or outside this repository. Adjust paths and import style to that project.

## Requirements

`PageProviders`, `PageLayout` and `PageMain` need the `@mystudio/ui` release that adds them. Check that the installed package exports them from `@mystudio/ui/page-shell` before you use them.

## Set up the app once

The root layout wraps every page in the providers and the frame. Follow [app layout](../references/app-layout.md) for a complete example and every prop. If the app already has this, skip to the page.

- For one frame across the app, use `PageLayout`. For different headers by route, use a root `PageShell` with `lang` and mount `PageFrame` once along each active route path. Both arrangements provide the skip link and the only `<main>`.
- Set shared artwork on the layout or shell. Use `PageMain` for a single page. On `PageLayout` or `PageFrame`, group floating effects in `foreground`, for example `foreground={{ pointerCircle: true, scrollProgress: true }}`. Pass `navigator` and `scrollVariant` directly.
- A page that brings its own skip link hides the app's. A workspace that only previews such a page marks its wrapper with `data-keep-skip-link`.

## Build a page

If loading or recovery replaces the route, return [PageState](../references/app-layout.md#page-states) directly. Choose `ViewState` with a translated `title` when no preset fits. When only a section changes, keep the page below and use a `panel` or `inline` state inside it.

```tsx
import { Button } from "@mystudio/ui/button";
import { PageMain } from "@mystudio/ui/page-shell";
import { SectionHeading } from "@mystudio/ui/section-heading";

export function AccountPage({ labels }: AccountPageProps) {
  return (
    <PageMain background={{ effect: "eclipse" }} width="lg">
      <SectionHeading
        actions={<Button href={labels.helpHref}>{labels.help}</Button>}
        description={labels.description}
        id="account-title"
        level={1}
        title={labels.title}
      />
      {/* Sections start at h2. */}
    </PageMain>
  );
}
```

- `PageMain` sets the page's width and spacing. Despite its name it renders a `div`.
- Use `SectionHeading` with `level={1}` for app pages. Use `PageHeading` with `heading.level` set to 1 for a large homepage title.
- Widths: `sm` forms, `md` reading, `lg` default, `xl` lists, `2xl` boards, `full` for full-width sections.
- If a painted layout covers the page background, add `has-[[data-page-background]]:isolate` to the painted element.
- Wrap these components once if the app needs its own spacing or heading font. Do not repeat overrides on every page.
- The app supplies text, links and data. Do not copy the components into the app.
