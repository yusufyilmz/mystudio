import { useCallback, useState } from "react";

import type { ScrollProcessProps } from "./types";

/** A controlled step follows its index. An uncontrolled step follows its ID. */
export function useProcessSelection({
  steps,
  step,
  defaultStep = 0,
  onStepChange,
}: Pick<ScrollProcessProps, "steps" | "step" | "defaultStep" | "onStepChange">) {
  const order = JSON.stringify(steps.map((item) => item.id));
  const clamp = (index: number) => Math.max(0, Math.min(index, steps.length - 1));
  const [selected, setSelected] = useState(() => {
    const index = clamp(defaultStep);
    return { id: steps[index]?.id, index };
  });
  const retained = steps.findIndex((item) => item.id === selected.id);
  const active =
    step === undefined ? (retained < 0 ? clamp(selected.index) : retained) : clamp(step);
  const id = steps[active]?.id;
  // Adopt the replacement when a step disappears, even if its old ID later returns.
  if (step === undefined && (selected.index !== active || selected.id !== id)) {
    setSelected({ id, index: active });
  }

  const select = useCallback(
    (index: number) => {
      const item = steps[index];
      if (!item || index === active) return;
      if (step === undefined) setSelected({ id: item.id, index });
      onStepChange?.(index);
    },
    [active, step, steps, onStepChange],
  );

  return { active, order, select };
}
