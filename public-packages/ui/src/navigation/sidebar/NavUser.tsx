"use client";

import { type ReactNode, useContext } from "react";

import { ChevronsUpDown } from "lucide-react";

import { Button } from "../../actions/button";
import {
  FloatingPanel,
  FloatingPanelLabel,
  FloatingPanelSeparator,
} from "../../overlays/floating-panel";
import { cn } from "../../styles/cn";
import { AccountIdentity } from "../AccountIdentity";
import { navigationMenuShadow } from "../menu-styles";
import { SidebarCollapsedContext } from "./collapsed-context";
import { SidebarTooltip } from "./SidebarTooltip";

export type NavUserProps = {
  /** Person's name, shown on the trigger and in the menu header. */
  name: ReactNode;
  /** Email or secondary line shown under the name. */
  email: ReactNode;
  /** Short initials for the avatar, such as "AL". */
  initials: string;
  /** Profile image. Replaces the initials when set. */
  src?: string;
  /** Shows the presence dot on the avatar. */
  showBadge?: boolean;
  /** Account menu items, such as "Profile" or "Sign out". */
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
};

/** The signed-in person's row at the foot of a sidebar. It opens an account menu upward. */
export function NavUser({
  name,
  email,
  initials,
  src,
  showBadge = false,
  children,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: NavUserProps) {
  const collapsed = useContext(SidebarCollapsedContext);
  return (
    <FloatingPanel
      align="start"
      className={cn("min-w-60 rounded-xl", navigationMenuShadow)}
      defaultOpen={defaultOpen}
      itemPresentation="rounded"
      mode="menu"
      onOpenChange={onOpenChange}
      open={open}
      side="top"
      trigger={
        <SidebarTooltip collapsed={collapsed} label={name}>
          <Button
            className={cn(
              "flex w-full min-w-0 cursor-pointer items-center gap-s rounded-lg min-h-12 px-s text-left transition-colors motion-duration-fast hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring data-[state=open]:bg-muted",
              collapsed && "justify-center px-0",
              className,
            )}
            data-slot="nav-user"
            type="button"
            variant="unstyled"
          >
            <AccountIdentity
              avatar={{ initials, showBadge, src }}
              className="flex-1 gap-0.5"
              compact={collapsed}
              name={name}
              nameClassName="leading-4.5"
              subtitle={email}
              trailing={
                <ChevronsUpDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
              }
            />
          </Button>
        </SidebarTooltip>
      }
    >
      <FloatingPanelLabel className="flex items-center gap-s font-normal">
        <AccountIdentity avatar={{ initials, src }} name={name} subtitle={email} />
      </FloatingPanelLabel>
      {children ? <FloatingPanelSeparator /> : null}
      {children}
    </FloatingPanel>
  );
}
