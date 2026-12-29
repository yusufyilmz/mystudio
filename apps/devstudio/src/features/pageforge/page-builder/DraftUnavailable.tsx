import { getMessages, type Locale } from "@internal/config/i18n";
import { Button } from "@mystudio/ui/button";
import { PageState } from "@mystudio/ui/page-state";

import { sitesPath } from "@/lib/pageforge/routes";

export function DraftUnavailable({ locale, retry }: { locale: Locale; retry: string }) {
  const copy = getMessages(locale).studio.draftRecovery;
  return (
    <PageState
      actions={
        <>
          <Button href={retry}>{copy.retry}</Button>
          <Button href={sitesPath} variant="outline">
            {copy.back}
          </Button>
        </>
      }
      description={`${copy.warning} ${copy.description}`}
      title={copy.title}
      variant="unavailable"
    />
  );
}
