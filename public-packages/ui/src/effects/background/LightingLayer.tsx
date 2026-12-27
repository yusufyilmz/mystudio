import type { ComponentProps } from "react";

import type { BackgroundLighting } from "../../theme/variables/background";

/** A hidden light behind the content. Edge light is drawn by the host element instead. */
export function LightingLayer({
  lighting,
  ...props
}: ComponentProps<"span"> & { lighting: BackgroundLighting }) {
  if (lighting === "none" || lighting === "edge") return null;
  return (
    <span
      {...props}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
      data-lighting={lighting}
    />
  );
}
