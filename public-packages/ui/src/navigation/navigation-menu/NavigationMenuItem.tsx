"use client";

import type { ElementType, ReactNode } from "react";

import { ChevronDown } from "lucide-react";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";

import { MenuItem } from "../../overlays/menu-item";
import { cn } from "../../styles/cn";

export type NavigationMenuItemProps = {
  /** Text of the top-level item, such as "Explore". */
  label: ReactNode;
  /** Unique name for the item inside its menu. Radix uses it to track the open panel. */
  value: string;
  /** Marks the item as the section the reader is in. */
  active?: boolean;
  className?: string;
  /** Classes on the list item that contains the link or trigger. */
  itemClassName?: string;
} & (
  | {
      /** A direct destination renders a link. */
      href: string;
      linkAs?: ElementType;
      children?: never;
      showChevron?: never;
    }
  | {
      href?: never;
      linkAs?: never;
      /** Shows a chevron that turns when the panel opens. */
      showChevron?: boolean;
      /** Panel content, usually a NavigationMenuPanel. Omit it for an item without a panel. */
      children?: ReactNode;
    }
);

/** A top-level link or a trigger that opens the panel passed as children. */
export function NavigationMenuItem({
  label,
  href,
  linkAs,
  value,
  active = false,
  showChevron = false,
  children,
  className,
  itemClassName,
}: NavigationMenuItemProps) {
  if (href !== undefined) {
    return (
      <NavigationMenuPrimitive.Item className={itemClassName} value={value}>
        <NavigationMenuPrimitive.Link active={active} asChild>
          <MenuItem
            className={className}
            data-slot="navigation-menu-navbar-item"
            href={href}
            linkAs={linkAs}
            nav
          >
            {label}
          </MenuItem>
        </NavigationMenuPrimitive.Link>
      </NavigationMenuPrimitive.Item>
    );
  }
  return (
    <NavigationMenuPrimitive.Item className={itemClassName} value={value}>
      <NavigationMenuPrimitive.Trigger asChild>
        <MenuItem
          className={cn("group data-[state=open]:text-foreground", className)}
          data-active={active || undefined}
          data-slot="navigation-menu-navbar-item"
          nav
        >
          {label}
          {showChevron ? (
            <ChevronDown
              aria-hidden="true"
              className="size-3 transition-transform motion-duration-fast group-data-[state=open]:rotate-180"
              strokeWidth={2}
            />
          ) : null}
        </MenuItem>
      </NavigationMenuPrimitive.Trigger>
      {/* Inline panels sit under the bar; without this they take space inside the row. `w-max` lets
          Radix measure the panel's own width for the shared viewport. */}
      {children ? (
        <NavigationMenuPrimitive.Content className="w-max max-lg:max-w-full in-data-[viewport=false]:absolute in-data-[viewport=false]:top-full in-data-[viewport=false]:left-0 in-data-[viewport=false]:z-50 in-data-[viewport=false]:mt-sm">
          {children}
        </NavigationMenuPrimitive.Content>
      ) : null}
    </NavigationMenuPrimitive.Item>
  );
}
