"use client";

import { useEffect, useState } from "react";

import { MobileMenu } from "../../navigation/mobile-menu";
import { Menubar } from "../../overlays/menubar";
import { cn } from "../../styles/cn";
import { Header, HeaderSeparator } from "./Header";
import type { PageHeaderLink, PageHeaderProps } from "./types";
import { useActiveLink } from "./useActiveLink";

const noLinks: readonly PageHeaderLink[] = [];

/**
 * A sticky page bar with inline links from tablet width and a drawer on phones. The app
 * supplies the brand, destinations, controls and copy.
 */
export function PageHeader({
  barClassName,
  brand,
  className,
  closeLabel,
  linkAs,
  links = noLinks,
  menuGroups,
  menuLabel,
  navigationEnd,
  navigationLabel,
  navigationPosition = "center",
  ...slots
}: PageHeaderProps) {
  const [open, setOpen] = useState(false);
  // The drawer is portalled outside the trigger's md:hidden wrapper.
  useEffect(() => {
    if (!open) return;
    const tablet = window.matchMedia("(min-width: 48rem)");
    const close = () => setOpen(false);
    tablet.addEventListener("change", close);
    return () => tablet.removeEventListener("change", close);
  }, [open]);

  const active = useActiveLink(links);
  const toItems = (group: readonly PageHeaderLink[]) =>
    group.map(({ current, href, label }) => ({ active: current ?? href === active, href, label }));
  const groups = (menuGroups ?? [{ links }]).filter((group) => group.links.length > 0);
  const right = navigationPosition === "right";
  const rightMenu = right && groups.length > 0;
  const hasLinks = links.length > 0 || Boolean(navigationEnd);
  const mobileMenu = groups.length > 0 && (
    <div className="flex items-center gap-xs md:hidden">
      <MobileMenu
        align={right ? "end" : "start"}
        closeLabel={closeLabel}
        label={menuLabel}
        onOpenChange={setOpen}
        open={open}
        title={navigationLabel}
      >
        {groups.map((group) => (
          <div className="flex flex-col gap-xs" key={group.label ?? group.links[0]?.href}>
            {group.label && (
              <span
                aria-hidden="true"
                className="px-sm text-xs font-semibold text-muted-foreground"
              >
                {group.label}
              </span>
            )}
            <Menubar
              aria-label={group.label ?? navigationLabel}
              items={toItems(group.links)}
              layout="vertical"
              linkAs={linkAs}
            />
          </div>
        ))}
      </MobileMenu>
      {navigationPosition === "left" && <HeaderSeparator />}
    </div>
  );
  return (
    <div
      className={cn(
        "sticky top-0 z-[100] mx-auto w-full max-w-[1248px] px-sm pt-s sm:px-lg md:pt-sm",
        className,
      )}
    >
      <Header
        {...slots}
        className={cn(
          "max-lg:gap-xs max-lg:px-s max-sm:[&_[data-slot=header-actions]_[data-slot=separator]]:hidden",
          !rightMenu && "max-md:[&>[data-slot=header-navigation]]:hidden",
          !hasLinks && "md:[&>[data-slot=header-navigation]]:hidden",
          barClassName,
        )}
        leading={
          <>
            {!right && mobileMenu}
            {brand}
          </>
        }
        navigation={
          (hasLinks || rightMenu) && (
            <>
              {right && mobileMenu}
              <div className="hidden min-w-0 items-center gap-s md:flex [&>nav]:min-w-0">
                {links.length > 0 && (
                  <Menubar
                    aria-label={navigationLabel}
                    className="justify-center [&_a]:max-w-40 [&_a]:truncate"
                    items={toItems(links)}
                    linkAs={linkAs}
                  />
                )}
                {navigationEnd}
              </div>
            </>
          )
        }
        navigationPosition={navigationPosition}
      />
    </div>
  );
}
