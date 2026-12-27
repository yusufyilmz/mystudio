import type { SectionHeadingSize } from "./types";

export const sectionHeadingSizes = {
  lg: "text-display-sm",
  md: "text-section",
  sm: "text-[length:clamp(18px,2vw,24px)]",
} satisfies Record<SectionHeadingSize, string>;

// Scale embedded headings to their own column instead of the viewport.
export const responsiveSectionHeadingSizes = {
  lg: "text-[2rem] @min-[33rem]:text-[2.56rem] @min-[48rem]:text-[3.25rem]",
  md: "text-[1.6875rem] @min-[33rem]:text-[1.92rem] @min-[48rem]:text-[2.625rem]",
  sm: "text-lg @min-[33rem]:text-xl @min-[48rem]:text-2xl",
} satisfies Record<SectionHeadingSize, string>;
