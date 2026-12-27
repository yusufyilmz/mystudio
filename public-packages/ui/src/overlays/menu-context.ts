"use client";

import { createContext } from "react";

import type { ContextMenu, DropdownMenu, Menubar } from "radix-ui";

import type { MenuItemPresentation } from "./menu-styles";

export type MenubarLayout = "horizontal" | "vertical" | "tabs";
export const MenubarNavContext = createContext<MenubarLayout | null>(null);

/** Each Radix menu has its own focus and selection scope, including across portals. */
export const MenuContext = createContext<{
  primitive: typeof DropdownMenu | typeof ContextMenu | typeof Menubar;
  slot: "dropdown-menu" | "context-menu" | "menubar";
  presentation?: MenuItemPresentation;
} | null>(null);
