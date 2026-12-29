import { getMessages, type Locale } from "@internal/config/i18n";
import { Button } from "@mystudio/ui/button";
import { RouterLink } from "@mystudio/ui/link";
import { PageState, type PageStateLayout } from "@mystudio/ui/page-state";
import { ViewState } from "@mystudio/ui/view-state";

const directoryHref = "/studio/trello";

export function TrelloLoadError({
  description = "",
  layout,
  locale,
  retryHref,
  title,
}: {
  description?: string;
  layout: Extract<PageStateLayout, "inline" | "panel" | "page">;
  locale: Locale;
  retryHref: string;
  title: string;
}) {
  const { studio } = getMessages(locale);

  return (
    <PageState
      actions={
        <>
          <Button
            href={retryHref}
            linkAs={layout === "page" ? undefined : RouterLink}
            variant="outline"
          >
            {studio.retry}
          </Button>
          {layout === "page" && (
            <Button href={directoryHref} variant="outline">
              {studio.trelloPages.allBoards}
            </Button>
          )}
        </>
      }
      description={description}
      layout={layout}
      level={layout === "page" ? 1 : 2}
      title={title}
      variant="load-error"
    />
  );
}

export function TrelloLoading({
  layout,
  title,
}: {
  layout: Extract<PageStateLayout, "inline" | "panel">;
  title: string;
}) {
  return <PageState description="" layout={layout} level={2} title={title} variant="loading" />;
}

export function TrelloDisconnected({ locale, back = false }: { locale: Locale; back?: boolean }) {
  const { studio } = getMessages(locale);

  return (
    <ViewState
      actions={
        back && (
          <Button href={directoryHref} variant="outline">
            {studio.trelloPages.allBoards}
          </Button>
        )
      }
      description={studio.trelloPages.disconnectedHelp}
      layout="panel"
      level={2}
      title={studio.trelloPages.disconnected}
      type="ghost"
    />
  );
}
