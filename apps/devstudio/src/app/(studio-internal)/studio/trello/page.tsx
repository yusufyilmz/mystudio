import { notFound } from "next/navigation";

import { format, formatDate, getMessages, type Locale } from "@internal/config/i18n";
import { requirePortfolioAdmin } from "@internal/lib/services/managed-portfolios";
import { TrelloBoardDirectory } from "@internal/trello/pages";
import { TrelloService } from "@internal/trello/service";

import { TrelloDirectoryView } from "@/features/trello/TrelloDirectoryView";
import { TrelloLoadError } from "@/features/trello/TrelloStates";
import { trelloConfig } from "@/lib/boards/get-config";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

export const metadata = { title: "Trello boards" };

async function ConnectedBoards({
  config,
  locale,
}: {
  config: NonNullable<ReturnType<typeof trelloConfig>>;
  locale: Locale;
}) {
  const boards = await new TrelloService(config).boardService.getBoards();
  const { studio } = getMessages(locale);
  if (!boards.success || !boards.data) {
    return (
      <TrelloLoadError
        description={studio.trelloPages.directoryLoadHelp}
        layout="panel"
        locale={locale}
        retryHref="/studio/trello"
        title={studio.trelloPages.directoryLoadError}
      />
    );
  }

  return (
    <TrelloBoardDirectory
      boardHref={(boardId) => `/studio/trello/boards/${encodeURIComponent(boardId)}`}
      boards={boards.data}
      createHref="/studio/trello/new"
      formatActivity={(date) =>
        format(studio.lastBoardActivity, {
          date: formatDate(locale, date, { dateStyle: "medium", timeZone: "UTC" }),
        })
      }
    />
  );
}

export default async function TrelloBoardsPage() {
  const admin = await requirePortfolioAdmin().catch(() => null);
  if (!admin) notFound();

  const config = trelloConfig();
  const locale = await getInterfaceLocale("/studio/trello");

  return (
    <TrelloDirectoryView
      boards={config && <ConnectedBoards config={config} locale={locale} />}
      locale={locale}
    />
  );
}
