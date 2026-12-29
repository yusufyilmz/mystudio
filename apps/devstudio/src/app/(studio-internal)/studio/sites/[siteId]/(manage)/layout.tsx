import { type ReactNode, Suspense } from "react";

import { pageForgeIdSchema } from "@internal/types";

import { SiteSidebar } from "@/features/pageforge/site-builder/SiteSidebar";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { customDomainsEnabled } from "@/lib/pageforge/publishing/domain-routing";
import { readSiteForNavigation } from "@/lib/pageforge/read-site-navigation";
import { sitePath } from "@/lib/pageforge/routes";

async function SiteNavigation({ siteId }: { siteId: string }) {
  const site = await readSiteForNavigation(siteId).catch(() => null);
  if (!site) return null;
  return (
    <SiteSidebar
      domains={customDomainsEnabled() && Boolean(site.handle)}
      locale={await getInterfaceLocale(sitePath(siteId))}
      siteId={siteId}
      title={site.settings.title}
    />
  );
}

export default async function ManageSiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ siteId: string }>;
}) {
  const id = pageForgeIdSchema.safeParse((await params).siteId);
  if (!id.success || !isPageForgeEnabled()) return children;

  return (
    <div className="grid min-w-0 items-start lg:grid-cols-[auto_minmax(0,1fr)]">
      <Suspense fallback={null}>
        <SiteNavigation siteId={id.data} />
      </Suspense>
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">{children}</div>
    </div>
  );
}
