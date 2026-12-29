import { notFound } from "next/navigation";

import { getMessages } from "@internal/config/i18n";
import { getPageForgeReleases } from "@internal/lib/services/pageforge-releases";
import { FormError, SiteImages } from "@internal/pageforge/site-builder";
import { pageForgeIdSchema } from "@internal/types";
import { StudioPage } from "@mystudio/ui/studio";

import { changeImageApproval } from "@/actions/pageforge/sites";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { requirePageForgeBuilder } from "@/lib/pageforge/access/builder-access";
import { sitePath } from "@/lib/pageforge/routes";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{ error?: string; editor?: string; media?: string }>;
}) {
  const drafts = await requirePageForgeBuilder();
  const scope = pageForgeIdSchema.safeParse((await params).siteId);
  if (!scope.success) notFound();
  const id = scope.data;
  const site = await drafts.readSite(id);
  if (!site) notFound();
  const query = await searchParams;
  const locale = await getInterfaceLocale(sitePath(id));
  const labels = getMessages(locale).studio.sites;
  const back = sitePath(id) + (query.editor === "simple" ? "?editor=simple" : "");
  const assets = await (await getPageForgeReleases()).listAssets(id);
  return (
    <StudioPage back={{ href: back, label: labels.back }} title={site.settings.title} width="xl">
      <FormError error={query.error} locale={locale} />
      <SiteImages
        assets={assets}
        assetsUrl={`/api/studio/sites/${id}/assets`}
        result={query.media}
        setApproval={changeImageApproval.bind(null, id)}
      />
    </StudioPage>
  );
}
