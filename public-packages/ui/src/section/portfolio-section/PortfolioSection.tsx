import { cn } from "../../styles/cn";
import { SectionWithHeading } from "../section-with-heading";
import type { SectionSurfaceProps } from "../types";

/** @deprecated Use SectionWithHeading with id and headingProps. */
export function PortfolioSection({
  children,
  sectionId,
  title,
  subtitle,
  className,
  eyebrow,
}: SectionSurfaceProps) {
  return (
    <SectionWithHeading
      className={cn("portfolio-section", className)}
      headingProps={{
        className: "section-heading",
        description: subtitle,
        eyebrow: eyebrow ?? sectionId?.replaceAll("-", " "),
        title: title ?? "",
      }}
      id={sectionId}
      width="bleed"
    >
      {children}
    </SectionWithHeading>
  );
}
