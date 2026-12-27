import { Background } from "../background/Background";
import type { BackgroundOptions } from "../background/types";

/** A decorative `Background` fixed behind the whole page. */
export function PageBackground(background: BackgroundOptions) {
  return (
    <Background
      {...background}
      aria-hidden="true"
      className="pointer-events-none fixed! inset-0 -z-10"
      data-page-background=""
      radius="none"
    />
  );
}
