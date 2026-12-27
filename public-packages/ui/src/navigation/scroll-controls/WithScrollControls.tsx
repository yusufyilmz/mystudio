import type { ReactNode } from "react";

import type { ScrollControlsProps } from "../../effects/foreground/types";
import { ScrollProgress } from "../../feedback/progress/ScrollProgress";
import { ScrollButton } from "./ScrollButton";
import { ScrollToTop } from "./ScrollToTop";

export type { ScrollControlsProps } from "../../effects/foreground/types";

/** The scroll controls sit beside the surface, which clips its own content and may be transformed. */
export function WithScrollControls({
  children,
  scrollButton,
  scrollProgress,
  scrollToTop,
}: ScrollControlsProps & { children: ReactNode }) {
  return (
    <>
      {scrollProgress && scrollProgress !== "bottom" ? <ScrollProgress /> : null}
      {children}
      {scrollProgress === "bottom" ? <ScrollProgress position="bottom" /> : null}
      {scrollButton?.length ? (
        <ScrollButton backToTop={scrollToTop} sectionIds={scrollButton} />
      ) : scrollToTop ? (
        <ScrollToTop />
      ) : null}
    </>
  );
}
