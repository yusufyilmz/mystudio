"use client";

import { useParams, usePathname } from "next/navigation";

import { getMessages, type Locale } from "@internal/config/i18n";
import { useAppLocale } from "@internal/config/i18n/react";
import { PageFrame, type PageFrameProps } from "@mystudio/ui/page-shell";

const portfolioAnchor = (index: number) => `page-section-${index}`;

type RouteFrameProps = Pick<PageFrameProps, "children" | "header" | "footer"> & {
  locale?: Locale;
  studio?: "workspace" | "site";
};

export function RouteFrame({ children, header, footer, locale, studio }: RouteFrameProps) {
  const language = useAppLocale();
  const params = useParams();
  const pathname = usePathname();
  // Studio persists across client navigation. The site layout supplies its own title.
  if (studio === "workspace" && params?.siteId) return children;
  const chat = studio && pathname === "/studio/chat";
  return (
    <PageFrame
      footer={!chat && footer}
      foreground={{ pointerCircle: true }}
      header={!chat && header}
      navigator={{ getFallbackId: portfolioAnchor }}
      skipLabel={getMessages(locale ?? language).home.homePage.skipToContent}
    >
      {studio && <span data-keep-skip-link hidden />}
      {children}
    </PageFrame>
  );
}
