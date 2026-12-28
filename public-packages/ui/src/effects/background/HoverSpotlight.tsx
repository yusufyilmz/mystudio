import type { PointerEvent } from "react";

import { cva } from "class-variance-authority";

// Figma 2662:2957 blurs a primary silhouette behind the surface. Filtering the
// alpha mask keeps the border and elevation intact, including on slotted cards.
const hoverGlow =
  "ease-(--easing-standard) motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:[filter:var(--hover-glow)] motion-safe:focus-within:[filter:var(--hover-glow)]";
const hoverTilt =
  "motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:[transform:var(--surface-transform)] motion-safe:focus-within:[transform:var(--surface-transform)]";

/** Figma `Hover effect`. Pointer hover and keyboard focus share the treatment. */
export const hoverEffectVariants = cva("", {
  defaultVariants: { hoverEffect: "none" },
  variants: {
    hoverEffect: {
      glow: hoverGlow,
      "glow-and-tilt": `${hoverGlow} ${hoverTilt}`,
      none: "",
      spotlight: "group/spotlight",
      tilt: hoverTilt,
    },
  },
});

/** The spotlight reads its centre from these variables, so moving it never re-renders. */
export function moveSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
}

export function HoverSpotlight() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 opacity-0 motion-safe:transition-opacity motion-safe:duration-[calc(var(--transition-fast)*var(--effect-duration-multiplier))] motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover/spotlight:opacity-(--spotlight-visible)"
      data-slot="hover-spotlight"
    />
  );
}
