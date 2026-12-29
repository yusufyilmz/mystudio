import type { ReactNode } from "react";

import { urls } from "@internal/config";
import type { Locale } from "@internal/config/i18n";
import type { PageAction } from "@internal/types";
import { ThemePreviewProvider } from "@mystudio/ui/preview-theme";

import { HomeCTASection } from "./sections/HomeCTASection";
import { HomeFAQSection } from "./sections/HomeFAQSection";
import { HomeHeroSection } from "./sections/HomeHeroSection";
import { HomeLibrarySection } from "./sections/HomeLibrarySection";
import { HomeStudioSection } from "./sections/HomeStudioSection";
import { HomeThemeSection } from "./sections/HomeThemeSection";
import { HomeWebsitesSection } from "./sections/HomeWebsitesSection";

export const portfolioExampleHref = "/portfolios/examples/maya-chen";

// Defer painting at page width so the narrower sections can show lifted cards and shadows.
const deferredSection = "[contain-intrinsic-size:auto_720px] [content-visibility:auto]";

/** Matching PageForge starter for each sample site; blog has no starter yet. */
const starterIds = {
  restaurant: "restaurant-menu",
  services: "service-event",
  shop: "showroom",
} as const;

function templateHref(starter?: string) {
  return starter ? `/studio/sites/templates?starter=${starter}` : "/studio/sites/templates";
}

/** The V12 homepage: every region reuses the established homepage compositions. */
export function HomePage({
  action,
  chatLauncher,
  createHref,
  libraryQuery,
  locale = "en",
}: {
  action: PageAction;
  chatLauncher?: ReactNode;
  /** PageForge creation route; omitted when PageForge is unavailable. */
  createHref?: string;
  libraryQuery?: string;
  locale?: Locale;
}) {
  return (
    <div className="overflow-x-clip">
      <HomeHeroSection action={action} createHref={createHref} locale={locale} />
      <div className={`@container ${deferredSection}`}>
        <HomeWebsitesSection
          hrefs={{
            portfolio: portfolioExampleHref,
            ...(createHref && {
              blog: templateHref(),
              restaurant: templateHref(starterIds.restaurant),
              services: templateHref(starterIds.services),
              shop: templateHref(starterIds.shop),
            }),
          }}
          locale={locale}
        />
      </div>
      {chatLauncher}
      <div className={deferredSection}>
        <HomeStudioSection
          hrefs={{
            fitness: urls.base.fitnessPublic,
            pageforge: createHref,
            portfolio: portfolioExampleHref,
            sections: "#section-library",
            studio: action.href,
            themes: "#themes",
          }}
          locale={locale}
        />
      </div>
      <ThemePreviewProvider>
        <div className={deferredSection}>
          <HomeThemeSection locale={locale} />
        </div>
        <div className={deferredSection}>
          <HomeLibrarySection action={action} initialQuery={libraryQuery} locale={locale} />
        </div>
      </ThemePreviewProvider>
      <div className={deferredSection}>
        <HomeFAQSection locale={locale} />
      </div>
      <div className={deferredSection}>
        <HomeCTASection action={action} createHref={createHref} locale={locale} />
      </div>
    </div>
  );
}
