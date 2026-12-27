import type { PointerEvent } from "react";

import { cva } from "class-variance-authority";

// Figma 2662:2957 blurs a primary silhouette behind the surface. Filtering the
// alpha mask keeps the border and elevation intact, including on slotted cards.
const hoverGlow =
  "[--hover-glow:drop-shadow(0_0_var(--blur-lg)_color-mix(in_srgb,var(--primary)_calc(20%*min(1,var(--shadow-level,1))*var(--motion-decor,1)),transparent))] ease-(--easing-standard) motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:[filter:var(--hover-glow)] motion-safe:focus-within:[filter:var(--hover-glow)]";
const hoverTilt =
  "motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:[transform:perspective(900px)_rotateX(calc(3deg*var(--motion-scale,1)))_rotateY(calc(-3deg*var(--motion-scale,1)))] motion-safe:focus-within:[transform:perspective(900px)_rotateX(calc(3deg*var(--motion-scale,1)))_rotateY(calc(-3deg*var(--motion-scale,1)))]";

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
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_220px_at_var(--spot-x,50%)_var(--spot-y,50%),color-mix(in_srgb,var(--primary)_15%,transparent),transparent_75%)] opacity-0 motion-safe:transition-opacity motion-safe:duration-[calc(var(--transition-fast)*var(--motion-scale,1))] motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover/spotlight:opacity-(--motion-decor)"
      data-slot="hover-spotlight"
    />
  );
}
