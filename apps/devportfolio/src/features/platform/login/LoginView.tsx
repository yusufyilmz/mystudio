import type { ComponentProps } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { SiteLoginScreen } from "@mystudio/ui/site-login";

import { appConfig } from "@/config";

type Props = Pick<
  ComponentProps<typeof SiteLoginScreen>,
  "errorCode" | "googleAction" | "routes"
> & {
  configured: boolean;
  locale: Locale;
};

export function LoginView({ configured, errorCode, googleAction, locale, routes }: Props) {
  const { login, legal } = getMessages(locale);
  const tr = locale === "tr";
  return (
    <SiteLoginScreen
      contentId="main"
      errorCode={errorCode}
      googleAction={googleAction}
      initialError={
        configured
          ? undefined
          : tr
            ? "Giriş henüz yapılandırılmadı."
            : "Sign-in is not configured yet."
      }
      labels={login.form}
      legal={{
        and: legal.and,
        googleNotice: legal.googleNotice,
        notice: legal.notice,
        privacy: { title: legal.privacy.title },
        terms: { title: legal.terms.title },
      }}
      routes={routes}
      showBrandRow={false}
      siteText={{
        ...login.siteLoginScreen.mystudio,
        brand: appConfig.brand.mark,
        submitLabel: tr ? "Portfolyomu aç →" : "Open my portfolio →",
      }}
    />
  );
}
