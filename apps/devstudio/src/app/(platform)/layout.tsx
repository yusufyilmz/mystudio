import type { ReactNode } from "react";

import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { ProfileMenu } from "@/components/account-menu";
import { PlatformFrame } from "@/components/layout/PlatformFrame";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { newSitePath } from "@/lib/pageforge/routes";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

export default async function PlatformLayout({
  children,
  auth,
}: {
  children: ReactNode;
  auth: ReactNode;
}) {
  const [action, locale] = await Promise.all([getHomeAction(), getInterfaceLocale()]);
  return (
    <PlatformFrame
      accountMenu={action.signedIn ? <ProfileMenu action={action} /> : null}
      action={action}
      auth={auth}
      createHref={isPageForgeEnabled() ? newSitePath : undefined}
      locale={locale}
      saveLocaleAction={action.signedIn ? saveAccountLocaleAction : undefined}
    >
      {children}
    </PlatformFrame>
  );
}
