import type { ComponentProps, ReactNode } from "react";

import type { ToggleGroup as Primitive } from "radix-ui";

import type { ToggleProps } from "../toggle";

export type ToggleButtonsProps = ComponentProps<typeof Primitive.Root> &
  Pick<ToggleProps, "variant" | "size">;

export type ToggleGroupItemProps = ComponentProps<typeof Primitive.Item>;

export type ToggleGroupOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type RequiredSelection = {
  options: ToggleGroupOption[];
  /** The selected value when the control is uncontrolled. */
  defaultValue?: string;
  /** The selected value when the control is controlled. */
  value?: string;
  /** Called only when the selected option changes. The current selection cannot be cleared. */
  onValueChange?: (value: string) => void;
  /** Names the group for assistive technology, for example "Show drafts". */
  "aria-label": string;
  "data-slot"?: string;
  disabled?: boolean;
  className?: string;
};

export type RequiredToggleGroupProps = RequiredSelection & { type: "required" } & (
    | { presentation?: "segmented"; name?: string }
    | { presentation: "buttons"; name?: never }
  );

export type ToggleGroupProps = ToggleButtonsProps | RequiredToggleGroupProps;
