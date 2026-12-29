import { notFound } from "next/navigation";

import { getMessages } from "@internal/config/i18n";
import { TrelloBoardWorkspace } from "@internal/trello/pages";
import { StudioPage } from "@mystudio/ui/studio";

import { updateBoard } from "@/actions/trello/board";
import { TrelloLoadError } from "@/features/trello/TrelloStates";
import { boardLists, openBoard } from "@/lib/boards/get-board-access";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";

export const metadata = { title: "Trello board" };

export default async function TrelloWorkspacePage({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ boardId: string }>;
}) {
  const { boardId } = await params;
  const access = await openBoard(boardId);
  if (!access) notFound();
  const path = `/studio/trello/boards/${boardId}`;
  const [[lists, cards], locale] = await Promise.all([
    access.ok
      ? Promise.all([boardLists(boardId), access.service.getCardsOnBoard(boardId)])
      : ([] as const),
    getInterfaceLocale(path),
  ]);
  const { trelloPages } = getMessages(locale).studio;

  if (!access.ok || !lists || !cards?.success || !Array.isArray(cards.data)) {
    return (
      <TrelloLoadError
        description={trelloPages.boardLoadHelp}
        layout="page"
        locale={locale}
        retryHref={path}
        title={trelloPages.boardLoadError}
      />
    );
  }

  return (
    <StudioPage back={{ href: "/studio/trello", label: trelloPages.allBoards }} width="2xl">
      <TrelloBoardWorkspace
        action={updateBoard.bind(null, boardId)}
        board={access.board}
        cards={cards.data.filter(({ closed }) => !closed)}
        cardsHref={`${path}/cards`}
        lists={lists}
      >
        {children}
      </TrelloBoardWorkspace>
    </StudioPage>
  );
}
