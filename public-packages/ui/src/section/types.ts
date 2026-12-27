import type { PropsWithChildren, ReactNode } from "react";

import type { ItemCollectionEntry } from "../collections/item-collections";
import type { SectionHeadingProps } from "../typography/section-heading";

export type SectionItem = Pick<ItemCollectionEntry, "id" | "title" | "content">;

export type SectionSurfaceProps = PropsWithChildren<{
  sectionId?: string;
  title?: string;
  subtitle?: string;
  className?: string;
  eyebrow?: string;
}>;

export type SectionFrameContext = "standalone" | "composed";
export type SectionFrameSurface = "plain" | "muted" | "card";
export type SectionFrameWidth = "contained" | "reading" | "bleed" | "landing";
/** Decorative background. `glow` paints the theme aurora (live home hero) behind the content. */
export type SectionFrameBackgroundEffect = "none" | "glow";

export type SectionFrameProps = PropsWithChildren<{
  id?: string;
  heading?: ReactNode;
  context?: SectionFrameContext;
  surface?: SectionFrameSurface;
  width?: SectionFrameWidth;
  /** Opt-in only; defaults to `none` so existing sections keep their appearance. */
  backgroundEffect?: SectionFrameBackgroundEffect;
  className?: string;
  /** Associates the section when its heading is rendered inside the children. */
  labelledBy?: string;
  /** Preserves the existing section identity used by preview and browser tests. */
  sectionType?: string;
  layout?: string;
}>;

/** The frame supplies a unique heading ID and defaults to an h2. */
export type SectionWithHeadingProps = SectionFrameProps & {
  /** Show a decorative divider between the heading and content. Defaults to true. */
  separator?: boolean;
} & (
    | {
        heading?: never;
        headingProps: Omit<SectionHeadingProps, "id" | "level"> &
          Partial<Pick<SectionHeadingProps, "id" | "level">>;
      }
    | { heading: ReactNode; headingProps?: never }
  );

export type SectionCollectionOptions = {
  items: SectionItem[];
  label: string;
  sectionId?: SectionSurfaceProps["sectionId"];
};

export type SectionGridOptions = SectionCollectionOptions & {
  variant?: "cards" | "gallery";
};

export type SectionAccordionOptions = SectionCollectionOptions & {
  defaultOpenItemId?: string;
};
export type SectionTabsOptions = SectionCollectionOptions;

export type SectionCarouselOptions = SectionCollectionOptions & {
  previousLabel?: string;
  nextLabel?: string;
};

export type SectionItemCardOptions = {
  item: SectionItem;
  accordion?: boolean;
  defaultOpen?: boolean;
};
