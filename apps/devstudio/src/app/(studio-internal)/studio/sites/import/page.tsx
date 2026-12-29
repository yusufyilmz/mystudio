import { applySiteImport, reviewSiteImport } from "@/actions/pageforge/import";
import { SiteImportView } from "@/features/pageforge/site-builder/SiteImportView";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { requirePageForgeBuilder } from "@/lib/pageforge/access/builder-access";

export default async function SiteImportPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePageForgeBuilder();
  const { error } = await searchParams;
  return (
    <SiteImportView
      apply={applySiteImport}
      error={error}
      locale={await getInterfaceLocale("/studio/sites/import")}
      review={reviewSiteImport}
    />
  );
}
