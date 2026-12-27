import type { ReactNode } from "react";

import { ScrollProgress } from "../../feedback/progress/ScrollProgress";
import { ScrollButton } from "./ScrollButton";
import { ScrollToTop } from "./ScrollToTop";

export type ScrollControlsProps = {
  /** A reading progress bar above the content. */
  scrollProgress?: boolean;
  /** A back-to-top button. With `scrollButton` it is the same button, on the last section. */
  scrollToTop?: boolean;
  /** Section ids for a floating next-section button. */
  scrollButton?: readonly string[];
};

/** The scroll controls sit beside the surface, which clips its own content and may be transformed. */
export function WithScrollControls({
  children,
  scrollButton,
  scrollProgress,
  scrollToTop,
}: ScrollControlsProps & { children: ReactNode }) {
  return (
    <>
      {scrollProgress ? <ScrollProgress /> : null}
      {children}
      {scrollButton?.length ? (
        <ScrollButton backToTop={scrollToTop} sectionIds={scrollButton} />
      ) : scrollToTop ? (
        <ScrollToTop />
      ) : null}
    </>
  );
}
