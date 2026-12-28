import { Section } from "../../section/section";
import { cn } from "../../styles/cn";
import { SectionHeading } from "../../typography/section-heading";
import { ShowcaseCarousel } from "./ShowcaseCarousel";
import type { ShowcaseBlockProps } from "./types";

/** Introduce example websites and let the visitor page through them. */
export function ShowcaseBlock({
  title,
  headingId,
  eyebrow,
  accent,
  bleed,
  description,
  items,
  labels,
  className,
  ...props
}: ShowcaseBlockProps) {
  return (
    <Section
      aria-labelledby={headingId}
      className={cn("py-20", className)}
      layout="landing"
      {...props}
    >
      <SectionHeading
        accent={accent}
        className="mb-lg"
        description={description}
        eyebrow={eyebrow}
        id={headingId}
        layout="split"
        level={2}
        size="lg"
        title={title}
      />
      <ShowcaseCarousel bleed={bleed} headingId={headingId} items={items} labels={labels} />
    </Section>
  );
}
