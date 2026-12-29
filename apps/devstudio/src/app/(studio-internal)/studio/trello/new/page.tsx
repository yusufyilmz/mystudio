import { notFound } from "next/navigation";

import { requirePortfolioAdmin } from "@internal/lib/services/managed-portfolios";

import { createTrelloBoard } from "@/actions/trello/create-board";
import { TrelloCreateView } from "@/features/trello/TrelloCreateView";
import { trelloConfig } from "@/lib/boards/get-config";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

export const metadata = { title: "Create Trello board" };

export default async function CreateTrelloBoardPage() {
  const admin = await requirePortfolioAdmin().catch(() => null);
  if (!admin) notFound();

  return (
    <TrelloCreateView
      action={trelloConfig() ? createTrelloBoard : undefined}
      locale={await getInterfaceLocale("/studio/trello/new")}
    />
  );
}
