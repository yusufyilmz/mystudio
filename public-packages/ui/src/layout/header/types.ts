import type { ElementType, ReactElement, ReactNode } from "react";

import type { ProfileMenuProps } from "../../navigation/profile-menu";
import type { ThemeSettingsToggleOptions } from "../../theme/controls/theme-settings-toggle";
import type { HeaderProps } from "./Header";

export type PageHeaderLink = {
  /** Optional host router for this destination, including in the phone drawer. */
  linkAs?: ElementType;
  href: string;
  label: string;
  /** Shorter text for a link displayed inline in a wide navigation group. */
  shortLabel?: string;
  /**
   * Marks the current page. Pass `true` or `false` on every link to decide it in the app, such as
   * for query strings or client navigation. Leave it out to follow the path or section in view.
   */
  current?: boolean;
};

export type PageHeaderMenuGroup = {
  /** Heading above the links and the name of their navigation. */
  label?: string;
  links: readonly PageHeaderLink[];
};

/** A direct destination or a named dropdown of destinations. */
export type PageHeaderItem =
  | PageHeaderLink
  | {
      label: string;
      /** Used for the default panel, current page detection and the phone drawer. */
      links: readonly PageHeaderLink[];
      /** Show the destinations directly from the xl breakpoint. The drawer still groups them. */
      inlineOnWide?: boolean;
      /** A custom NavigationMenuPanel, for example columns of links and a featured card. */
      panel?: ReactNode;
    };

export type PageHeaderNavigation = {
  /** Overrides the localized name of the navigation and phone drawer. */
  label?: string;
  items: readonly PageHeaderItem[];
  position?: HeaderProps["navigationPosition"];
  /** Underlined final link with a trailing arrow. Included in the default phone drawer. */
  action?: PageHeaderLink & { icon?: ReactNode };
  /** The drawer uses the same label and items unless overridden here. */
  mobile?: {
    label?: string;
    closeLabel?: string;
    groups?: readonly PageHeaderMenuGroup[];
  };
};

export type PageHeaderSearchForm = {
  /** Destination for the native GET form. */
  action: string;
  /** Name of the query parameter. Defaults to q. */
  name?: string;
  defaultValue?: string;
  maxLength?: number;
};

export type PageHeaderProps = Pick<
  HeaderProps,
  "actions" | "context" | "onSearch" | "searchLabels" | "settings"
> & {
  /** Search in a popover using a native GET form. Takes precedence over onSearch. */
  searchForm?: PageHeaderSearchForm;
  /** The host's session state. Defaults to signed out. */
  signedIn?: boolean;
  /** Link for guests. Omit it on the sign-in page. */
  signIn?: Omit<PageHeaderLink, "current">;
  /** Profile dropdown options or the host's own menu for signed-in members. */
  profileMenu?: ReactElement | Extract<ProfileMenuProps, { presentation?: "dropdown" }> | null;
  /** Language menu connected to the app's locale and navigation. */
  language?: ReactElement;
  /** Show the appearance controls. True uses LocaleProvider messages. */
  theme?: boolean | ThemeSettingsToggleOptions;
  /** The app's logo or name, usually a link to its home. */
  brand: ReactNode;
  navigation?: PageHeaderNavigation;
  /** Classes for the sticky frame, such as a page width. */
  className?: string;
  /** Classes for the bar inside the frame, such as a surface. */
  barClassName?: string;
};
