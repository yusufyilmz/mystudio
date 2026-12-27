"use client";

import { getMessages, type Locale } from "@internal/config/i18n";
import { useAppLocale } from "@internal/config/i18n/react";
import { PageFrame, type PageFrameProps } from "@mystudio/ui/page-shell";

const portfolioAnchor = (index: number) => `page-section-${index}`;

type RouteFrameProps = Pick<PageFrameProps, "children" | "header" | "footer"> & {
  locale?: Locale;
};

export function RouteFrame({ locale, ...frame }: RouteFrameProps) {
  const language = useAppLocale();
  return (
    <PageFrame
      {...frame}
      foreground={{ pointerCircle: true }}
      navigator={{ getFallbackId: portfolioAnchor }}
      skipLabel={getMessages(locale ?? language).home.homePage.skipToContent}
    />
  );
}
