import type {
  BackgroundFill,
  BackgroundGradient,
  BackgroundPattern,
} from "../../theme/variables/background";

/** Ink follows the text colour at low opacity, so patterns stay theme-aware. */
export const backgroundInk =
  "[--background-ink:color-mix(in_oklab,currentColor_var(--artwork-ink-opacity),transparent)]";

export const fillClass = {
  accent: "bg-accent",
  card: "bg-card",
  default: "bg-background",
  destructive: "bg-destructive",
  info: "bg-info",
  muted: "bg-muted",
  popover: "bg-popover",
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  transparent: "bg-transparent",
  warning: "bg-warning",
} as const satisfies Record<BackgroundFill, string>;

export const textClass = {
  accent: "text-accent-foreground",
  card: "text-card-foreground",
  default: "text-foreground",
  destructive: "text-destructive-foreground",
  info: "text-info-foreground",
  muted: "text-muted-foreground",
  popover: "text-popover-foreground",
  primary: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  success: "text-success-foreground",
  transparent: "text-foreground",
  warning: "text-warning-foreground",
} as const satisfies Record<BackgroundFill, string>;

export const gradientClass = {
  accent: "bg-linear-to-br from-accent to-accent/80",
  "accent-glow":
    "bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_16%,transparent),transparent_72%),linear-gradient(125deg,var(--card)_25%,color-mix(in_srgb,var(--card)_92%,var(--primary)))]",
  cosmic: "bg-linear-to-br from-purple-400 via-pink-500 to-red-500",
  earth: "bg-linear-to-br from-yellow-400 via-orange-500 to-red-500",
  fire: "bg-linear-to-br from-red-400 via-orange-500 to-yellow-500",
  forest: "bg-linear-to-br from-green-400 via-green-500 to-green-600",
  ice: "bg-linear-to-br from-cyan-400 via-blue-500 to-indigo-600",
  ocean: "bg-linear-to-br from-blue-400 via-blue-500 to-blue-600",
  platform: "bg-(image:--platform-background-gradient)",
  primary: "bg-linear-to-br from-primary to-primary/80",
  rainbow: "bg-linear-to-r from-red-500 via-yellow-500 to-green-500",
  secondary: "bg-linear-to-br from-secondary to-secondary/80",
  sky: "bg-linear-to-br from-sky-400 via-blue-500 to-indigo-600",
  sunset: "bg-linear-to-br from-orange-400 via-pink-500 to-purple-600",
} as const satisfies Record<BackgroundGradient, string>;

export const patternClass = {
  diagonal:
    "artwork-pattern bg-[conic-gradient(from_45deg,var(--foreground)_25%,transparent_25%_50%,var(--foreground)_50%_75%,transparent_75%)] artwork-tile",
  dots: "artwork-pattern bg-[radial-gradient(circle_at_1px_1px,var(--foreground)_1px,transparent_0)] artwork-tile",
  grid: "artwork-pattern bg-[linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)] artwork-tile",
  noise:
    "bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSBiYXNlRnJlcXVlbmN5PSIwLjkiIG51bU9jdGF2ZXM9IjQiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48L2ZpbHRlcj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI25vaXNlKSIgb3BhY2l0eT0iMC4xIi8+PC9zdmc+')]",
  stripes:
    "artwork-pattern bg-[repeating-linear-gradient(45deg,var(--foreground),var(--foreground)_calc(var(--artwork-pattern-size)/2),transparent_calc(var(--artwork-pattern-size)/2),transparent_var(--artwork-pattern-size))]",
  waves:
    "artwork-pattern bg-[radial-gradient(ellipse_50%_50%_at_center,var(--foreground)_0%,transparent_70%)]",
} as const satisfies Record<BackgroundPattern, string>;
