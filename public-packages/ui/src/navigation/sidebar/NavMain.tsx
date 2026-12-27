"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { useContext, useState } from "react";

import { Collapsible as CollapsiblePrimitive } from "radix-ui";

import { FloatingPanel } from "../../overlays/floating-panel";
import { MenuItem } from "../../overlays/menu-item";
import { cn } from "../../styles/cn";
import { SidebarCollapsedContext } from "./collapsed-context";
import { SidebarNavRow } from "./SidebarNavRow";

export type NavMainLink = {
  title: string;
  href?: string;
  active?: boolean;
  onSelect?: () => void;
};

export type NavMainItem = NavMainLink & {
  icon?: ReactNode;
  /** Sub-links revealed by the item. The group opens on the active sub-link. */
  items?: NavMainLink[];
};

export type NavMainProps = Omit<ComponentProps<"div">, "children"> & {
  /** Group label, such as "Platform". Kept for screen readers in the icon rail. */
  label?: string;
  items: NavMainItem[];
  /** Link component the host passes in, such as a router link. */
  linkAs?: ElementType;
};

function NavMainGroup({ item, linkAs }: { item: NavMainItem; linkAs?: ElementType }) {
  const collapsed = useContext(SidebarCollapsedContext);
  const subItems = item.items ?? [];
  const [open, setOpen] = useState(subItems.some((sub) => sub.active));

  if (collapsed) {
    // The rail has no room for sub-links, so they open in a menu. A parent destination leads it.
    const links = item.href || item.onSelect ? [item, ...subItems] : subItems;
    return (
      <FloatingPanel
        label={item.title}
        mode="menu"
        side="right"
        trigger={
          <SidebarNavRow
            active={item.active || subItems.some((sub) => sub.active)}
            icon={item.icon}
            label={item.title}
          />
        }
      >
        {links.map((link) =>
          link.href ? (
            <MenuItem
              aria-current={link.active ? "page" : undefined}
              href={link.href}
              key={link.title}
              linkAs={linkAs}
              onSelect={link.onSelect}
            >
              {link.title}
            </MenuItem>
          ) : (
            <MenuItem key={link.title} onSelect={link.onSelect}>
              {link.title}
            </MenuItem>
          ),
        )}
      </FloatingPanel>
    );
  }

  return (
    <CollapsiblePrimitive.Root className="flex flex-col gap-xs" onOpenChange={setOpen} open={open}>
      <CollapsiblePrimitive.Trigger asChild>
        <SidebarNavRow
          active={item.active}
          className="aria-expanded:bg-muted"
          icon={item.icon}
          label={item.title}
          showChevron
        />
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Content className="ml-(--spacing-md) flex flex-col gap-0.5 border-l border-border pl-(--spacing-s)">
        {subItems.map((sub) => (
          <SidebarNavRow
            active={sub.active}
            className="h-7.5 text-sm"
            href={sub.href}
            key={sub.title}
            label={sub.title}
            linkAs={linkAs}
            onClick={sub.onSelect}
          />
        ))}
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  );
}

/** A labelled group of primary destinations. Items with sub-links expand in place. */
export function NavMain({ label, items, linkAs, className, ...props }: NavMainProps) {
  const collapsed = useContext(SidebarCollapsedContext);

  return (
    <section
      aria-label={label}
      className={cn("flex flex-col", collapsed ? "gap-s" : "gap-xs", className)}
      data-slot="nav-main"
      {...props}
    >
      {label ? (
        <div
          className={cn(
            "flex min-h-7 items-center px-s text-xs leading-4 font-medium text-muted-foreground",
            collapsed && "sr-only",
          )}
        >
          {label}
        </div>
      ) : null}
      {items.map((item) =>
        item.items?.length ? (
          <NavMainGroup item={item} key={item.title} linkAs={linkAs} />
        ) : (
          <SidebarNavRow
            active={item.active}
            href={item.href}
            icon={item.icon}
            key={item.title}
            label={item.title}
            linkAs={linkAs}
            onClick={item.onSelect}
          />
        ),
      )}
    </section>
  );
}
