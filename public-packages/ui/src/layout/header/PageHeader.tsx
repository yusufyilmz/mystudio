"use client";

import { useEffect, useMemo, useState } from "react";

import { ArrowUpRight } from "lucide-react";

import { MobileMenu } from "../../navigation/mobile-menu";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanel,
} from "../../navigation/navigation-menu";
import { Menubar } from "../../overlays/menubar";
import { cn } from "../../styles/cn";
import { useUiText } from "../locale";
import { Header, HeaderSeparator } from "./Header";
import { renderPageHeaderControls } from "./render-page-controls";
import type {
  PageHeaderItem,
  PageHeaderLink,
  PageHeaderMenuGroup,
  PageHeaderNavigation,
  PageHeaderProps,
} from "./types";
import { useActiveLink } from "./useActiveLink";

const noLinks: readonly PageHeaderItem[] = [];

// Keep adjacent links together in the drawer without moving them across a dropdown.
function drawerGroups(items: readonly PageHeaderItem[]) {
  const groups: PageHeaderMenuGroup[] = [];
  let row: PageHeaderLink[] = [];
  for (const item of items) {
    if ("links" in item) {
      groups.push(item);
      row = [];
    } else {
      if (!row.length) groups.push({ links: row });
      row.push(item);
    }
  }
  return groups;
}

/**
 * A sticky page bar with links and dropdowns from tablet width and a drawer on phones. The app
 * supplies the brand, destinations, controls and copy.
 */
export function PageHeader({
  barClassName,
  brand,
  className,
  navigation,
  onSearch,
  searchForm,
  searchLabels,
  context,
  ...controls
}: PageHeaderProps) {
  const uiText = useUiText("pageHeader");
  const {
    items: links = noLinks,
    label = uiText("navigation"),
    position = "center",
    action,
    mobile,
  } = navigation ?? {};
  const [open, setOpen] = useState(false);
  const [activePanel, setActivePanel] = useState("");
  // The drawer is portalled outside the trigger's md:hidden wrapper.
  useEffect(() => {
    if (!open) return;
    const tablet = window.matchMedia("(min-width: 48rem)");
    const close = () => setOpen(false);
    tablet.addEventListener("change", close);
    return () => tablet.removeEventListener("change", close);
  }, [open]);

  const items = useMemo(() => {
    const visible = links.filter((item) => !("links" in item) || item.links.length > 0);
    if (action) visible.push(action);
    return visible;
  }, [links, action]);
  const destinations = useMemo(
    () => items.flatMap((item) => ("links" in item ? item.links : [item])),
    [items],
  );
  const hasInlineGroups = items.some((item) => "links" in item && item.inlineOnWide);
  useEffect(() => {
    if (!hasInlineGroups) return;
    const wide = window.matchMedia("(min-width: 80rem)");
    const close = () => setActivePanel("");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [hasInlineGroups]);
  const active = useActiveLink(destinations);
  const toItems = (group: readonly PageHeaderLink[]) =>
    group.map(({ current, href, label, linkAs }) => ({
      active: current ?? href === active,
      href,
      label,
      linkAs,
    }));
  const groups = (mobile?.groups ?? drawerGroups(items)).filter((group) => group.links.length > 0);
  const right = position === "right";
  const rightMenu = right && groups.length > 0;
  const customPanel = items.some((item) => "panel" in item && item.panel != null);
  const hasLinks = items.length > 0;
  const mobileMenu = groups.length > 0 && (
    <div className="flex items-center gap-xs md:hidden">
      <MobileMenu
        align={right ? "end" : "start"}
        closeLabel={mobile?.closeLabel}
        label={mobile?.label ?? label}
        onOpenChange={setOpen}
        open={open}
        title={label}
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
              aria-label={group.label ?? label}
              items={toItems(group.links)}
              layout="vertical"
            />
          </div>
        ))}
      </MobileMenu>
      {position === "left" && <HeaderSeparator />}
    </div>
  );
  return (
    <div
      className={cn(
        "sticky top-0 z-100 mx-auto w-full max-w-312 px-sm pt-s sm:px-lg md:pt-sm",
        className,
      )}
    >
      <Header
        {...renderPageHeaderControls({ ...controls, searchForm })}
        className={cn(
          "max-lg:gap-xs max-lg:px-s max-sm:[&_[data-slot=header-actions]_[data-slot=separator]]:hidden",
          "max-[24rem]:gap-1 max-[24rem]:px-2",
          "max-lg:[&_[data-slot=header-actions]_[data-slot=language-details]]:hidden max-lg:[&_[data-slot=header-actions]_button:has([data-slot=language-details])]:px-s",
          items.length > 4 &&
            onSearch &&
            !searchForm &&
            "max-lg:[&_.navigation-menu-item]:text-[calc(0.8125rem*var(--text-scale))]",
          !rightMenu && "max-md:*:data-[slot=header-navigation]:hidden",
          !hasLinks && "md:*:data-[slot=header-navigation]:hidden",
          barClassName,
        )}
        context={context}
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
                {hasLinks && (
                  <NavigationMenu
                    aria-label={label}
                    className={cn(
                      // A single short trigger can be much narrower than its dropdown.
                      "**:data-[slot=navigation-menu-viewport]:min-w-64 [&>div>ul]:justify-center",
                      "max-lg:[&_[data-slot=header-actions]_[data-slot=language-details]]:hidden max-lg:[&_[data-slot=header-actions]_button:has([data-slot=language-details])]:px-s",
                      items.length > 4 &&
                        "max-xl:[&_.navigation-menu-item]:px-xs max-xl:[&>div>ul]:gap-0",
                      // Wide panels need the header's width rather than the trigger row's width.
                      customPanel && "static **:data-[slot=navigation-menu-viewport]:max-w-full",
                      customPanel && position === "center" && "[&>div:last-child]:justify-center",
                      right && "[&>div:last-child]:justify-end",
                    )}
                    onValueChange={setActivePanel}
                    value={activePanel}
                  >
                    {items.map((item) => {
                      if ("links" in item && item.inlineOnWide) {
                        return [
                          <PageHeaderMenuItem
                            active={active}
                            item={item}
                            itemClassName="xl:hidden"
                            key={item.label}
                          />,
                          ...item.links.map((link) => (
                            <PageHeaderMenuItem
                              active={active}
                              item={{ ...link, label: link.shortLabel ?? link.label }}
                              itemClassName="hidden xl:list-item"
                              key={link.href}
                            />
                          )),
                        ];
                      }
                      return (
                        <PageHeaderMenuItem
                          action={item === action ? action : undefined}
                          active={active}
                          item={item}
                          key={"links" in item ? item.label : item.href}
                        />
                      );
                    })}
                  </NavigationMenu>
                )}
              </div>
            </>
          )
        }
        navigationPosition={position}
        onSearch={searchForm ? undefined : onSearch}
        searchLabels={searchLabels}
      />
    </div>
  );
}

function PageHeaderMenuItem({
  action,
  active,
  item,
  itemClassName,
}: {
  action?: PageHeaderNavigation["action"];
  active?: string;
  item: PageHeaderItem;
  itemClassName?: string;
}) {
  if (!("links" in item)) {
    const selected = item.current ?? item.href === active;
    return (
      <NavigationMenuItem
        active={selected}
        className={action ? "text-primary" : "max-w-40 truncate"}
        href={item.href}
        itemClassName={itemClassName}
        label={
          action ? (
            <>
              <span className={cn("font-semibold", !selected && "border-b border-current")}>
                {action.label}
              </span>
              <span aria-hidden>{action.icon ?? <ArrowUpRight />}</span>
            </>
          ) : (
            item.label
          )
        }
        linkAs={item.linkAs}
        value={item.href}
      />
    );
  }
  return (
    <NavigationMenuItem
      active={item.links.some((link) => link.current ?? link.href === active)}
      itemClassName={itemClassName}
      label={item.label}
      showChevron
      value={item.label}
    >
      {item.panel ?? (
        <NavigationMenuPanel className="w-64 p-s sm:p-s">
          <div className="flex flex-col gap-s">
            {item.links.map(({ current, href, label, linkAs }) => (
              <NavigationMenuLink
                aria-current={(current ?? href === active) ? "page" : undefined}
                className="min-h-11 aria-[current=page]:bg-accent"
                href={href}
                key={href}
                linkAs={linkAs}
                title={label}
              />
            ))}
          </div>
        </NavigationMenuPanel>
      )}
    </NavigationMenuItem>
  );
}
