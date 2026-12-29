import type { ComponentProps } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { TrelloBoardCreateForm } from "@internal/trello/pages";
import { PageBanner } from "@mystudio/ui/page-banner";
import { StudioPage } from "@mystudio/ui/studio";

import { TrelloDisconnected } from "./TrelloStates";

export function TrelloCreateView({
  action,
  locale,
}: {
  action?: ComponentProps<typeof TrelloBoardCreateForm>["action"];
  locale: Locale;
}) {
  const { studio } = getMessages(locale);

  return (
    <StudioPage width="xl">
      <PageBanner
        description={studio.trelloPages.createDescription}
        eyebrow={studio.menu.trello}
        sticky
        title={studio.trelloPages.createTitle}
      />
      {action ? (
        <TrelloBoardCreateForm action={action} boardsHref="/studio/trello" />
      ) : (
        <TrelloDisconnected back locale={locale} />
      )}
    </StudioPage>
  );
}
