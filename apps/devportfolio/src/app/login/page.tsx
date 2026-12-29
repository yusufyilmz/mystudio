import { supabaseConfigured } from "@mystudio/services/auth/config";

import { appConfig } from "@/config";
import { env } from "@/env";
import { LoginView } from "@/features/platform/login/LoginView";
import { getLocale } from "@/utils/locale";
import { withLayout } from "@/utils/origins";

export const metadata = {
  robots: { follow: false, index: false },
  title: { absolute: appConfig.brand.name },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[]; layout?: string | string[] }>;
}) {
  const { error, layout } = await searchParams;
  const locale = await getLocale();
  const configured = supabaseConfigured(env);
  return (
    <LoginView
      configured={configured}
      errorCode={typeof error === "string" ? error : undefined}
      googleAction={configured ? withLayout(appConfig.routes.authGoogle, layout) : undefined}
      locale={locale}
      routes={{
        backHref: locale === "tr" ? "/tr" : "/",
        privacyHref: `${env.MYDEVSTUDIO_ORIGIN}/auth/privacy`,
        sessionEndpoint: appConfig.routes.authSession,
        successPath: withLayout(appConfig.routes.start, layout),
        termsHref: `${env.MYDEVSTUDIO_ORIGIN}/auth/terms`,
      }}
    />
  );
}
