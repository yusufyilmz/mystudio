import type { ScrollControlsProps } from "../../navigation/scroll-controls/WithScrollControls";
import type { PaperBurstProps } from "../celebration/PaperBurst";

/** Floating controls and effects for a page frame or a local Background. */
export type ForegroundOptions = ScrollControlsProps & {
  /** Show a circle that follows the mouse. */
  pointerCircle?: boolean;
  /** Confetti from the center of the page or background each time `burst` changes. */
  celebration?: PaperBurstProps;
};

/** Effects that stay inside the component and do not control scrolling. */
export type LocalForegroundOptions = Pick<ForegroundOptions, "pointerCircle" | "celebration">;
