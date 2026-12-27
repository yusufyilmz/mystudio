"use client";

import { useParams, usePathname } from "next/navigation";
import type { ComponentProps } from "react";

import { RouteFrame } from "./RouteFrame";

export function StudioFrame({
  children,
  header,
  footer,
  locale,
  site = false,
}: ComponentProps<typeof RouteFrame> & { site?: boolean }) {
  const params = useParams();
  const chat = usePathname() === "/studio/chat";
  // A site's nested layout has its own server-loaded title.
  if (params?.siteId && !site) return children;
  return (
    <RouteFrame footer={!chat && footer} header={!chat && header} locale={locale}>
      {children}
    </RouteFrame>
  );
}
