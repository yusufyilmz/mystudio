import { notFound } from "next/navigation";

import { TrelloBoardWorkspace } from "@internal/trello/pages";
import { Button } from "@mystudio/ui/button";
import { StudioPage } from "@mystudio/ui/studio";
import { Toast } from "@mystudio/ui/toast";

import { boardLists, openBoard } from "@/lib/boards/get-board-access";

import { updateBoard } from "./actions";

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
  const [lists, cards] = access.ok
    ? await Promise.all([boardLists(boardId), access.service.getCardsOnBoard(boardId)])
    : [];

  return (
    <StudioPage back={{ href: "/studio/trello", label: "← All boards" }} width="2xl">
      {access.ok && lists && cards?.success && Array.isArray(cards.data) ? (
        <TrelloBoardWorkspace
          action={updateBoard.bind(null, boardId)}
          board={access.board}
          cards={cards.data.filter(({ closed }) => !closed)}
          cardsHref={`/studio/trello/boards/${boardId}/cards`}
          lists={lists}
        >
          {children}
        </TrelloBoardWorkspace>
      ) : (
        <Toast
          description={
            <>
              Check the connection and reload the board.
              <span className="mt-xs block">
                <Button href={`/studio/trello/boards/${boardId}`} variant="outline">
                  Try again
                </Button>
              </span>
            </>
          }
          title="Could not load this board"
          type="danger"
        />
      )}
    </StudioPage>
  );
}
