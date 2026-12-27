import { PaperBurst } from "../celebration/PaperBurst";
import { MouseCircle } from "../pointer/MouseCircle";
import type { LocalForegroundOptions } from "./types";

/** Clip each effect independently so the host can still allow overflowing content. */
export function LocalForeground({ celebration, pointerCircle }: LocalForegroundOptions) {
  return (
    <>
      {pointerCircle && <MouseCircle scope="parent" />}
      {celebration && (
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]">
          <PaperBurst {...celebration} />
        </div>
      )}
    </>
  );
}
