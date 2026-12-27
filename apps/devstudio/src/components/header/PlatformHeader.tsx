"use client";

import { type ComponentProps, type ReactElement, useContext } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { PageHeader } from "@mystudio/ui/header";
import { RouterLink } from "@mystudio/ui/link";

import { LibrarySearchContext } from "@/components/layout/library-search-context";
import { PageLanguage } from "@/components/page-language/PageLanguage";
import { platformLayoutLabels } from "@/lib/i18n/labels";

export type PlatformHeaderProps = {
  accountMenu?: ReactElement | null;
  /** Drop the sign-in button where it would only link to the current screen. */
  hideAction?: boolean;
  /** The homepage's own action. Other product pages offer sign-in and link back to the homepage. */
  homeAction?: { href: string; signedIn: boolean };
  locale: Locale;
  saveLocaleAction?: ComponentProps<typeof PageLanguage>["saveLocaleAction"];
  onSearch?: (query: string) => void;
};

/** The header of MyStudio's product pages. */
export function PlatformHeader({
  accountMenu,
  hideAction,
  homeAction,
  locale,
  onSearch,
  saveLocaleAction,
}: PlatformHeaderProps) {
  const searchLibrary = useContext(LibrarySearchContext);
  const { action, homeHref, labels, links } = platformLayoutLabels(locale, homeAction);
  return (
    <PageHeader
      brand={<Brand aria-label="MyStudio" className="max-lg:[&>span]:hidden" href={homeHref} />}
      language={
        <PageLanguage
          compact
          homePage={Boolean(homeAction)}
          locale={locale}
          saveLocaleAction={saveLocaleAction}
        />
      }
      navigation={{ items: links, label: labels.navigation, mobile: { label: labels.menu } }}
      onSearch={
        onSearch ??
        (homeAction && searchLibrary ? (query) => searchLibrary.current?.(query) : undefined)
      }
      profileMenu={accountMenu}
      searchLabels={{ search: getMessages(locale).home.homeLibrarySection.picker.filter }}
      signedIn={action.signedIn}
      signIn={
        hideAction
          ? undefined
          : {
              href: action.href,
              label: labels.signIn,
              linkAs: homeAction ? RouterLink : undefined,
            }
      }
      theme
    />
  );
}
