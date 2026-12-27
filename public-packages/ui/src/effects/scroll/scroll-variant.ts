export type ScrollMotionVariant = "reveal" | "sweep" | "staggered" | "parallax";
export type ScrollVariant = ScrollMotionVariant | readonly ScrollMotionVariant[] | false;

/** Sweep replaces the rise, while stagger and parallax work with either entrance. */
export function resolveScrollVariant(variant?: ScrollVariant) {
  const values = !variant ? [] : typeof variant === "string" ? [variant] : variant;
  const staggered = values.includes("staggered");
  const reveal = values.includes("sweep")
    ? "sweep"
    : staggered || values.includes("reveal")
      ? "rise"
      : undefined;
  return { parallax: values.includes("parallax"), reveal, staggered };
}
