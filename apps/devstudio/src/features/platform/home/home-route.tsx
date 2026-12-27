import { HomeChatLauncher, PublicChat } from "@internal/assistant/chat/ui";
import { StudioCompanion } from "@internal/assistant/companion/ui";
import type { Locale } from "@internal/config/i18n";

import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { localizeAction } from "@/actions/home/localize-action";
import { ProfileMenu } from "@/components/account-menu";
import { HomeFooter } from "@/components/footer/HomeFooter";
import { PlatformHeader } from "@/components/header/PlatformHeader";
import { RouteFrame } from "@/components/layout/RouteFrame";
import { HomePage } from "@/features/platform/home/HomePage";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { newSitePath } from "@/lib/pageforge/routes";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

/** The English homepage at `/` and the Turkish homepage at `/tr` share this route body. */
export async function renderHome(locale: Locale, preview = false) {
  if (preview)
    return (
      <RouteFrame locale={locale}>
        <PublicChat locale={locale} />
      </RouteFrame>
    );
  const action = localizeAction(await getHomeAction(), locale);
  // The new-site route sends signed-out visitors through sign-in and back.
  const createHref = isPageForgeEnabled() ? newSitePath : undefined;
  const saveLocaleAction = action.signedIn ? saveAccountLocaleAction : undefined;
  return (
    <RouteFrame
      footer={
        <HomeFooter
          action={action}
          createHref={createHref}
          locale={locale}
          saveLocaleAction={saveLocaleAction}
        />
      }
      header={
        <PlatformHeader
          accountMenu={action.signedIn ? <ProfileMenu action={action} /> : null}
          homeAction={action}
          locale={locale}
          saveLocaleAction={saveLocaleAction}
        />
      }
      locale={locale}
    >
      <HomePage
        action={action}
        chatLauncher={<HomeChatLauncher locale={locale} signedIn={action.signedIn} />}
        createHref={createHref}
        locale={locale}
      />
      <StudioCompanion
        locale={locale}
        origin={locale === "tr" ? "/tr" : "/"}
        signedIn={action.signedIn}
      />
    </RouteFrame>
  );
}
