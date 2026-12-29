import { type ReactNode, Suspense } from "react";

import { pageForgeIdSchema } from "@internal/types";

import { CollectionsNavigation } from "@/features/pageforge/site-builder/CollectionsNavigation";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { readSiteCollections, readSiteForNavigation } from "@/lib/pageforge/read-site-navigation";
import { collectionsPath } from "@/lib/pageforge/routes";

async function Navigation({ siteId }: { siteId: string }) {
  const site = await readSiteForNavigation(siteId).catch(() => null);
  if (!site) return null;
  const [collections, locale] = await Promise.all([
    readSiteCollections(siteId),
    getInterfaceLocale(collectionsPath(siteId)),
  ]);
  return (
    <CollectionsNavigation
      collections={collections.map(({ slug, title }) => ({ slug, title }))}
      locale={locale}
      siteId={siteId}
    />
  );
}

export default async function CollectionsLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ siteId: string }>;
}) {
  const id = pageForgeIdSchema.safeParse((await params).siteId);
  return (
    <>
      {id.success && isPageForgeEnabled() && (
        <Suspense fallback={null}>
          <Navigation siteId={id.data} />
        </Suspense>
      )}
      {children}
    </>
  );
}
