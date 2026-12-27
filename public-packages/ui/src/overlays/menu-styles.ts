import { cn } from "../styles/cn";

export type MenuItemPresentation = "standard" | "rounded";
export type MenuItemDensity = "compact" | "comfortable";

/** Shared elevation for floating menus, standalone commands and popovers. */
export const menuShadow = "shadow-lg";

export const floatingPanelClass = cn(
  menuShadow,
  "border border-border bg-popover text-popover-foreground outline-none motion-anchored",
);

export const menuPanelClass = cn(
  floatingPanelClass,
  "z-[120] min-w-44 overflow-hidden rounded-md p-xs",
  // Radix flips side menus but can run out of room on both sides. Shift only the overhang.
  "relative data-[side=right]:right-[max(0px,100%_-_var(--radix-popper-available-width))] data-[side=left]:left-[max(0px,100%_-_var(--radix-popper-available-width))]",
);

export const menuRowBaseClass =
  "flex min-w-0 items-center gap-s rounded-sm px-s font-sans text-sm text-foreground outline-none";

export const menuRowFocusClass =
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

export const menuTriggerClass =
  "flex items-center rounded-lg px-sm font-sans text-sm transition-colors motion-duration-fast focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

export const menuShortcutClass = "ml-auto text-muted-foreground text-xs tracking-widest";

export function menuRowClass(
  presentation: MenuItemPresentation = "standard",
  density: MenuItemDensity = "compact",
) {
  return cn(
    menuRowBaseClass,
    presentation === "rounded"
      ? "gap-sm rounded-xl px-sm py-[7px] [&_svg]:size-[17px]"
      : "py-1.5 font-medium [&_svg]:size-4",
    density === "comfortable" ? "min-h-11" : presentation === "rounded" ? "min-h-9" : "min-h-8",
    "[&_svg]:shrink-0 [&_svg]:text-muted-foreground",
  );
}

/** Radix owns the highlighted and disabled states of menu items. */
export function radixMenuItemClass(
  presentation: MenuItemPresentation = "standard",
  density: MenuItemDensity = "compact",
) {
  return cn(
    menuRowClass(presentation, density),
    "relative cursor-default select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted",
    presentation === "rounded" &&
      "transition-colors motion-duration-fast data-highlighted:focus-visible:ring-2 data-highlighted:focus-visible:ring-inset data-highlighted:focus-visible:ring-ring",
  );
}

/** Destructive items keep the danger tone when highlighted. */
export const menuDestructiveItemClass =
  "text-destructive-text data-highlighted:bg-destructive/10 [&_svg]:text-destructive-text";

/** Checkbox and radio items leave room for their indicator. */
export const menuIndicatorItemClass = "pl-8";

export const menuLabelClass = "px-s py-1.5 font-sans font-medium text-popover-foreground text-sm";

export const menuSeparatorClass = "m-xs h-px bg-border";

export const navigationMenuBackground =
  "navigation-menu-background rounded-xl border border-transparent p-xs";

/** Flat links and Radix triggers share the same control, including its selected state. */
export const navigationMenuItem =
  "navigation-menu-item flex min-h-10 min-w-0 items-center justify-center gap-s rounded-lg border border-transparent px-s py-xs text-center text-sm leading-normal font-medium text-muted-foreground transition-colors motion-duration-fast hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground data-active:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
