# Platform page

For product pages such as the homepage, pricing, legal and sign-in. The [platform layout](../../../../apps/devstudio/src/app/(platform)/layout.tsx) provides library search and the login overlay.

1. Read [product direction](../../repo-product-direction/SKILL.md). Match claims to the [feature inventory](../../../../docs/features.md).
2. Add the route under `apps/devstudio/src/app/(platform)` and the screen under `apps/devstudio/src/features/platform/<page>`. Keep the English and Turkish routes on one shared screen.
3. Trace the route to its nearest `RouteFrame`. The platform group alone supplies no frame. If one is missing, compose it at the route boundary with the appropriate header and footer. See the [home route](../../../../apps/devstudio/src/features/platform/home/home-route.tsx). Test the rendered route for one `main#page-content` and a matching skip link.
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
