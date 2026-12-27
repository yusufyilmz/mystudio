import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { LegalFooter } from "@/components/footer/LegalFooter";
import { PlatformHeader } from "@/components/header/PlatformHeader";
import { RouteFrame } from "@/components/layout/RouteFrame";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

export default async function AuthRoute({ children }: { children: React.ReactNode }) {
  const [action, locale] = await Promise.all([getHomeAction(), getInterfaceLocale("/login")]);
  return (
    <RouteFrame
      footer={<LegalFooter locale={locale} />}
      header={
        <PlatformHeader
          hideAction
          locale={locale}
          saveLocaleAction={action.signedIn ? saveAccountLocaleAction : undefined}
        />
      }
      locale={locale}
    >
      {children}
    </RouteFrame>
  );
}
