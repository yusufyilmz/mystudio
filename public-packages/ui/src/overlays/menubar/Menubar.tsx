"use client";

import "../menu-nav.css";

import { Children, type ComponentProps, type ElementType, type ReactNode } from "react";

import { Menubar as MenubarPrimitive } from "radix-ui";

import { cn } from "../../styles/cn";
import { useThemeScope } from "../../theme/providers/theme-scope/theme-scope-context";
import { type MenubarLayout, MenubarNavContext, MenuContext } from "../menu-context";
import { MenuItem } from "../menu-item";
import {
  menuLabelClass,
  menuSeparatorClass,
  menuTriggerClass,
  navigationMenuBackground,
  menuPanelClass as panelClass,
} from "../menu-styles";

/** A link or action in a navigation bar. */
export type MenubarEntry = {
  label: string;
  /** Shorter text for stacked tabs on narrow screens. */
  shortLabel?: string;
  /** Entries without a destination render a button and call onSelect. */
  href?: string;
  /** Overrides the bar’s router for this destination. */
  linkAs?: ElementType;
  /** Marks the current page with aria-current. */
  active?: boolean;
  icon?: ReactNode;
  onSelect?: () => void;
};

type NavigationListProps = ComponentProps<"ul"> & {
  /** Use vertical for a drawer or tabs for responsive equal-width columns. */
  layout?: MenubarLayout;
  /** Show a tinted panel around the items. Defaults to true for tabs only. */
  withBackground?: boolean;
};

export type MenubarProps =
  | (ComponentProps<typeof MenubarPrimitive.Root> & { nav?: false; items?: never })
  | (NavigationListProps & {
      /** Compose a list inside an existing navigation landmark, such as a Radix NavigationMenu. */
      nav: true;
      items?: never;
      linkAs?: never;
    })
  | (NavigationListProps & {
      /** A flat navigation list. Supply an accessible name for its navigation landmark. */
      items: readonly MenubarEntry[];
      "aria-label": string;
      /** Host router link. Defaults to a native anchor. */
      linkAs?: ElementType;
      children?: never;
      nav?: never;
    });

const layoutClass = {
  horizontal: "flex flex-wrap items-center",
  tabs: "grid w-full @4xl:auto-cols-fr @4xl:grid-flow-col @4xl:grid-cols-none",
  vertical: "flex w-full flex-col",
};

/** Pass items for navigation links and actions, or compose menu triggers and commands as children. */
export function Menubar(props: MenubarProps) {
  if (!props.items && !props.nav) {
    const { nav: _nav, items: _items, className, ...root } = props;
    return (
      <MenubarPrimitive.Root
        className={cn(
          "flex h-9 items-center gap-xs rounded-md border border-border bg-background p-xs",
          className,
        )}
        data-slot="menubar"
        {...root}
      />
    );
  }

  const {
    "aria-label": label,
    nav: _nav,
    items,
    linkAs,
    children,
    className,
    layout = "horizontal",
    withBackground = layout === "tabs",
    ...list
  } = props;
  const tabs = layout === "tabs";
  const count = tabs ? (items?.length ?? Children.count(children)) : 0;
  const entries = items?.map((item) => (
    <li className={cn(layout === "vertical" && "w-full")} key={item.label}>
      <MenuItem
        aria-current={item.active ? "page" : undefined}
        className={cn(tabs && "h-full @max-4xl:min-h-16 @max-4xl:flex-col @max-4xl:gap-xs")}
        icon={item.icon}
        nav
        {...(item.href
          ? { href: item.href, linkAs: item.linkAs ?? linkAs }
          : { onClick: item.onSelect })}
      >
        {tabs && item.shortLabel ? (
          <>
            <span className="@4xl:hidden">{item.shortLabel}</span>
            <span className="hidden @4xl:inline">{item.label}</span>
          </>
        ) : (
          item.label
        )}
      </MenuItem>
    </li>
  ));

  const links = (
    <ul
      aria-label={items ? undefined : label}
      className={cn(
        "max-w-full list-none gap-sm shadow-none",
        layoutClass[layout],
        withBackground && navigationMenuBackground,
        // Two or four tabs fill rows of two. Other counts use rows of three.
        tabs && (count === 2 || count === 4 ? "grid-cols-2" : "grid-cols-3"),
        className,
      )}
      data-layout={layout}
      data-slot="menubar"
      {...list}
    >
      <MenubarNavContext value={layout}>{entries ?? children}</MenubarNavContext>
    </ul>
  );

  if (!items) return links;
  return (
    <nav aria-label={label} className={cn(tabs && "@container w-full")}>
      {links}
    </nav>
  );
}

export const MenubarMenu: typeof MenubarPrimitive.Menu = MenubarPrimitive.Menu;
export const MenubarGroup = MenubarPrimitive.Group;
export const MenubarRadioGroup = MenubarPrimitive.RadioGroup;
export const MenubarSub = MenubarPrimitive.Sub;

/**
 * A top-level menu label, such as File or Edit. Pressing it or moving onto it with the arrow keys
 * opens its menu; Radix moves focus between the triggers of one bar.
 */
export function MenubarTrigger({
  className,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      className={cn(
        menuTriggerClass,
        "cursor-default select-none py-xs font-medium text-foreground data-[state=open]:bg-muted focus:bg-muted max-sm:px-s",
        className,
      )}
      data-slot="menubar-trigger"
      {...props}
    />
  );
}

/** The menu panel for one top-level trigger. Portal content spreads the theme scope of the bar. */
export function MenubarContent({
  className,
  align = "start",
  sideOffset = 8,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Content>) {
  const scope = useThemeScope();
  return (
    <MenuContext.Provider value={{ primitive: MenubarPrimitive, slot: "menubar" }}>
      <MenubarPrimitive.Portal>
        <MenubarPrimitive.Content
          {...scope}
          align={align}
          className={cn(panelClass, "min-w-48", className)}
          data-slot="menubar-content"
          sideOffset={sideOffset}
          {...props}
        />
      </MenubarPrimitive.Portal>
    </MenuContext.Provider>
  );
}

export function MenubarSubContent({
  className,
  ...props
}: ComponentProps<typeof MenubarPrimitive.SubContent>) {
  const scope = useThemeScope();
  return (
    <MenubarPrimitive.Portal>
      <MenubarPrimitive.SubContent
        {...scope}
        className={cn(panelClass, className)}
        data-slot="menubar-sub-content"
        {...props}
      />
    </MenubarPrimitive.Portal>
  );
}

export function MenubarLabel({
  className,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Label>) {
  return (
    <MenubarPrimitive.Label
      className={cn(menuLabelClass, className)}
      data-slot="menubar-label"
      {...props}
    />
  );
}

export function MenubarSeparator({
  className,
  ...props
}: ComponentProps<typeof MenubarPrimitive.Separator>) {
  return (
    <MenubarPrimitive.Separator
      className={cn(menuSeparatorClass, className)}
      data-slot="menubar-separator"
      {...props}
    />
  );
}
