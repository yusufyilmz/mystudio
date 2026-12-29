import { notFound } from "next/navigation";

import { listManagedPortfolios } from "@internal/lib/services/managed-portfolios";

import { createManagedPortfolioAction } from "@/actions/portfolios/managed";
import { ManagedPortfoliosView } from "@/features/pageforge/portfolios/managed-portfolios/ManagedPortfoliosView";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

export default async function PortfolioManager({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const raw = Number((await searchParams).page ?? 0);
  const page = Number.isSafeInteger(raw) && raw >= 0 ? Math.min(raw, 100000) : 0;
  const result = await listManagedPortfolios(page).catch(() => notFound());

  return (
    <ManagedPortfoliosView
      createAction={createManagedPortfolioAction}
      locale={await getInterfaceLocale("/studio/portfolios")}
      page={page}
      result={result}
    />
  );
}
