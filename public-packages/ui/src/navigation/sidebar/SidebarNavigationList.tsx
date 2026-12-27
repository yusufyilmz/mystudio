"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { useContext } from "react";

import { Ellipsis } from "lucide-react";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import { FloatingPanel } from "../../overlays/floating-panel";
import { cn } from "../../styles/cn";
import { navigationMenuShadow } from "../menu-styles";
import { SidebarCollapsedContext } from "./collapsed-context";
import { SidebarNavRow } from "./SidebarNavRow";

export type SidebarNavigationListItem = {
  /** Visible destination name. Also names its action button for screen readers. */
  name: string;
  icon?: ReactNode;
  href?: string;
  active?: boolean;
  onSelect?: () => void;
  /** Menu items for the row's action button, such as "Rename" or "Delete". */
  menu?: ReactNode;
};

type SidebarNavigationListOptions = {
  density?: "compact" | "comfortable";
  items: SidebarNavigationListItem[];
  /** Adds a More row that opens the full list. */
  more?: { label?: string; href?: string; onSelect?: () => void };
  /** Link component the host passes in, such as a router link. */
  linkAs?: ElementType;
};

export type SidebarNavigationListProps = SidebarNavigationListOptions &
  (
    | (Omit<ComponentProps<"section">, "children"> & { as?: "section"; label?: string })
    | (Omit<ComponentProps<"ul">, "children"> & { as: "ul"; label?: never })
  );

function ItemMenu({ name, children }: { name: string; children: ReactNode }) {
  const uiText = useUiText("sidebarNavigationList");

  return (
    <FloatingPanel
      align="start"
      aria-label={uiText("actionsName", "Actions for {name}", { name })}
      className={cn("rounded-lg", navigationMenuShadow)}
      mode="menu"
      side="right"
      trigger={
        <Button
          className="[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/row:opacity-100 [@media(hover:hover)]:group-focus-within/row:opacity-100 [@media(hover:hover)]:data-[state=open]:opacity-100"
          size="icon-sm"
          tooltip={uiText("moreActionsName", "More actions for {name}", { name })}
          variant="neutral"
        >
          <Ellipsis aria-hidden="true" />
        </Button>
      }
    >
      {children}
    </FloatingPanel>
  );
}

/** Related sidebar destinations, with optional group label and actions. */
export function SidebarNavigationList({
  items,
  more,
  linkAs,
  density = "compact",
  className,
  ...root
}: SidebarNavigationListProps) {
  const uiText = useUiText("sidebarNavigationList");

  const collapsed = useContext(SidebarCollapsedContext);
  const rowClassName = cn(
    !collapsed && density === "comfortable" && "h-10",
    !collapsed && "group-data-[variant=container]/sidebar:h-11",
  );

  const rows = (
    <>
      {items.map((item) => {
        const showActions = Boolean(item.menu) && !collapsed;
        return (
          <li
            className={showActions ? "group/row flex items-center gap-xs" : undefined}
            key={item.name}
          >
            <SidebarNavRow
              active={item.active}
              className={cn(showActions && "flex-1", rowClassName)}
              href={item.href}
              icon={item.icon}
              label={item.name}
              linkAs={linkAs}
              onClick={item.onSelect}
            />
            {showActions ? <ItemMenu name={item.name}>{item.menu}</ItemMenu> : null}
          </li>
        );
      })}
      {more ? (
        <li>
          <SidebarNavRow
            className={rowClassName}
            href={more.href}
            icon={<Ellipsis aria-hidden="true" />}
            label={more.label ?? uiText("more", "More")}
            linkAs={linkAs}
            onClick={more.onSelect}
          />
        </li>
      ) : null}
    </>
  );

  const listClassName = "flex flex-col gap-xs group-data-[variant=container]/sidebar:gap-s";
  if (root.as === "ul") {
    const { as: _as, label: _label, ...props } = root;
    return (
      <ul
        className={cn(listClassName, className)}
        data-density={density}
        data-slot="sidebar-navigation-list"
        {...props}
      >
        {rows}
      </ul>
    );
  }

  const { as: _as, label, ...props } = root;
  return (
    <section
      aria-label={label}
      className={cn(listClassName, className)}
      data-density={density}
      data-slot="sidebar-navigation-list"
      {...props}
    >
      {label !== undefined ? (
        <div
          className={cn(
            "flex min-h-7 items-center px-s text-xs leading-4 font-medium text-muted-foreground",
            "group-data-[variant=container]/sidebar:min-h-0 group-data-[variant=container]/sidebar:px-0 group-data-[variant=container]/sidebar:uppercase",
            collapsed && "sr-only",
          )}
        >
          {label}
        </div>
      ) : null}
      <ul className={listClassName} data-density={density}>
        {rows}
      </ul>
    </section>
  );
}
