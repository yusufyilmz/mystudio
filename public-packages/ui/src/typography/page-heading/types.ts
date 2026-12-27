import type { ReactNode } from "react";

import type { HeadingTextEffect } from "../heading-styles";

export type PageHeadingContent<Copy extends ReactNode = string> = {
  title: Copy;
  level?: 1 | 2 | 3;
  eyebrow?: Copy;
  description?: Copy;
  /** Second line of the title, painted in the accent. */
  accent?: ReactNode;
};

export type PageHeadingProps = {
  /** A typed second line in place of the static accent. */
  phrases?: readonly string[];
  /** Accessible labels for pausing and resuming the second line. */
  phraseLabels?: { play: string; pause: string };
  heading?: PageHeadingContent<ReactNode>;
  /** Connect a surrounding region to the heading. */
  titleId?: string;
  breadcrumb?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** `gradient` pans the theme gradient, `glint` sweeps a highlight: accent line, else the title. */
  textEffect?: HeadingTextEffect;
};
