import { getMessages, type Locale } from "@internal/config/i18n";
import { Button } from "@mystudio/ui/button";
import { PageState } from "@mystudio/ui/page-state";

import { sitesPath } from "@/lib/pageforge/routes";

export function TemplateUnavailable({ locale }: { locale: Locale }) {
  const labels = getMessages(locale).studio.sites;
  return (
    <PageState
      actions={<Button href={`${sitesPath}/templates`}>{labels.browse}</Button>}
      description={labels.chooseTemplate}
      title={labels.missingTemplate}
      variant="unavailable"
    />
  );
}
