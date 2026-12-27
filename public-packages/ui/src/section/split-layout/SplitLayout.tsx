import { useId } from "react";

import { Separator } from "../../layout/separator";
import { cn } from "../../styles/cn";
import { SectionHeading, type SectionHeadingProps } from "../../typography/section-heading";
import { Section, type SectionLayout } from "../section";
import { headingDividerClass } from "../section/landing-styles";
import { SectionItemCard } from "../section-item-card";
import type { SectionCollectionOptions } from "../types";

export type SectionSplitLayoutVariant = "aside-left" | "aside-right" | "stacked";

export interface SectionSplitLayoutProps extends SectionCollectionOptions {
  className?: string;
  heading?: Pick<SectionHeadingProps, "description" | "eyebrow" | "size"> &
    Partial<Pick<SectionHeadingProps, "level">>;
  /** Render each item's content directly when it already provides its own card. */
  itemLayout?: "card" | "custom";
  /** The heading takes 35% of the column space and stacks first on narrow screens. */
  layout?: SectionSplitLayoutVariant;
  listClassName?: string;
  /** Width and spacing of the outer Section. */
  sectionLayout?: SectionLayout;
  /** Keep the heading visible while the adjacent cards scroll. Stacked headings stay in flow. */
  stickyHeader?: boolean;
}

const layoutClasses = {
  "aside-left":
    "grid grid-cols-1 items-start gap-lg md:gap-2xl md:grid-cols-[minmax(0,35fr)_minmax(0,65fr)]",
  "aside-right":
    "grid grid-cols-1 items-start gap-lg md:gap-2xl md:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]",
  stacked: "flex flex-col gap-lg",
} satisfies Record<SectionSplitLayoutVariant, string>;

/** Show a section heading beside a list of cards or above them. */
export function SectionSplitLayout({
  className,
  heading,
  itemLayout = "card",
  items,
  label,
  layout = "aside-left",
  listClassName,
  sectionId,
  sectionLayout = "custom",
  stickyHeader = false,
}: SectionSplitLayoutProps) {
  const id = useId();
  if (!items.length) return null;

  const headingId = sectionId ? `${sectionId}-heading` : id;
  return (
    <Section
      aria-labelledby={headingId}
      className={cn("min-w-0", layoutClasses[layout], className)}
      data-split-layout={layout}
      header={
        <SectionHeading
          {...heading}
          className={cn(
            layout !== "stacked" && headingDividerClass,
            layout === "aside-left" &&
              "md:after:block after:[inset-inline-end:calc(-1*var(--spacing-sm))]",
            layout === "aside-right" &&
              "md:order-last md:after:block after:[inset-inline-start:calc(-1*var(--spacing-sm))]",
          )}
          id={headingId}
          level={heading?.level ?? 2}
          sticky={stickyHeader && layout !== "stacked"}
          title={label}
        />
      }
      id={sectionId}
      layout={sectionLayout}
    >
      <Separator className={layout === "stacked" ? undefined : "md:hidden"} />
      <ul
        className={cn("m-0 grid min-w-0 list-none gap-lg p-0", listClassName)}
        data-slot="content"
      >
        {items.map((item) => (
          <li className="min-w-0 wrap-anywhere" key={item.id}>
            {itemLayout === "custom" ? item.content : <SectionItemCard item={item} />}
          </li>
        ))}
      </ul>
    </Section>
  );
}
