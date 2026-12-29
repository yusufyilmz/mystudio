"use client";

import { usePathname } from "next/navigation";

import type { Locale } from "@internal/config/i18n";
import { PageLayout, type PageLayoutProps } from "@mystudio/ui/page-shell";

import { Navigation } from "@/components/navigation/Navigation";
import { PlatformFooter } from "@/components/navigation/PlatformFooter";

type Props = Omit<PageLayoutProps, "lang" | "header" | "footer"> & {
  locale: Locale;
  studioOrigin: string;
};

export function AppLayout({ locale, studioOrigin, ...props }: Props) {
  const pathname = usePathname();
  const editor = /^\/[^/]+\/edit\/?$/.test(pathname);

  return (
    <PageLayout
      {...props}
      footer={editor ? undefined : <PlatformFooter locale={locale} studioOrigin={studioOrigin} />}
      header={editor ? undefined : <Navigation locale={locale} pathname={pathname} />}
      lang={locale}
    />
  );
}
