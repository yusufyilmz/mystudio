const landingGrid =
  "split-landing grid grid-cols-[minmax(0,35fr)_minmax(0,65fr)] items-start gap-[70px] max-[1001px]:gap-[40px] max-[761px]:grid-cols-[1fr] max-[761px]:gap-[28px]";

export const landingClass = `${landingGrid} my-[110px] border-t border-border pt-[65px] pb-0 max-[761px]:my-[65px] max-[761px]:pt-[45px]`;

// The portfolio grid already provides the space between sections.
export const portfolioSplitClass = `${landingGrid} py-0 @5xl:py-0`;

// Anchor the vertical rule to the entire heading, including its eyebrow and description.
export const headingDividerClass =
  "relative after:absolute after:inset-y-0 after:hidden after:w-px after:bg-border";
