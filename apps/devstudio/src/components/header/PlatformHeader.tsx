"use client";

import type { ComponentProps, ReactElement } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { PageHeader } from "@mystudio/ui/header";
import { RouterLink } from "@mystudio/ui/link";

import { PageLanguage } from "@/components/page-language/PageLanguage";
import { platformNavigation } from "@/lib/i18n/labels";

export type PlatformHeaderProps = {
  accountMenu?: ReactElement | null;
  homePage?: boolean;
  locale: Locale;
  onSearch?: (query: string) => void;
  saveLocaleAction?: ComponentProps<typeof PageLanguage>["saveLocaleAction"];
  signedIn?: boolean;
  signInHref?: string;
};

/** The header shared by MyStudio's product pages. */
export function PlatformHeader({
  accountMenu,
  homePage = false,
  locale,
  onSearch,
  saveLocaleAction,
  signedIn,
  signInHref,
}: PlatformHeaderProps) {
  const { homeHref, labels, links } = platformNavigation(locale, homePage);
  return (
    <PageHeader
      brand={<Brand aria-label="MyStudio" className="max-lg:[&>span]:hidden" href={homeHref} />}
      language={<PageLanguage compact locale={locale} saveLocaleAction={saveLocaleAction} />}
      navigation={{
        items: links.map((link) => ({ ...link, linkAs: RouterLink })),
        label: labels.navigation,
        mobile: { label: labels.menu },
      }}
      onSearch={onSearch}
      profileMenu={accountMenu}
      searchLabels={{ search: getMessages(locale).home.homeLibrarySection.picker.filter }}
      signedIn={signedIn}
      signIn={
        signInHref ? { href: signInHref, label: labels.signIn, linkAs: RouterLink } : undefined
      }
      theme
    />
  );
}
