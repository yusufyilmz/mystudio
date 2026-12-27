"use client";

import { Fragment } from "react";

import { LogOut } from "lucide-react";

import { useUiText } from "../../layout/locale";
import {
  FloatingPanel,
  FloatingPanelGroup,
  FloatingPanelLabel,
  FloatingPanelSeparator,
} from "../../overlays/floating-panel";
import { MenuItem } from "../../overlays/menu-item";
import { cn } from "../../styles/cn";
import { AccountIdentity } from "../AccountIdentity";
import { navigationMenuShadow } from "../menu-styles";
import { ProfileMenuBackdrop } from "./ProfileMenuBackdrop";
import type { ProfileMenuPanelProps, ProfileMenuProps } from "./types";
import { UserMenuTrigger } from "./UserMenuTrigger";

export type { ProfileMenuProps } from "./types";

/** Opens a profile dropdown with grouped links and an optional sign-out action.
 * Use presentation="panel" to embed the identity and custom children directly.
 */
export function ProfileMenu({
  presentation = "dropdown",
  groups = [],
  signOut,
  children,
  footer,
  "aria-label": ariaLabelProp,
  ...props
}: ProfileMenuProps) {
  const uiText = useUiText("profileMenu");
  const ariaLabel =
    ariaLabelProp === undefined ? uiText("ariaLabel", "Profile menu") : ariaLabelProp;

  if (presentation === "panel") {
    return (
      <ProfileMenuPanel {...props} aria-label={ariaLabel} footer={footer}>
        {children}
      </ProfileMenuPanel>
    );
  }

  return (
    <FloatingPanel
      align="end"
      className="max-w-[calc(100vw-1.5rem)] border-none bg-transparent p-0 shadow-none"
      collisionPadding={12}
      modal={false}
      mode="menu"
      sideOffset={10}
      trigger={
        <UserMenuTrigger
          aria-label={props.initials ? `${ariaLabel}, ${props.initials}` : ariaLabel}
          className="size-[40px] shrink-0 justify-center p-0 [&_[data-slot=avatar]]:size-[32px]"
          imageSrc={props.imageSrc}
          initials={props.initials}
          layout="compact"
          name={props.name}
        />
      }
    >
      <ProfileMenuPanel
        role="group"
        {...props}
        aria-label={ariaLabel}
        className={cn("max-h-(--radix-dropdown-menu-content-available-height)", props.className)}
        footer={
          signOut ? (
            <>
              {footer}
              <MenuItem
                disabled={signOut.disabled}
                icon={<LogOut aria-hidden="true" />}
                onSelect={signOut.onSelect}
                state="destructive"
              >
                {signOut.label}
              </MenuItem>
            </>
          ) : (
            footer
          )
        }
      >
        {groups
          .filter((group) => group.items.length > 0)
          .map((group, index) => (
            <Fragment key={group.id}>
              {index > 0 && <FloatingPanelSeparator />}
              <FloatingPanelGroup aria-label={group.label}>
                {group.label && <FloatingPanelLabel>{group.label}</FloatingPanelLabel>}
                {group.items.map(({ href, icon: Icon, label }) => (
                  <MenuItem href={href} icon={Icon && <Icon aria-hidden="true" />} key={href}>
                    {label}
                  </MenuItem>
                ))}
              </FloatingPanelGroup>
            </Fragment>
          ))}
        {children}
      </ProfileMenuPanel>
    </FloatingPanel>
  );
}

function ProfileMenuPanel({
  className,
  name,
  handle,
  initials,
  imageSrc,
  footer,
  viewport = "desktop",
  children,
  "aria-label": ariaLabelProp,
  ...props
}: ProfileMenuPanelProps) {
  const uiText = useUiText("profileMenu");
  const ariaLabel =
    ariaLabelProp === undefined ? uiText("ariaLabel", "Profile menu") : ariaLabelProp;

  return (
    <section
      aria-label={ariaLabel}
      className={cn(
        "relative isolate flex max-w-full flex-col gap-s overflow-hidden rounded-2xl border border-border bg-popover p-sm text-popover-foreground",
        "[&_[data-slot=menu-item]]:shadow-none",
        navigationMenuShadow,
        viewport === "desktop" ? "w-80" : "max-h-[calc(100dvh-var(--spacing-lg))] w-full",
        className,
      )}
      data-slot="profile-menu"
      data-viewport={viewport}
      {...props}
    >
      <ProfileMenuBackdrop className="-z-10" />
      <div
        className="flex min-h-0 flex-col gap-s overflow-y-auto overscroll-contain [&>*]:shrink-0"
        data-slot="profile-menu-body"
      >
        <div className="flex shrink-0 flex-col items-center gap-s p-sm text-center">
          <AccountIdentity
            avatar={{
              className: "size-16 text-[length:calc(1.625rem*var(--text-scale))] leading-none",
              initials,
              src: imageSrc,
            }}
            className="max-w-full gap-xs leading-normal"
            name={name}
            nameClassName="text-lg leading-tight font-semibold"
            subtitle={handle}
          />
        </div>
        {children}
      </div>
      {footer ? (
        <div className="shrink-0 border-t border-border pt-xs" data-slot="profile-menu-footer">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
