import { getMessages, type Locale } from "@internal/config/i18n";
import { Button } from "@mystudio/ui/button";
import { PageState } from "@mystudio/ui/page-state";

export function JobsLoadError({ locale, retryHref }: { locale: Locale; retryHref: string }) {
  const { studio } = getMessages(locale);

  return (
    <PageState
      actions={
        <Button href={retryHref} variant="outline">
          {studio.retry}
        </Button>
      }
      description={studio.jobsLoadError}
      title={studio.menu.jobHunter}
      variant="load-error"
    />
  );
}
