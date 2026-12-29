import { notFound } from "next/navigation";

import { getPageForgeReleases } from "@internal/lib/services/pageforge-releases";
import { pageForgeIdSchema } from "@internal/types";

import { applySiteLookAction, proposeSiteLookAction } from "@/actions/pageforge/look";
import { addStarterPage, manageSitePage, restoreDraftPage } from "@/actions/pageforge/sites";
import { saveSiteTheme } from "@/actions/pageforge/theme";
import { SiteBuilder } from "@/features/pageforge/site-builder/SitesView";
import { premiumAiConfigured } from "@/lib/billing/server";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { requirePageForgeBuilder } from "@/lib/pageforge/access/builder-access";
import { customDomainsEnabled } from "@/lib/pageforge/publishing/domain-routing";

export default async function SitePage({
  params,
  searchParams,
}: {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{
    editor?: string;
    error?: string;
  }>;
}) {
  const drafts = await requirePageForgeBuilder();
  const scope = pageForgeIdSchema.safeParse((await params).siteId);
  if (!scope.success) notFound();
  const id = scope.data;
  const site = await drafts.readSite(id);
  if (!site) notFound();
  const releases = await getPageForgeReleases();
  const [pages, archived, { editor, error }, review] = await Promise.all([
    drafts.listPages(id),
    drafts.listPages(id, true),
    searchParams,
    releases.review(id),
  ]);

  return (
    <SiteBuilder
      addTemplate={addStarterPage.bind(null, id)}
      archived={archived}
      customDomains={customDomainsEnabled()}
      error={error}
      livePages={review && !review.active ? [] : review?.livePages}
      locale={await getInterfaceLocale("/studio/sites")}
      lookAssistant={
        editor === "simple" && premiumAiConfigured()
          ? {
              apply: applySiteLookAction.bind(null, id),
              propose: proposeSiteLookAction.bind(null, id),
            }
          : undefined
      }
      manage={manageSitePage.bind(null, id)}
      pages={pages}
      restore={restoreDraftPage.bind(null, id)}
      saveTheme={saveSiteTheme.bind(null, id)}
      simpleEditor={editor === "simple"}
      site={site}
    />
  );
}
