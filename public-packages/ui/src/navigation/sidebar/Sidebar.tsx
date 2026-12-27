"use client";

import "../../overlays/menu-nav.css";

import { type ComponentProps, type ReactNode, useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "../../actions/button";
import { Separator } from "../../layout/separator";
import { navigationMenuBackground } from "../../overlays/menu-styles";
import { cn } from "../../styles/cn";
import { SidebarCollapsedContext } from "./collapsed-context";

type SidebarState = "expanded" | "icon";

export type SidebarProps = Omit<ComponentProps<"aside">, "children"> & {
  /** Names the sidebar for assistive technology, such as "Main navigation". */
  "aria-label": string;
  /** Header slot, usually TeamSwitcher. */
  header?: ReactNode;
  /** Footer slot, usually NavUser. */
  footer?: ReactNode;
  /** Navigation groups, such as NavMain and SidebarNavigationList. */
  children: ReactNode;
  /** Page fills its parent and scrolls the links. Container fits its content. */
  variant?: "page" | "container";
  /** Controlled state. Pair with onStateChange to enable the floating toggle. */
  state?: SidebarState;
  /** Initial state when the sidebar manages its own collapse. */
  defaultState?: SidebarState;
  onStateChange?: (state: SidebarState) => void;
  /** Supply both localized action names to show the floating edge button. */
  toggleLabels?: { collapse: string; expand: string };
};

/** Scrollable page navigation or a content-sized container with optional header, footer and floating toggle for the icon rail. */
export function Sidebar({
  header,
  footer,
  children,
  variant = "page",
  state,
  defaultState = "expanded",
  onStateChange,
  toggleLabels,
  className,
  ...props
}: SidebarProps) {
  const [localState, setLocalState] = useState(defaultState);
  const current = state ?? localState;
  const collapsed = current === "icon";
  const inset = variant === "container";
  const slotClass = cn(
    "flex min-h-16 w-full shrink-0 items-center",
    collapsed ? "justify-center" : "px-s",
  );
  const toggleLabel = collapsed ? toggleLabels?.expand : toggleLabels?.collapse;
  const Chevron = collapsed ? ChevronRight : ChevronLeft;

  function toggle() {
    const next = collapsed ? "expanded" : "icon";
    if (state === undefined) setLocalState(next);
    onStateChange?.(next);
  }

  return (
    <SidebarCollapsedContext.Provider value={collapsed}>
      <aside
        className={cn(
          navigationMenuBackground,
          "group/sidebar relative flex min-h-0 shrink-0 flex-col rounded-2xl p-0",
          "transition-[width] ease-in-out duration-[calc(var(--transition-medium)*var(--motion-scale,1))] motion-reduce:transition-none",
          inset ? "h-fit self-start w-54" : "h-full w-64",
          collapsed && "w-12",
          className,
        )}
        data-slot="sidebar"
        data-state={current}
        data-variant={variant}
        {...props}
      >
        {toggleLabel && (state === undefined || onStateChange) ? (
          <Button
            aria-expanded={!collapsed}
            aria-label={toggleLabel}
            className={cn(
              "absolute z-10 grid size-7 -translate-y-1/2 translate-x-1/2 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground shadow-md hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring after:absolute after:-inset-1 rtl:-translate-x-1/2",
              header ? "top-16" : "top-6",
              collapsed && !header ? "-end-2" : "-end-px",
            )}
            data-slot="sidebar-toggle"
            onClick={toggle}
            title={toggleLabel}
            type="button"
            variant="unstyled"
          >
            <Chevron aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Button>
        ) : null}
        {header ? (
          <>
            <div className={slotClass}>{header}</div>
            <Separator />
          </>
        ) : null}
        <div
          className={cn(
            "flex min-h-0 w-full flex-col gap-sm",
            !inset && "flex-1 overflow-y-auto",
            collapsed ? "items-center py-s" : inset ? "p-sm" : "p-s",
          )}
          data-slot="sidebar-content"
        >
          {children}
        </div>
        {footer ? (
          <>
            <Separator />
            <div className={slotClass}>{footer}</div>
          </>
        ) : null}
      </aside>
    </SidebarCollapsedContext.Provider>
  );
}
