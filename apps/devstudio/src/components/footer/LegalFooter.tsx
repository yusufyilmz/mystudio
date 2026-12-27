import type { Locale } from "@internal/config/i18n";
import { PageFooter } from "@mystudio/ui/footer";

import { platformLayoutLabels } from "@/lib/i18n/labels";

/** The footer of the sign-in and legal pages. */
export function LegalFooter({ locale }: { locale: Locale }) {
  const { footerGroups, footerLabels, homeHref } = platformLayoutLabels(locale);
  return (
    <PageFooter
      footerGroups={footerGroups}
      footerLabels={footerLabels}
      homeHref={homeHref}
      variant="platform"
    />
  );
}
