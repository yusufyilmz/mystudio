"use client";

import { usePathname } from "next/navigation";

import { PageHeader, type PageHeaderLink, type PageHeaderProps } from "@mystudio/ui/header";

import { StudioHeaderLink } from "./StudioHeaderLink";

type StudioHeaderProps = Omit<PageHeaderProps, "navigation"> & {
  navigation: { items: readonly PageHeaderLink[]; label: string };
  path: string;
};

/** Keeps the persistent header's current destination in sync with client navigation. */
export function StudioHeader({ navigation, path, ...props }: StudioHeaderProps) {
  const pathname = usePathname() ?? path;
  return (
    <PageHeader
      {...props}
      navigation={{
        ...navigation,
        items: navigation.items.map((link) => ({
          ...link,
          current: link.href === pathname,
          linkAs: StudioHeaderLink,
        })),
      }}
    />
  );
}
