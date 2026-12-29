import { notFound } from "next/navigation";

import { getMessages } from "@internal/config/i18n";
import { FormError, SiteSettings } from "@internal/pageforge/site-builder";
import { pageForgeIdSchema } from "@internal/types";
import { StudioPage } from "@mystudio/ui/studio";

import { claimSiteHandle, saveSiteSettings } from "@/actions/pageforge/sites";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { requirePageForgeBuilder } from "@/lib/pageforge/access/builder-access";
import { sitePath } from "@/lib/pageforge/routes";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{ error?: string; editor?: string; handle?: string; settings?: string }>;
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
  const [pages, usage] = await Promise.all([drafts.listPages(id), drafts.usage(id)]);
  return (
    <StudioPage back={{ href: back, label: labels.back }} title={labels.settings} width="xl">
      <FormError error={query.error} locale={locale} />
      <SiteSettings
        claimHandle={claimSiteHandle.bind(null, id)}
        handleSaved={query.handle === "saved"}
        locale={locale}
        pages={pages}
        save={saveSiteSettings.bind(null, id)}
        settingsSaved={query.settings === "saved"}
        site={site}
        usage={usage}
      />
    </StudioPage>
  );
}
