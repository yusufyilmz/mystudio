import type { ReactNode } from "react";

import { FloatingPanel } from "@mystudio/ui/floating-panel";

export type InlineAnchor = Pick<DOMRect, "height" | "left" | "top" | "width">;

export type InlinePopoverProps = {
  /** Where the clicked content sits in the window. */
  anchor: InlineAnchor;
  title: string;
  close: () => void;
  children: ReactNode;
};

/** A panel beside clicked canvas content, which stays outlined while it is open. */
export function InlinePopover({ anchor, title, close, children }: InlinePopoverProps) {
  return (
    <FloatingPanel
      collisionPadding={12}
      mode="popover"
      onOpenChange={(open) => !open && close()}
      open
      title={title}
      trigger={
        <button
          aria-label={title}
          className="pointer-events-none fixed rounded-sm outline-2 outline-primary"
          style={{
            height: anchor.height,
            left: anchor.left,
            top: anchor.top,
            width: anchor.width,
          }}
          tabIndex={-1}
          type="button"
        />
      }
    >
      {children}
    </FloatingPanel>
  );
}
