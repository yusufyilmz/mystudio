"use client";

import type { ComponentProps, ReactElement, ReactNode } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "../../overlays/tooltip";

/** Keep the same trigger mounted when labels return so keyboard focus survives. */
export function SidebarTooltip({
  collapsed,
  label,
  children,
  ...triggerProps
}: Omit<ComponentProps<typeof TooltipTrigger>, "children" | "asChild"> & {
  collapsed: boolean;
  label: ReactNode;
  children: ReactElement;
}) {
  return (
    <Tooltip disabled={!collapsed}>
      <TooltipTrigger {...triggerProps} asChild>
        {children}
      </TooltipTrigger>
      {collapsed ? <TooltipContent side="right">{label}</TooltipContent> : null}
    </Tooltip>
  );
}
