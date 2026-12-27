import { headers } from "next/headers";

import { House, Lock, LogIn } from "lucide-react";

import { urls } from "@internal/config";
import { getMessages } from "@internal/config/i18n";
import { Background } from "@mystudio/ui/background";
import { Button } from "@mystudio/ui/button";
import { PageState } from "@mystudio/ui/page-state";

import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import {
  customDomainsEnabled,
  isHostedPageForgeHost,
} from "@/lib/pageforge/publishing/domain-routing";

export default async function MissingSite() {
  const request = await headers();
  const locale = await getInterfaceLocale(request.get("x-profile-path") ?? "/404");
  const hostname = URL.parse(`http://${request.get("host") ?? ""}`)?.hostname.replace(/\.$/, "");
  const platformOrigin =
    hostname && customDomainsEnabled() && !isHostedPageForgeHost(hostname)
      ? urls.studio.siteUrl()
      : undefined;
  const home = locale === "tr" ? "/tr" : "/";
  const copy = getMessages(locale).pages.publicPageUnavailable;
  const homeHref = platformOrigin ? new URL(home, platformOrigin).href : home;
  const signInHref = platformOrigin ? new URL("/login", platformOrigin).href : "/login";

  return (
    <Background data-mode="dark" data-theme="platform" effect="spotlight" radius="none">
      <PageState
        actions={
          <>
            <Button className="h-auto min-h-11" href={homeHref} startIcon={<House />}>
              {copy.goHome}
            </Button>
            <Button
              className="h-auto min-h-11"
              href={signInHref}
              size="lg"
              startIcon={<LogIn />}
              variant="outline"
            >
              {copy.signIn}
            </Button>
          </>
        }
        description={copy.message}
        eyebrow={copy.eyebrow}
        icon={<Lock className="size-6" />}
        lang={locale}
        layout="standalone"
        title={copy.title}
        tone="neutral"
        variant="unavailable"
      />
    </Background>
  );
}
