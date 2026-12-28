"use client";

import "../menu-nav.css";

import {
  type ComponentProps,
  type ContextType,
  cloneElement,
  type ElementType,
  isValidElement,
  type PointerEventHandler,
  type ReactNode,
  useContext,
} from "react";

import { Check, ChevronRight } from "lucide-react";
import type { DropdownMenu } from "radix-ui";

import { Button, type ButtonOptions } from "../../actions/button";
import { type BorderAccent, BorderAccentLayer } from "../../effects/background";
import {
  ControlEffectLayers,
  controlAttributes,
  controlEffectClass,
  pointerHandler,
} from "../../effects/ControlLayers";
import { cn } from "../../styles/cn";
import { MenubarNavContext, MenuContext } from "../menu-context";
import {
  type MenuItemDensity,
  type MenuItemPresentation,
  menuDestructiveItemClass,
  menuIndicatorItemClass,
  menuRowClass,
  menuRowFocusClass,
  menuShortcutClass,
  navigationMenuItem,
  radixMenuItemClass,
} from "../menu-styles";

export type MenuItemState = "default" | "hover" | "focus" | "disabled" | "destructive";

type MenuEffects = Pick<ButtonOptions, "effect" | "hoverEffect" | "borderEffect"> & {
  /** A persistent edge stripe. Omit for the navigation state underline or use "none" to hide it. */
  borderAccent?: BorderAccent;
};

type MenuItemCommon = MenuEffects & {
  /** Render a navigation button or link with a bottom accent for the current page or open menu. */
  nav?: boolean;
  /** Glyph shown before the label, usually a Lucide icon. */
  icon?: ReactNode;
  /** Hides the icon even when one is given. */
  showIcon?: boolean;
  /** Visual state. Hover and focus also apply through the pointer and keyboard. */
  state?: MenuItemState;
  density?: MenuItemDensity;
  presentation?: MenuItemPresentation;
  /** Keyboard shortcut shown for reference. It does not register a binding. */
  shortcut?: ReactNode;
  /** Optional trailing glyph, such as a chevron. */
  endIcon?: ReactNode;
};

type NativeItem =
  | (Omit<ComponentProps<"a">, "onSelect"> & { href: string; linkAs?: ElementType })
  | (Omit<ComponentProps<"button">, "onSelect"> & { href?: undefined; linkAs?: never });

type ActionProps = (NativeItem | ComponentProps<typeof DropdownMenu.Item>) & {
  kind?: "action";
  onSelect?: (event: Event) => void;
};

type ItemBehavior =
  | ActionProps
  | (Omit<ComponentProps<typeof DropdownMenu.CheckboxItem>, "asChild"> & { kind: "checkbox" })
  | (Omit<ComponentProps<typeof DropdownMenu.RadioItem>, "asChild"> & {
      kind: "radio";
      indicator?: "dot" | "trailing-check";
    })
  | (Omit<ComponentProps<typeof DropdownMenu.SubTrigger>, "asChild"> & { kind: "submenu" });

export type MenuItemProps = MenuItemCommon & ItemBehavior & { inset?: boolean };

type Menu = NonNullable<ContextType<typeof MenuContext>>;

const stateClass: Record<MenuItemState, string> = {
  default: "hover:bg-muted focus-visible:bg-muted",
  destructive:
    "text-destructive-text hover:bg-destructive/10 focus-visible:bg-destructive/10 [&_svg]:text-destructive-text",
  disabled: "pointer-events-none cursor-not-allowed text-muted-foreground opacity-50",
  focus: "bg-muted ring-2 ring-inset ring-ring",
  hover: "bg-muted",
};

function menubarAccent(props: MenuItemProps) {
  const selected =
    props["aria-current"] === "page" ||
    ("data-active" in props && (props["data-active"] === true || props["data-active"] === "true"));
  return selected ? "bottom" : "none";
}

/** A link or button on its own, or an action, checkbox, radio option or submenu trigger inside a menu. */
export function MenuItem(props: MenuItemProps) {
  const menu = useContext(MenuContext);
  const layout = useContext(MenubarNavContext);
  const inMenubar = layout && props.nav;
  const {
    nav,
    effect,
    hoverEffect = inMenubar ? "glow" : undefined,
    borderEffect,
    borderAccent = inMenubar ? menubarAccent(props) : undefined,
    inset,
    icon,
    showIcon = true,
    state = "default",
    density = "compact",
    presentation = menu?.presentation ?? "standard",
    shortcut,
    endIcon,
    className,
    children,
    ...rest
  } = props;
  const controlled = !!menu && !nav;
  const classes = itemClasses({
    className: cn(
      inMenubar && "tracking-wide",
      inMenubar && layout === "horizontal" && "min-h-9",
      className,
    ),
    controlled,
    density,
    inset:
      inset ||
      rest.kind === "checkbox" ||
      (rest.kind === "radio" && rest.indicator !== "trailing-check"),
    kind: rest.kind,
    nav,
    presentation,
    state,
  });
  const content =
    "asChild" in rest && rest.asChild ? (
      children
    ) : (
      <ItemContent
        controlled={controlled}
        endIcon={endIcon}
        icon={showIcon ? icon : undefined}
        nav={nav}
        presentation={presentation}
        shortcut={shortcut}
      >
        {children}
      </ItemContent>
    );

  const item = decorateItem(rest, classes, content, state, {
    borderAccent,
    borderEffect,
    effect,
    hoverEffect,
  });
  if (controlled) return renderMenuItem(menu, item.attributes, item.classes, state, item.content);
  if (item.attributes.kind && item.attributes.kind !== "action")
    throw new Error("Menu choices require a menu or menubar.");
  return renderNativeItem(item.attributes, item.classes, state, item.content, nav);
}

function decorateItem(
  attributes: ItemBehavior,
  classes: string,
  content: ReactNode,
  state: MenuItemState,
  { effect = "none", hoverEffect = "none", borderEffect = "none", borderAccent }: MenuEffects,
) {
  const decorated = effect !== "none" || hoverEffect !== "none" || borderEffect !== "none";
  if (
    (!decorated && !borderAccent) ||
    state === "disabled" ||
    ("disabled" in attributes && attributes.disabled) ||
    attributes["aria-disabled"] === true ||
    attributes["aria-disabled"] === "true"
  )
    return { attributes, classes, content };

  const stripe = borderAccent && borderAccent !== "none";
  const layers = (
    <>
      {stripe && <BorderAccentLayer accent={borderAccent} />}
      <ControlEffectLayers effect={effect} hoverEffect={hoverEffect} />
    </>
  );
  return {
    attributes: {
      ...attributes,
      "data-border-accent":
        typeof borderAccent === "string" ? borderAccent : borderAccent?.position,
      ...controlAttributes(effect, hoverEffect, borderEffect, "href" in attributes),
      onPointerMove: pointerHandler(
        effect,
        attributes.onPointerMove as PointerEventHandler<HTMLElement>,
      ),
    },
    classes: cn(
      (stripe || decorated) && "relative isolate overflow-hidden",
      controlEffectClass(effect, hoverEffect),
      classes,
    ),
    content: stripe || effect !== "none" ? withLayers(attributes, content, layers) : content,
  };
}

function withLayers(attributes: ItemBehavior, content: ReactNode, layers: ReactNode) {
  // Radix asChild must still receive a single element to attach handlers and focus to.
  if (
    "asChild" in attributes &&
    attributes.asChild &&
    isValidElement<{ children?: ReactNode }>(content)
  ) {
    return cloneElement(content, {}, layers, content.props.children);
  }
  return (
    <>
      {layers}
      {content}
    </>
  );
}

function itemClasses({
  className,
  controlled,
  density,
  inset,
  kind,
  nav,
  presentation,
  state,
}: Pick<MenuItemProps, "className" | "density" | "inset" | "kind" | "nav" | "presentation"> & {
  controlled: boolean;
  state: MenuItemState;
}) {
  if (controlled)
    return cn(
      radixMenuItemClass(presentation, density),
      inset && menuIndicatorItemClass,
      state === "destructive" && menuDestructiveItemClass,
      kind === "submenu" && "data-[state=open]:bg-muted",
      className,
    );
  return cn(
    nav
      ? navigationMenuItem
      : [
          menuRowClass(presentation, density),
          menuRowFocusClass,
          "text-left transition-colors motion-duration-fast",
        ],
    "w-full cursor-pointer no-underline disabled:pointer-events-none disabled:opacity-50",
    (!nav || state !== "default") && stateClass[state],
    className,
  );
}

function ItemContent({
  controlled,
  nav,
  icon,
  presentation,
  shortcut,
  endIcon,
  children,
}: MenuItemCommon & {
  children?: ReactNode;
  controlled: boolean;
}) {
  return (
    <>
      {icon ? (
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center",
            nav ? "size-5 [&_svg]:size-5" : presentation === "rounded" ? "size-[17px]" : "size-4",
          )}
        >
          {icon}
        </span>
      ) : null}
      {nav ? (
        children
      ) : (
        <span className={controlled ? "min-w-0 flex-1 truncate" : "min-w-0 flex-1 wrap-anywhere"}>
          {children}
        </span>
      )}
      {shortcut ? <span className={menuShortcutClass}>{shortcut}</span> : null}
      {endIcon ? (
        <span aria-hidden="true" className="shrink-0">
          {endIcon}
        </span>
      ) : null}
    </>
  );
}

function renderMenuItem(
  menu: Menu,
  rest: ItemBehavior,
  className: string,
  state: MenuItemState,
  content: ReactNode,
) {
  const { primitive: Menu, slot } = menu;
  const shared = {
    className,
    "data-variant": state === "destructive" ? "destructive" : "default",
    disabled: state === "disabled" || ("disabled" in rest && rest.disabled),
  };
  if (rest.kind === "checkbox") {
    const { kind: _kind, ...item } = rest;
    return (
      <Menu.CheckboxItem {...item} {...shared} data-slot={`${slot}-checkbox-item`}>
        <Menu.ItemIndicator className="absolute left-2 flex size-4 items-center justify-center">
          <Check aria-hidden className="size-4" />
        </Menu.ItemIndicator>
        {content}
      </Menu.CheckboxItem>
    );
  }
  if (rest.kind === "radio") {
    const { kind: _kind, indicator, ...item } = rest;
    return (
      <Menu.RadioItem {...item} {...shared} data-slot={`${slot}-radio-item`}>
        {content}
        {indicator === "trailing-check" ? (
          <Menu.ItemIndicator className="flex">
            <Check aria-hidden className="size-4" />
          </Menu.ItemIndicator>
        ) : (
          <Menu.ItemIndicator className="absolute left-2 flex size-4 items-center justify-center">
            <span aria-hidden className="size-2 rounded-full bg-current" />
          </Menu.ItemIndicator>
        )}
      </Menu.RadioItem>
    );
  }
  if (rest.kind === "submenu") {
    const { kind: _kind, ...item } = rest;
    return (
      <Menu.SubTrigger {...item} {...shared} data-slot={`${slot}-sub-trigger`}>
        {content}
        <ChevronRight aria-hidden className="ml-auto size-4 text-muted-foreground" />
      </Menu.SubTrigger>
    );
  }
  if ("href" in rest && rest.href !== undefined) {
    const { href, linkAs, onSelect, kind: _kind, ...anchor } = rest;
    const Link = shared.disabled ? "a" : (linkAs ?? "a");
    return (
      <Menu.Item {...shared} asChild data-slot={`${slot}-item`} onSelect={onSelect}>
        <Link
          {...anchor}
          href={shared.disabled ? undefined : href}
          onClick={shared.disabled ? undefined : anchor.onClick}
        >
          {content}
        </Link>
      </Menu.Item>
    );
  }
  const { kind: _kind, ...item } = rest;
  return (
    <Menu.Item
      {...(item as ComponentProps<typeof DropdownMenu.Item>)}
      {...shared}
      data-slot={`${slot}-item`}
    >
      {content}
    </Menu.Item>
  );
}

function renderNativeItem(
  rest: ActionProps,
  className: string,
  state: MenuItemState,
  content: ReactNode,
  nav = false,
) {
  if ("href" in rest && rest.href !== undefined) {
    const { href, linkAs, kind: _kind, onSelect, onClick, ...anchor } = rest;
    // A link cannot be disabled, so it loses its destination, handler and place in the tab order.
    const disabled = state === "disabled";
    const Link = disabled ? "a" : nav ? Button : (linkAs ?? "a");
    return (
      <Link
        {...(nav && !disabled && { linkAs, variant: "ghost" })}
        className={className}
        data-slot="menu-item"
        data-state={state}
        href={href}
        onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
          onClick?.(event);
          if (!event.defaultPrevented) onSelect?.(event.nativeEvent);
        }}
        {...anchor}
        {...(disabled && {
          "aria-disabled": true,
          href: undefined,
          onClick: undefined,
          role: "link",
          tabIndex: undefined,
        })}
      >
        {content}
      </Link>
    );
  }

  const { kind: _kind, onSelect, ...attributes } = rest;
  const button = attributes as ComponentProps<"button">;
  return (
    <Button
      className={className}
      data-slot="menu-item"
      data-state={state}
      type="button"
      unstyled={!nav}
      variant={nav ? "ghost" : undefined}
      {...button}
      disabled={state === "disabled" || button.disabled}
      onClick={(event) => {
        button.onClick?.(event);
        if (!event.defaultPrevented) onSelect?.(event.nativeEvent);
      }}
    >
      {content}
    </Button>
  );
}
