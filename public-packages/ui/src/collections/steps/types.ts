import type { ComponentProps, ReactNode } from "react";

import type { ScrollVariant } from "../../effects/scroll/ScrollMotion";

export type StepItem = {
  id: string;
  title: string;
  description?: string;
  /** Replaces title and description in read-only lists. Navigation buttons always use plain text. */
  content?: ReactNode;
  /** Replaces the step number. The title provides the accessible name. */
  icon?: ReactNode;
  /** ID of the panel this step activates. */
  controls?: string;
  disabled?: boolean;
};

export type StepsProps = Omit<ComponentProps<"ol">, "children"> & {
  items: readonly StepItem[];
  /** Layout of the step sequence. Defaults to vertical. */
  direction?: "horizontal" | "vertical";
  /** Zero-based index of the current step. */
  current?: number;
  /** Read-only content staggers by default. Navigation buttons always stay still. */
  scrollVariant?: ScrollVariant;
  /** When omitted, the steps are a read-only list. */
  onStepChange?: (index: number) => void;
};
