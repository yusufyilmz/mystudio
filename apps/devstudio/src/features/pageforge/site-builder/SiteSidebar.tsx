"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  AppWindow,
  Bot,
  FileText,
  FolderOpen,
  Globe2,
  Image,
  Languages,
  Radio,
  Settings,
} from "lucide-react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { HoverPrefetchLink, RouterLink, type RouterLinkProps } from "@mystudio/ui/link";
import { useUiText } from "@mystudio/ui/locale";
import { MobileMenu } from "@mystudio/ui/mobile-menu";
import { Sidebar, SidebarNavigationList } from "@mystudio/ui/sidebar";

import { sitePath } from "@/lib/pageforge/routes";

type SiteSidebarProps = {
  domains: boolean;
  locale: Locale;
  siteId: string;
  title: string;
};

function SiteSectionLink(props: RouterLinkProps) {
  if (props.href.split("?")[0]?.endsWith("/collections")) return <HoverPrefetchLink {...props} />;
  return <RouterLink {...props} prefetch={false} />;
}

export function SiteSidebarView({
  domains,
  locale,
  pathname,
  simpleEditor,
  siteId,
  title,
}: SiteSidebarProps & { pathname: string; simpleEditor: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const labels = getMessages(locale).studio.siteNavigation;
  const sidebar = useUiText("editorSidebar");
  const base = sitePath(siteId);
  const segment = pathname.startsWith(`${base}/`)
    ? pathname.slice(base.length + 1).split("/")[0]
    : "";
  const current = segment === "pages" ? "" : segment;
  const suffix = simpleEditor ? "?editor=simple" : "";
  const destinations = [
    { icon: <FileText />, label: labels.pages, segment: "" },
    { icon: <Settings />, label: labels.settings, segment: "settings" },
    { icon: <Languages />, label: labels.languages, segment: "languages" },
    {
      icon: <FolderOpen />,
      label: getMessages(locale).studio.collections.title,
      segment: "collections",
    },
    { icon: <Image />, label: labels.images, segment: "images" },
    { icon: <Radio />, label: labels.publication, segment: "release" },
    ...(domains ? [{ icon: <Globe2 />, label: labels.domains, segment: "domains" }] : []),
    { icon: <AppWindow />, label: labels.apps, segment: "apps" },
    { icon: <Bot />, label: labels.assistant, segment: "assistant" },
  ];
  const items = destinations.map(({ icon, label, segment: destination }) => ({
    active: current === destination,
    href: `${base}${destination ? `/${destination}` : ""}${suffix}`,
    icon,
    name: label,
  }));

  return (
    <div className="min-w-0 px-md pt-lg lg:sticky lg:top-(--page-banner-top) lg:pe-0 lg:pt-0">
      <Sidebar
        aria-label={labels.label}
        className="hidden h-auto max-h-[calc(100dvh-var(--page-banner-top)-var(--spacing-lg))] lg:flex"
        header={
          <div className="flex min-w-0 items-center gap-xs">
            <Globe2 aria-hidden="true" className="size-4 shrink-0" />
            <span
              className="truncate font-semibold group-data-[state=icon]/sidebar:sr-only"
              title={title}
            >
              {title}
            </span>
          </div>
        }
        toggleLabels={{ collapse: sidebar("collapseSidebar"), expand: sidebar("expandSidebar") }}
      >
        <SidebarNavigationList
          as="ul"
          density="comfortable"
          items={items}
          linkAs={SiteSectionLink}
        />
      </Sidebar>
      <div className="flex min-w-0 items-center gap-xs lg:hidden">
        <MobileMenu
          className="overflow-y-auto"
          closeLabel={labels.close}
          label={labels.open}
          onOpenChange={setMobileOpen}
          open={mobileOpen}
          title={labels.label}
        >
          <Sidebar aria-label={title} className="w-full" variant="container">
            <SidebarNavigationList
              as="ul"
              density="comfortable"
              items={items}
              linkAs={SiteSectionLink}
            />
          </Sidebar>
        </MobileMenu>
        <span className="truncate font-semibold">{title}</span>
      </div>
    </div>
  );
}

export function SiteSidebar(props: SiteSidebarProps) {
  const pathname = usePathname() ?? sitePath(props.siteId);
  const simpleEditor = useSearchParams().get("editor") === "simple";
  return <SiteSidebarView {...props} pathname={pathname} simpleEditor={simpleEditor} />;
}
