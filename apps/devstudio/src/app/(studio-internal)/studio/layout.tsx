import type { Metadata } from "next";
import { headers } from "next/headers";

import { StudioChatDraftProvider } from "@internal/assistant/studio/ui";

import { StudioRouteFooter } from "@/components/footer/StudioRouteFooter";
import { StudioRouteHeader } from "@/components/header/StudioRouteHeader";
import { RouteFrame } from "@/components/layout/RouteFrame";
import { RouteOverlay } from "@/components/layout/RouteOverlay";
import { studioFieldClass } from "@/components/styles/studio-field";
import { StudioRouteCompanion } from "@/features/assistant/StudioRouteCompanion";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "Studio",
};

/** What Studio screens add inside the page: form styles and the assistant. */
export default async function StudioRoute({
  children,
  chat,
}: {
  children: React.ReactNode;
  chat?: React.ReactNode;
}) {
  // Only the separate username layouts have a fixed editor or review URL.
  const requestPath = (await headers()).get("x-profile-path") ?? "";
  const path = /^\/[^/]+\/(edit|review)$/.test(requestPath) ? requestPath : "/studio";
  const action = await getHomeAction();
  const locale = await getInterfaceLocale(path);
  return (
    <StudioChatDraftProvider>
      <RouteFrame
        footer={!path.endsWith("/edit") && <StudioRouteFooter path={path} />}
        header={<StudioRouteHeader path={path} />}
        locale={locale}
        studio="workspace"
      >
        {/* EditorSidebar sticks just below the header. */}
        <div
          className={`${studioFieldClass} [--studio-masthead-height:calc(4.5rem+1px)]`}
          data-keep-skip-link
          data-page="studio"
        >
          {children}
          {action.signedIn && !path.endsWith("/edit") && <StudioRouteCompanion locale={locale} />}
        </div>
      </RouteFrame>
      <RouteOverlay path="/studio/chat">{chat}</RouteOverlay>
    </StudioChatDraftProvider>
  );
}
