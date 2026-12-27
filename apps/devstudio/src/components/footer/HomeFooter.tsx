import type { Locale } from "@internal/config/i18n";
import type { PageAction } from "@internal/types";
import { PageFooter } from "@mystudio/ui/footer";

import type { LocaleSaveState } from "@/actions/account/save-account-locale";
import { PageLanguage } from "@/components/page-language/PageLanguage";
import { platformLayoutLabels } from "@/lib/i18n/labels";

/** The homepage footer. */
export function HomeFooter({
  action,
  createHref,
  locale,
  saveLocaleAction,
}: {
  action: PageAction;
  createHref?: string;
  locale: Locale;
  saveLocaleAction?: (locale: Locale) => Promise<LocaleSaveState>;
}) {
  const { footerGroups, footerLabels, homeHref } = platformLayoutLabels(locale, action);
  return (
    // Keep the footer controls clear of the floating assistant at its default dock.
    <div className="[--footer-control-inset:clamp(0px,812px-50vw,12rem)] max-md:pb-20">
      <PageFooter
        appearance
        createHref={createHref}
        footerGroups={footerGroups}
        footerLabels={footerLabels}
        homeHref={homeHref}
        language={
          <PageLanguage compact homePage locale={locale} saveLocaleAction={saveLocaleAction} />
        }
        variant="platform"
      />
    </div>
  );
}
