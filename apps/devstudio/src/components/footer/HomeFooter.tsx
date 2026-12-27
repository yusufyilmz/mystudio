import type { Locale } from "@internal/config/i18n";
import type { PageAction } from "@internal/types";
import { PageFooter } from "@mystudio/ui/footer";

import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { localizeAction } from "@/actions/home/localize-action";
import { PageLanguage } from "@/components/page-language/PageLanguage";
import { platformLayoutLabels } from "@/lib/i18n/labels";

/** The homepage footer. */
export function HomeFooter({
  action,
  createHref,
  locale,
}: {
  action: PageAction;
  createHref?: string;
  locale: Locale;
}) {
  const { footerGroups, footerLabels, homeHref } = platformLayoutLabels(
    locale,
    localizeAction(action, locale),
  );
  return (
    // Keep the footer controls clear of the floating assistant at its default dock.
    <div className="[--footer-control-inset:clamp(0px,760px-50vw,9rem)] max-md:pb-20">
      <PageFooter
        createHref={createHref}
        footerGroups={footerGroups}
        footerLabels={footerLabels}
        homeHref={homeHref}
        language={
          <PageLanguage
            homePage
            locale={locale}
            saveLocaleAction={action.signedIn ? saveAccountLocaleAction : undefined}
          />
        }
        variant="platform"
      />
    </div>
  );
}
