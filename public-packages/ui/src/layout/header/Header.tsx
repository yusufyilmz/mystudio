import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../styles/cn";
import { HeaderSearch } from "./HeaderSearch";
import { barSurfaceClass } from "./surface";

export type HeaderContext = "public" | "studio" | "portfolio";
export type HeaderViewport = "desktop" | "tablet" | "mobile" | "compact";

export interface HeaderProps extends ComponentProps<"header"> {
  /** Account and utility controls at the end of the bar, such as theme customisation or sign in. */
  actions?: ReactNode;
  /** Context of the bar. Studio is taller and keeps more room for its tools. */
  context?: HeaderContext;
  /** Brand, or the navigation trigger and brand on narrow screens. */
  leading?: ReactNode;
  /** Primary navigation. Leave it out on narrow screens and move it into a menu. */
  navigation?: ReactNode;
  /** Center the menu by default, or place it beside the brand or controls with a divider. */
  navigationPosition?: "left" | "center" | "right";
  /** Shows the search icon before the actions and receives the query on submit. */
  onSearch?: (query: string) => void;
  /** Accessible names for search and close. The search name also labels the field. */
  searchLabels?: { search: string; close?: string };
  /**
   * Appearance and language controls at the very end. On desktop a thin rule separates them
   * from the actions.
   */
  settings?: ReactNode;
  /** Screen class. Compact is for very narrow screens. */
  viewport?: HeaderViewport;
}

const contextDesktopClasses = {
  portfolio: "min-h-14 px-md py-s",
  public: "min-h-14 ps-(--spacing-md) pe-(--spacing-s) py-xs",
  studio: "min-h-16 ps-(--spacing-lg) pe-(--spacing-sm) py-s",
} satisfies Record<HeaderContext, string>;

const viewportClasses = {
  compact: "min-h-[3.75rem] px-xs py-xs",
  desktop: "",
  mobile: "min-h-[3.75rem] px-s py-xs",
  tablet: "min-h-14 px-md py-s",
} satisfies Record<HeaderViewport, string>;

export function HeaderSeparator() {
  return <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border" data-slot="separator" />;
}

// Give search the whole row on narrow bars without unmounting the other controls.
const hideOnNarrow = "@max-2xl/header:group-has-[[data-search-open]]/header:hidden";

function HeaderControls({
  actions,
  settings,
  viewport,
  onSearch,
  searchLabels,
}: Pick<HeaderProps, "actions" | "settings" | "viewport" | "onSearch" | "searchLabels">) {
  const buttons = (
    <>
      {actions}
      {actions && settings && viewport === "desktop" && <HeaderSeparator />}
      {settings}
    </>
  );
  if (!onSearch) return buttons;
  return (
    <>
      <HeaderSearch labels={searchLabels} onSearch={onSearch} />
      {(actions || settings) && (
        <div className={cn("flex shrink-0 items-center gap-s max-lg:gap-0", hideOnNarrow)}>
          {buttons}
        </div>
      )}
    </>
  );
}

/**
 * Top bar for a page or Studio. Supply onSearch for built-in search or actions for custom controls.
 */
export function Header({
  actions,
  className,
  context = "public",
  leading,
  navigation,
  navigationPosition = "center",
  onSearch,
  searchLabels,
  settings,
  viewport = "desktop",
  ...props
}: HeaderProps) {
  const desktop = viewport === "desktop";
  // With centred navigation, both ends take the same share so the links sit in the middle.
  const centred =
    (desktop || viewport === "tablet") && Boolean(navigation) && navigationPosition === "center";
  const right = Boolean(navigation) && navigationPosition === "right";
  const end = Boolean(actions || settings || onSearch);
  return (
    <header
      {...props}
      className={cn(
        "flex min-w-0 items-center gap-s",
        // The glass backdrop confines the dropdown to this header's stacking context.
        "has-[[data-slot=navigation-menu-navbar-item][data-state=open]]:z-10",
        onSearch && "@container/header group/header",
        barSurfaceClass,
        desktop ? contextDesktopClasses[context] : viewportClasses[viewport],
        className,
      )}
      data-context={context}
      data-material="floating"
      data-viewport={viewport}
    >
      {(leading || centred) && (
        <div
          className={cn(
            "flex min-w-0 items-center gap-xs",
            centred ? "min-w-fit flex-1" : "shrink-0",
            onSearch && [hideOnNarrow, "group-has-[[data-search-open]]/header:flex-none"],
          )}
        >
          {leading}
        </div>
      )}
      {navigation && (
        <div
          className={cn(
            "flex min-w-0 items-center gap-xs",
            "[&_.navigation-menu-item]:text-[length:calc(0.875rem*var(--text-scale))] [&_.navigation-menu-item]:leading-5",
            "[&_.navigation-menu-item]:font-medium [&_.navigation-menu-item:is([aria-current=page],[data-active=true])]:font-semibold",
            right && "ms-auto",
            onSearch && "group-has-[[data-search-open]]/header:hidden",
          )}
          data-slot="header-navigation"
        >
          {navigationPosition === "left" && leading && <HeaderSeparator />}
          {navigation}
          {right && end && <HeaderSeparator />}
        </div>
      )}
      {(end || centred) && (
        <div
          className={cn(
            "flex min-w-0 items-center justify-end gap-s max-lg:gap-0",
            !right && "ms-auto",
            centred ? "min-w-fit flex-1" : "shrink-0",
            onSearch &&
              "group-has-[[data-search-open]]/header:min-w-0 group-has-[[data-search-open]]/header:flex-1",
          )}
          data-slot="header-actions"
        >
          <HeaderControls
            actions={actions}
            onSearch={onSearch}
            searchLabels={searchLabels}
            settings={settings}
            viewport={viewport}
          />
        </div>
      )}
    </header>
  );
}
