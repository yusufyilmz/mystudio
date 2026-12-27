"use client";

import { useSearchParams, useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

import type { Locale } from "@internal/config/i18n";
import type { PageAction } from "@internal/types";

import { HomeFooter } from "@/components/footer/HomeFooter";
import { LegalFooter } from "@/components/footer/LegalFooter";
import { HomeHeader } from "@/components/header/HomeHeader";
import { PlatformHeader } from "@/components/header/PlatformHeader";

import { RouteFrame } from "./RouteFrame";

type PlatformFrameProps = {
  accountMenu: ReactNode;
  action: PageAction;
  children: ReactNode;
  createHref?: string;
  locale: Locale;
};

export function PlatformFrame({
  accountMenu,
  action,
  children,
  createHref,
  locale,
}: PlatformFrameProps) {
  // The children segment stays on the underlying screen while @auth opens.
  const segment = useSelectedLayoutSegment();
  const search = useSearchParams();
  if (segment === null || segment === "tr") {
    const language = segment === "tr" ? "tr" : "en";
    const preview = search.get("chat") === "preview";
    return (
      <RouteFrame
        footer={
          !preview && <HomeFooter action={action} createHref={createHref} locale={language} />
        }
        header={
          !preview && <HomeHeader accountMenu={accountMenu} action={action} locale={language} />
        }
        locale={language}
      >
        {children}
      </RouteFrame>
    );
  }
  if (segment === "login" || segment === "auth") {
    return (
      <RouteFrame
        footer={<LegalFooter locale={locale} />}
        header={<PlatformHeader hideAction={segment === "login"} locale={locale} />}
        locale={locale}
      >
        {children}
      </RouteFrame>
    );
  }
  return <RouteFrame>{children}</RouteFrame>;
}
