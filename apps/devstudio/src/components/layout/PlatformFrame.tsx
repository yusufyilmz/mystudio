"use client";

import { usePathname, useRouter, useSearchParams, useSelectedLayoutSegment } from "next/navigation";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import type { LocaleSaveState } from "@/actions/account/save-account-locale";
import { PlatformFooter } from "@/components/footer/PlatformFooter";
import { PlatformHeader } from "@/components/header/PlatformHeader";
import { type PlatformAction, platformHomeHref } from "@/lib/i18n/labels";

import { type LibrarySearch, LibrarySearchContext } from "./library-search-context";
import { RouteFrame } from "./RouteFrame";
import { RouteOverlay } from "./RouteOverlay";

type PlatformFrameProps = {
  accountMenu?: ReactElement | null;
  action: PlatformAction;
  auth?: ReactNode;
  children: ReactNode;
  createHref?: string;
  locale: Locale;
  saveLocaleAction?: (locale: Locale) => Promise<LocaleSaveState>;
};

export function PlatformFrame({
  accountMenu,
  action,
  auth,
  children,
  createHref,
  locale,
  saveLocaleAction,
}: PlatformFrameProps) {
  const router = useRouter();
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  const isChatPreview = useSearchParams()?.get("chat") === "preview";
  const searchLibrary = useRef<LibrarySearch>(null);
  const loginPage = segment === "login";
  // Interception changes the address but keeps the previous screen in the children slot.
  const interceptedLogin = pathname === "/login" && !loginPage;
  const [backdrop, setBackdrop] = useState({ isChatPreview, pathname });
  if (
    !interceptedLogin &&
    (backdrop.pathname !== pathname || backdrop.isChatPreview !== isChatPreview)
  ) {
    setBackdrop({ isChatPreview, pathname });
  }
  const active = interceptedLogin ? backdrop : { isChatPreview, pathname };
  const language = active.pathname === "/tr" ? "tr" : active.pathname === "/" ? "en" : locale;
  const homePage = (active.pathname === "/" || active.pathname === "/tr") && !active.isChatPreview;
  const navigationAction = loginPage && !action.signedIn ? undefined : action;

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.lang;
    root.lang = language;
    return () => {
      root.lang = previous;
    };
  }, [language]);

  function search(query: string) {
    const value = query.trim().slice(0, 100);
    if (homePage && searchLibrary.current) {
      searchLibrary.current(value);
      return;
    }
    const params = new URLSearchParams({ q: value });
    router.push(`${platformHomeHref(language)}?${params}#section-library`);
  }

  return (
    <LocaleProvider locale={language} messages={getMessages(language)}>
      {/* Keep the sticky header and companion beneath dialogs portaled to the body. */}
      <div className="isolate">
        <LibrarySearchContext.Provider value={searchLibrary}>
          <RouteFrame
            footer={
              <PlatformFooter
                action={navigationAction}
                createHref={createHref}
                homePage={homePage}
                locale={language}
                saveLocaleAction={saveLocaleAction}
              />
            }
            header={
              <PlatformHeader
                accountMenu={accountMenu}
                homePage={homePage}
                locale={language}
                onSearch={search}
                saveLocaleAction={saveLocaleAction}
                signedIn={action.signedIn}
                signInHref={navigationAction?.href}
              />
            }
            locale={language}
          >
            {children}
          </RouteFrame>
        </LibrarySearchContext.Provider>
        {!loginPage && <RouteOverlay path="/login">{auth}</RouteOverlay>}
      </div>
    </LocaleProvider>
  );
}
