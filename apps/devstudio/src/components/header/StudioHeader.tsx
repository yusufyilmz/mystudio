"use client";

import { usePathname } from "next/navigation";

import { PageHeader, type PageHeaderLink, type PageHeaderProps } from "@mystudio/ui/header";

import { StudioHeaderLink } from "./StudioHeaderLink";

type StudioHeaderProps = Omit<PageHeaderProps, "navigation"> & {
  navigation: { items: readonly PageHeaderLink[]; label: string };
  path: string;
  siteLink?: PageHeaderLink;
};

/** Keeps the persistent header's current destination in sync with client navigation. */
export function StudioHeader({ navigation, path, siteLink, ...props }: StudioHeaderProps) {
  const pathname = usePathname() ?? path;
  // The full-screen page editors have no site sidebar.
  const editor =
    siteLink &&
    pathname.startsWith(`${siteLink.href}/pages/`) &&
    /\/pages\/[^/]+\/?$/.test(pathname);
  const links = editor
    ? [...navigation.items.slice(0, 2), siteLink, ...navigation.items.slice(2)]
    : navigation.items;
  return (
    <PageHeader
      {...props}
      navigation={{
        ...navigation,
        items: links.map((link) => ({
          ...link,
          current: link.href === pathname,
          linkAs: StudioHeaderLink,
        })),
      }}
    />
  );
}
