"use client";

import "./mobile-menu.css";

import type { ReactNode } from "react";

import { Menu, X } from "lucide-react";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from "../../overlays/drawer/Drawer";
import { cn } from "../../styles/cn";

export type MobileMenuProps = {
  /** Opens from the left by default. Use end for a right-hand trigger. Legacy center uses the left. */
  align?: "start" | "center" | "end";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Override the localized accessible name of the trigger. */
  label?: string;
  /** Accessible name of the button that closes the panel. */
  closeLabel?: string;
  /** Heading shown at the top of the panel. */
  title?: string;
  /** Drawer content, usually a Menubar with items and layout="vertical". */
  children: ReactNode;
  /** Primary action shown under the items, such as "Create CV". */
  footer?: ReactNode;
  className?: string;
};

/**
 * A mobile navigation drawer. Choosing a link, pressing Escape or tapping the backdrop closes it.
 */
export function MobileMenu({
  align = "start",
  open,
  onOpenChange,
  label,
  closeLabel: closeLabelProp,
  title: titleProp,
  children,
  footer,
  className,
}: MobileMenuProps) {
  const uiText = useUiText("mobileMenu");
  const closeLabel = closeLabelProp === undefined ? uiText("closeLabel") : closeLabelProp;
  const title = titleProp === undefined ? uiText("menu") : titleProp;

  const direction = align === "end" ? "right" : "left";
  return (
    <Drawer direction={direction} onOpenChange={onOpenChange} open={open}>
      <DrawerTrigger asChild>
        <Button
          className="size-10"
          size="icon-lg"
          tooltip={label ?? uiText("openLabel")}
          variant="ghost"
        >
          <Menu aria-hidden="true" />
        </Button>
      </DrawerTrigger>
      <DrawerContent
        className={cn(
          "mobile-menu z-120 w-80 max-w-[calc(100vw-3rem)] overflow-hidden p-md",
          className,
        )}
        direction={direction}
        overlayClassName="z-120"
        title={title}
      >
        <DrawerClose asChild>
          <Button
            aria-label={closeLabel}
            className="absolute inset-e-(--spacing-md) top-(--spacing-md) size-10"
            size="icon-lg"
            variant="ghost"
          >
            <X aria-hidden="true" />
          </Button>
        </DrawerClose>
        <div
          className="flex flex-col gap-md"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a[href]"))
              onOpenChange(false);
          }}
        >
          {children}
          {footer ? <div className="flex flex-col gap-s">{footer}</div> : null}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
