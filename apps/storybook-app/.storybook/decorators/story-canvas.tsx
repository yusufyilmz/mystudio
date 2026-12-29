import "./story-canvas.css";

import type { ReactNode } from "react";

export function StoryCanvas({
  children,
  section,
  fullBleed,
  stackItems,
}: {
  children: ReactNode;
  section: boolean;
  fullBleed: boolean;
  stackItems?: boolean;
}) {
  const sectionLayout = fullBleed ? "full-bleed" : "padded";
  return (
    <div
      className="story-canvas"
      data-section-story-canvas={section ? sectionLayout : undefined}
      data-stack-section-items={stackItems ? "" : undefined}
      data-story-canvas={section ? undefined : ""}
    >
      {fullBleed ? children : <div className="story-canvas-surface">{children}</div>}
    </div>
  );
}
