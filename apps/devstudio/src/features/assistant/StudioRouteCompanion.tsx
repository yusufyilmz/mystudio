"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { StudioCompanion } from "@internal/assistant/companion/ui";
import type { Locale } from "@internal/config/i18n";
import { RouterLink, type RouterLinkProps } from "@mystudio/ui/link";

import { studioFieldClass } from "@/components/styles/studio-field";
import { sitesPath } from "@/lib/pageforge/routes";

function ChatLink(props: RouterLinkProps) {
  return <RouterLink {...props} prefetch={false} scroll={false} />;
}

// The Studio layout persists across client navigations. Keep the launcher and
// chat return path in sync with the current page, including back and forward.
export function StudioRouteCompanion({ locale }: { locale: Locale }) {
  const path = usePathname();
  const [body, setBody] = useState<HTMLElement | null>(null);
  useEffect(() => setBody(document.body), []);
  if (!body) return null;
  if (path === "/studio/chat" || path.endsWith("/edit") || path.endsWith("/preview")) return null;
  const pageEditor = /^\/studio\/sites\/[^/]+\/pages\/[^/]+$/.test(path);
  const builder = path === sitesPath || path.startsWith(`${sitesPath}/`);
  // The Studio layout sits inside the page's `main`, and a floating helper does not belong there.
  return createPortal(
    <div
      className={
        builder
          ? "contents [@media(max-width:64rem)]:[--agent-companion-bottom:calc(4.5rem+env(safe-area-inset-bottom))] [@media(max-width:64rem)]:[body:has([data-page=studio]_[data-dock]_[aria-expanded=true])_&]:[--agent-companion-bottom:calc(4.5rem+min(58dvh,30rem)+env(safe-area-inset-bottom))]"
          : "contents"
      }
    >
      <div className={`contents ${studioFieldClass}`}>
        <StudioCompanion
          defaultSide={builder ? "left" : "right"}
          linkAs={pageEditor ? undefined : ChatLink}
          locale={locale}
          origin={path}
          paused={builder}
          signedIn
        />
      </div>
    </div>,
    body,
  );
}
