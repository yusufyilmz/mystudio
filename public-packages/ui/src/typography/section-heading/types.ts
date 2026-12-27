import type { ReactNode } from "react";

import type { HeadingTextEffect } from "../heading-styles";

export type SectionHeadingLevel = 1 | 2 | 3;

export type SectionHeadingSize = "sm" | "md" | "lg";

export type SectionHeadingProps = {
  id: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  level: SectionHeadingLevel;
  /** Title scale, independent of heading level. Defaults to md. */
  size?: SectionHeadingSize;
  /** Responsive uses the column width. Split places the description beside the title. */
  layout?: "standalone" | "responsive" | "split";
  /** Pin the heading from the md breakpoint. Set --section-sticky-top to override the page offset. */
  sticky?: boolean;
  accent?: ReactNode;
  /** `gradient` pans the theme gradient, `glint` sweeps a highlight: accent line, else the title. */
  textEffect?: HeadingTextEffect;
  actions?: ReactNode;
  /** Stacked puts actions below the title, inline moves them beside it when space allows,
   * and compact stretches each action across the column. */
  actionLayout?: "stacked" | "inline" | "compact";
  stat?: { value: string; label: string; description?: string; caption?: string };
  className?: string;
};
