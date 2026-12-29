import type { Locale } from "@internal/config/i18n";
import { PageFooter } from "@mystudio/ui/footer";
import { RouterLink } from "@mystudio/ui/link";

import type { LocaleSaveState } from "@/actions/account/save-account-locale";
import { PageLanguage } from "@/components/page-language/PageLanguage";
import { type PlatformAction, platformFooterLabels } from "@/lib/i18n/labels";

/** The footer shared by MyStudio's product pages. */
export function PlatformFooter({
  action,
  createHref,
  homePage = false,
  locale,
  saveLocaleAction,
}: {
  action?: PlatformAction;
  createHref?: string;
  homePage?: boolean;
  locale: Locale;
  saveLocaleAction?: (locale: Locale) => Promise<LocaleSaveState>;
}) {
  const { footerGroups, footerLabels, homeHref } = platformFooterLabels(locale, action, homePage);
  return (
    // Keep the footer controls clear of the floating assistant at its default dock.
    <div className="[--footer-control-inset:clamp(0px,812px-50vw,12rem)] max-md:pb-20">
      <PageFooter
        appearance
        createHref={createHref}
        footerGroups={footerGroups.map((group) => ({
          ...group,
          links: group.links.map((link) => ({ ...link, linkAs: RouterLink })),
        }))}
        footerLabels={footerLabels}
        homeHref={homeHref}
        language={<PageLanguage compact locale={locale} saveLocaleAction={saveLocaleAction} />}
        variant="platform"
      />
    </div>
  );
}
