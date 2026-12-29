import { type ReactNode, Suspense } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { Button } from "@mystudio/ui/button";
import { RouterLink } from "@mystudio/ui/link";
import { StudioPage } from "@mystudio/ui/studio";

import { TrelloDisconnected, TrelloLoading } from "./TrelloStates";

export function TrelloDirectoryView({ boards, locale }: { boards: ReactNode; locale: Locale }) {
  const { studio } = getMessages(locale);
  const { create, directoryDescription, directoryLoading } = studio.trelloPages;

  return (
    <StudioPage
      actions={
        boards && (
          <Button href="/studio/trello/new" linkAs={RouterLink} variant="primary">
            {create}
          </Button>
        )
      }
      description={directoryDescription}
      title={studio.menu.trello}
      width="xl"
    >
      {boards ? (
        <Suspense fallback={<TrelloLoading layout="panel" title={directoryLoading} />}>
          {boards}
        </Suspense>
      ) : (
        <TrelloDisconnected locale={locale} />
      )}
    </StudioPage>
  );
}
