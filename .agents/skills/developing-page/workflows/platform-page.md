# Platform page

For product pages such as the homepage, pricing, legal, examples and sign-in. The [platform layout](../../../../apps/devstudio/src/app/(platform)/layout.tsx) owns the persistent header and footer, library search and login overlay.

1. Read [product direction](../../repo-product-direction/SKILL.md). Match claims to the [feature inventory](../../../../docs/features.md).
2. Add the route under `apps/devstudio/src/app/(platform)` and the screen under `apps/devstudio/src/features/platform/<page>`. Keep the English and Turkish routes on one shared screen.
3. Use the platform group's frame. The route returns the active screen and inherits the shared pair. Keep the login overlay outside `main`. Preserve the platform skip link for an embedded example, and scope the example's navigation and theme to the preview. Test the composed screen for one `main#page-content` and a matching skip link.
4. For a whole-route fallback, return the [page state](../references/app-layout.md#page-states) directly so the frame can size it. For regular content, compose the page from shared sections and blocks. Follow the [legal page](../../../../apps/devstudio/src/features/platform/legal/LegalPage.tsx):

```tsx
import { Section } from "@mystudio/ui/section";
import { SectionHeading } from "@mystudio/ui/section-heading";

<Section
  aria-labelledby="pricing-heading"
  header={<SectionHeading id="pricing-heading" level={1} title={labels.title} />}
>
  {/* Content */}
</Section>;
```

- Do not add `<main>`, a header or a footer.
- The content column is full width. Each `Section` sets its own content width.
- The first section or hero owns the `h1`. Later sections use level 2.
- A hero such as `HeroBlock` may draw its own background. Do not add a page background behind it.
- Set the title, description and language alternates in `metadata`, and add public pages to the sitemap.
