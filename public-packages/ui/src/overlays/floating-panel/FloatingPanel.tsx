"use client";

import { type ComponentProps, type ReactElement, useContext } from "react";

import * as HoverCard from "@radix-ui/react-hover-card";
import { ContextMenu, DropdownMenu, Popover } from "radix-ui";

import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";
import { MenuContext } from "../menu-context";
import {
  floatingPanelClass,
  type MenuItemPresentation,
  menuLabelClass,
  menuPanelClass,
  menuSeparatorClass,
} from "../menu-styles";
import { usePortalScope } from "../usePortalScope";

const primitives = { context: ContextMenu, hover: HoverCard, menu: DropdownMenu, popover: Popover };

export type FloatingPanelProps = Pick<
  ComponentProps<typeof Popover.Root>,
  "open" | "onOpenChange"
> & {
  /** A single focusable element that accepts a ref and trigger events. */
  trigger: ReactElement;
} & PanelOptions;

type MenuOptions = {
  dir?: "ltr" | "rtl";
  modal?: boolean;
  label?: string;
  itemPresentation?: MenuItemPresentation;
};

type PanelOptions =
  | (ComponentProps<typeof ContextMenu.Content> &
      MenuOptions & {
        mode: "context";
        /** The pointer or keyboard event supplies the anchor. */
        defaultOpen?: never;
        disabled?: boolean;
      })
  | (ComponentProps<typeof DropdownMenu.Content> &
      MenuOptions & {
        mode: "menu";
        disabled?: never;
        defaultOpen?: boolean;
      })
  | (ComponentProps<typeof HoverCard.Content> & {
      mode: "hover";
      defaultOpen?: boolean;
      openDelay?: number;
      closeDelay?: number;
      width?: "default" | "wide" | null;
    })
  | (ComponentProps<typeof Popover.Content> & {
      mode: "popover";
      defaultOpen?: boolean;
      modal?: boolean;
      description?: string;
    });

/** Open a menu, a right-click context menu, a hover preview or an interactive popover. */
export function FloatingPanel({
  trigger,
  open,
  onOpenChange,
  defaultOpen,
  sideOffset,
  className,
  ...options
}: FloatingPanelProps) {
  const portal = usePortalScope();
  const { Root, Trigger, Portal, Content } = primitives[options.mode];
  const panel = panelOptions(options);

  return (
    <Root defaultOpen={defaultOpen} onOpenChange={onOpenChange} open={open} {...panel.root}>
      <Trigger asChild disabled={options.mode === "context" ? options.disabled : undefined}>
        {trigger}
      </Trigger>
      <Portal>
        <Content
          {...panel.content}
          {...portal.attributes}
          className={cn(panel.className, className, portal.className)}
          sideOffset={sideOffset ?? (options.mode === "context" ? 2 : 6)}
        >
          <MenuContext.Provider value={panel.menu}>{panel.children}</MenuContext.Provider>
        </Content>
      </Portal>
    </Root>
  );
}

function panelOptions(options: PanelOptions) {
  switch (options.mode) {
    case "context":
    case "menu": {
      const { mode, children, modal, itemPresentation, label, ...rest } = options;
      const slot: "context-menu" | "dropdown-menu" =
        mode === "context" ? "context-menu" : "dropdown-menu";
      const { disabled: _disabled, dir, ...content } = rest;
      return {
        children: (
          <>
            {label ? <FloatingPanelLabel>{label}</FloatingPanelLabel> : null}
            {children}
          </>
        ),
        className: cn(menuPanelClass, mode === "menu" && "min-w-48"),
        content: { ...content, align: content.align ?? "start", "data-slot": `${slot}-content` },
        menu: { presentation: itemPresentation, primitive: primitives[mode], slot },
        root: { dir, modal },
      };
    }
    case "hover": {
      const {
        mode: _mode,
        children,
        openDelay,
        closeDelay,
        width = "default",
        side = "top",
        ...content
      } = options;
      return {
        children,
        className: cn(
          floatingPanelClass,
          "z-50 flex flex-col gap-s rounded-xl p-md",
          width === "wide" ? "w-96" : "w-64",
        ),
        content: {
          "data-slot": "hover-card-content",
          "data-width": width ?? "default",
          side,
          ...content,
        },
        menu: null,
        root: { closeDelay, openDelay },
      };
    }
    case "popover": {
      const {
        mode: _mode,
        children,
        modal,
        title,
        description,
        "aria-label": label,
        ...content
      } = options;
      return {
        children:
          title || description ? (
            <>
              {title ? (
                <Typography
                  as="p"
                  className="font-medium text-sm text-popover-foreground"
                  variant="inherit"
                >
                  {title}
                </Typography>
              ) : null}
              {description ? (
                <Typography as="p" className="text-muted-foreground text-sm" variant="inherit">
                  {description}
                </Typography>
              ) : null}
              {children}
            </>
          ) : (
            children
          ),
        className: cn(floatingPanelClass, "z-50 flex w-72 flex-col gap-sm rounded-md p-md"),
        content: { "data-slot": "popover-content", ...content, "aria-label": label ?? title },
        menu: null,
        root: { modal },
      };
    }
  }
}

export const FloatingPanelClose = Popover.Close;

function usePanelMenu() {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error("Menu parts require a menu or context panel.");
  return menu;
}

export function FloatingPanelGroup(props: ComponentProps<typeof DropdownMenu.Group>) {
  const { primitive: Menu } = usePanelMenu();
  return <Menu.Group {...props} />;
}

export function FloatingPanelRadioGroup(props: ComponentProps<typeof DropdownMenu.RadioGroup>) {
  const { primitive: Menu } = usePanelMenu();
  return <Menu.RadioGroup {...props} />;
}

export function FloatingPanelSub(props: ComponentProps<typeof DropdownMenu.Sub>) {
  const { primitive: Menu } = usePanelMenu();
  return <Menu.Sub {...props} />;
}

export function FloatingPanelSubContent({
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.SubContent>) {
  const { primitive: Menu, slot } = usePanelMenu();
  const portal = usePortalScope();
  return (
    <Menu.Portal>
      <Menu.SubContent
        {...portal.attributes}
        className={cn(menuPanelClass, className, portal.className)}
        data-slot={`${slot}-sub-content`}
        {...props}
      />
    </Menu.Portal>
  );
}

export function FloatingPanelLabel({
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.Label>) {
  const { primitive: Menu, slot } = usePanelMenu();
  return (
    <Menu.Label className={cn(menuLabelClass, className)} data-slot={`${slot}-label`} {...props} />
  );
}

export function FloatingPanelSeparator({
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.Separator>) {
  const { primitive: Menu, slot } = usePanelMenu();
  return (
    <Menu.Separator
      className={cn(menuSeparatorClass, className)}
      data-slot={`${slot}-separator`}
      {...props}
    />
  );
}
