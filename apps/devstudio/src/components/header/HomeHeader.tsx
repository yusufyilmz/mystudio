import type { ReactNode } from "react";

import type { Locale } from "@internal/config/i18n";
import type { PageAction } from "@internal/types";

import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { localizeAction } from "@/actions/home/localize-action";
import { PageLanguage } from "@/components/page-language/PageLanguage";

import { PlatformHeader } from "./PlatformHeader";

/** The homepage header, with the visitor's own action and account menu. */
export function HomeHeader({
  accountMenu,
  action,
  locale,
}: {
  accountMenu: ReactNode;
  action: PageAction;
  locale: Locale;
}) {
  return (
    <PlatformHeader
      accountMenu={action.signedIn ? accountMenu : null}
      homeAction={localizeAction(action, locale)}
      language={
        <PageLanguage
          compact
          homePage
          locale={locale}
          saveLocaleAction={action.signedIn ? saveAccountLocaleAction : undefined}
        />
      }
      locale={locale}
    />
  );
}
