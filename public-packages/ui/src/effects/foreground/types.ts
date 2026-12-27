import type { ScrollProgressProps } from "../../feedback/progress/ScrollProgress";
import type { PaperBurstProps } from "../celebration/PaperBurst";

export type ScrollControlsProps = {
  /** Use "top" or "bottom" for the reading progress bar. true defaults to "top". */
  scrollProgress?: boolean | ScrollProgressProps["position"];
  /** A back-to-top button. With `scrollButton` it is the same button, on the last section. */
  scrollToTop?: boolean;
  /** Section ids for a floating next-section button. */
  scrollButton?: readonly string[];
};

/** Floating controls and effects for a page frame or a local Background. */
export type ForegroundOptions = ScrollControlsProps & {
  /** Show a circle that follows the mouse. */
  pointerCircle?: boolean;
  /** Confetti from the center of the page or background each time `burst` changes. */
  celebration?: PaperBurstProps;
};

/** Effects that stay inside the component and do not control scrolling. */
export type LocalForegroundOptions = Pick<ForegroundOptions, "pointerCircle" | "celebration">;
