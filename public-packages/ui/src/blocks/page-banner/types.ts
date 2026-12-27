import type { ReactNode } from "react";

import type { CardProps } from "../../cards/card";
import type { PageHeadingProps } from "../../typography/page-heading";

export type PageBannerProps = {
  /** Rendered after the heading and media, e.g. a save status. */
  children?: ReactNode;
  description?: string;
  eyebrow?: string;
  /** Pin a compact banner in its scroll container. Set --page-banner-top to clear a sticky header. */
  sticky?: boolean;
  title?: string;
  variant?: "workspace" | "highlight";
  /** Optional artwork beside the heading, stacked below it on narrow cards. */
  media?: ReactNode;
  /** With asChild, supply the root in children or use the default section. */
  cardProps?: CardProps;
  /** Heading content and actions here take precedence over the shorthand props. */
  headerProps?: PageHeadingProps;
  heading?: PageHeadingProps["heading"];
  actions?: PageHeadingProps["actions"];
  titleId?: string;
  headlingLevel?: 1 | 2 | 3;
};
