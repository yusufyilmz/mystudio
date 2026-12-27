import type {
  BackgroundAnimation,
  BackgroundMotion,
  backgroundMotions,
} from "../../theme/variables/background";

export const animationClass = {
  bounce: "background-bounce",
  float: "motion-float",
  glow: "background-glow",
  ping: "background-ping",
  pulse: "motion-pulse",
  spin: "motion-spin",
  wiggle: "background-wiggle",
} as const satisfies Record<BackgroundAnimation, string>;

/** Decorative artwork for the Animation layer. The motion class decides whether it moves. */
export const animationArtwork = "background-artwork";

const motionClasses = {
  entrance: "motion-reveal [--motion-reveal-duration:var(--transition-medium)]",
  "fade-in": "motion-reveal [--motion-reveal-duration:var(--transition-smooth)]",
  float: "motion-card-float",
  none: "",
  pulse: "motion-card-pulse",
} satisfies Record<(typeof backgroundMotions)[number], string>;

export function resolveMotion(motion: BackgroundMotion = "none") {
  const { type, delay } = typeof motion === "string" ? { type: motion } : motion;
  return {
    className: motionClasses[type],
    style:
      delay && type !== "none"
        ? { animationDelay: `calc(${delay}ms * var(--motion-scale, 1))` }
        : undefined,
    type,
  };
}
