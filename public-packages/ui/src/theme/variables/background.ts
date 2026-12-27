import type { BorderEffect, Effect } from "./effect-presets";

export const backgroundFills = [
  "default",
  "primary",
  "secondary",
  "accent",
  "card",
  "muted",
  "destructive",
  "success",
  "warning",
  "info",
  "popover",
  "transparent",
] as const;

export const backgroundSurfaces = [
  "none",
  "glass",
  "frosted",
  "translucent",
  "metallic",
  "iridescent",
  "floating",
] as const;

export const backgroundLightings = ["none", "ambient", "directional", "accent", "edge"] as const;

export const backgroundGradients = [
  "cosmic",
  "primary",
  "secondary",
  "accent",
  "accent-glow",
  "rainbow",
  "sunset",
  "ocean",
  "forest",
  "fire",
  "ice",
  "earth",
  "sky",
  "platform",
] as const;

export const backgroundCustomGradientTypes = [
  "radial",
  "linear",
  "layered-radial",
  "spotlight-preview",
] as const;

export const backgroundPatterns = [
  "noise",
  "dots",
  "grid",
  "diagonal",
  "stripes",
  "waves",
] as const;

export const backgroundImages = [
  "blobs",
  "topo",
  "constellation",
  "triangles",
  "circuit",
  "rings",
] as const;

/** Semantic colour roles only; no literal colours reach the DOM. */
export const backgroundColorTokens = [
  "primary",
  "secondary",
  "accent",
  "muted",
  "info",
  "success",
  "warning",
  "destructive",
  "foreground",
  "background",
] as const;

export type BackgroundFill = (typeof backgroundFills)[number];
export type BackgroundSurface = (typeof backgroundSurfaces)[number];
export type BackgroundLighting = (typeof backgroundLightings)[number];
export type BackgroundGradient = (typeof backgroundGradients)[number];
export type BackgroundCustomGradientType = (typeof backgroundCustomGradientTypes)[number];
export type BackgroundPattern = (typeof backgroundPatterns)[number];
export type BackgroundImage = (typeof backgroundImages)[number];
export type BackgroundColorToken = (typeof backgroundColorTokens)[number];

/** A structured gradient. Colours are semantic roles, so the theme decides the hue. */
export type BackgroundCustomGradient = {
  type: BackgroundCustomGradientType;
  /** Set false to hide this layer without losing its parameters. */
  display?: boolean;
  /** Optional painted area as percentages of the layer, without tiling. */
  width?: number;
  height?: number;
  /** Layer opacity from 0 to 1, independent of the other layers and text. */
  opacity?: number;
  /** Linear only, in degrees. Defaults to 135. */
  angle?: number;
  /** Start colour role. Defaults to `primary`. */
  from?: BackgroundColorToken;
  /** Optional second colour. Omit for the single-colour Figma wash. */
  to?: BackgroundColorToken;
  /** Radial centre, 0 to 100 percent. */
  x?: number;
  y?: number;
};

export const backgroundEffects = [
  "aurora",
  "mesh",
  "orbs",
  "grid",
  "spotlight",
  "waves",
  "grain",
  "milky-way",
  "platform",
  "login-orbit",
  "eclipse",
  "folded-light",
  "portfolio-halo",
  "home-orbit",
  "orbit",
  "orbit-beam",
  "fold",
  "halo",
] as const;

export type BackgroundEffect = (typeof backgroundEffects)[number] | "none";

export const backgroundAnimations = [
  "float",
  "pulse",
  "glow",
  "spin",
  "bounce",
  "ping",
  "wiggle",
] as const;

export type BackgroundAnimation = (typeof backgroundAnimations)[number];

export const backgroundOverlays = [
  "gradient",
  "subtle",
  "medium",
  "strong",
  "primary",
  "accent",
] as const;

export const backgroundBlurs = ["sm", "md", "lg", "xl", "2xl", "3xl"] as const;

export const backgroundDots = ["fine", "wide"] as const;
export const backgroundGrids = ["regular", "wide"] as const;
export const backgroundLines = ["regular", "wide"] as const;
export const backgroundMasks = ["fixed-spotlight", "cursor-spotlight"] as const;

export type BackgroundOverlay = (typeof backgroundOverlays)[number];
export type BackgroundBlur = (typeof backgroundBlurs)[number];
export type BackgroundDots = (typeof backgroundDots)[number];
export type BackgroundGrid = (typeof backgroundGrids)[number];
export type BackgroundLines = (typeof backgroundLines)[number];
export type BackgroundMask = (typeof backgroundMasks)[number];

/** Optional tuning shared by the dots, grid and lines layers. */
export type LayerTuning = {
  /** Layer opacity from 0 to 1. */
  opacity?: number;
  /** Colour role for the marks. Defaults to a soft tint of the text colour. */
  color?: BackgroundColorToken;
};

/** Sizes are CSS pixels. */
export type BackgroundDotsOptions = LayerTuning & { size?: number; radius?: number };
export type BackgroundGridOptions = LayerTuning & {
  width?: number;
  height?: number;
  thickness?: number;
};
export type BackgroundLinesOptions = LayerTuning & {
  angle?: number;
  size?: number;
  thickness?: number;
};
/** Position and radius are percentages. `cursor` makes the window follow the mouse. */
export type BackgroundMaskOptions = {
  cursor?: boolean;
  x?: number;
  y?: number;
  radius?: number;
};

// The masters add a centered 1px stroke to 3px dots and 1px filled paths.
export const dotsPresets = {
  fine: { color: "foreground", opacity: 0.2, radius: 2, size: 18 },
  wide: { color: "foreground", opacity: 0.13, radius: 2, size: 24 },
} as const satisfies Record<BackgroundDots, BackgroundDotsOptions>;
export const gridPresets = {
  regular: { color: "foreground", height: 24, opacity: 0.14, thickness: 2, width: 36 },
  wide: { color: "foreground", height: 72, opacity: 0.07, thickness: 2, width: 72 },
} as const satisfies Record<BackgroundGrid, BackgroundGridOptions>;
export const linesPresets = {
  regular: { angle: 35, color: "foreground", opacity: 0.14, size: 14, thickness: 2 },
  wide: { angle: 35, color: "foreground", opacity: 0.049, size: 18, thickness: 2 },
} as const satisfies Record<BackgroundLines, BackgroundLinesOptions>;

export const hoverEffects = ["none", "glow", "tilt", "glow-and-tilt", "spotlight"] as const;

export const borderAccentPositions = ["top", "right", "bottom", "left"] as const;
type BorderAccentPosition = (typeof borderAccentPositions)[number];
export type BorderAccent =
  | "none"
  | BorderAccentPosition
  | {
      position: BorderAccentPosition;
      /** Thickness in pixels. Defaults to 4. */
      size?: number;
      /** CSS gradient or colour. Defaults to a primary-to-accent gradient along the edge. */
      gradient?: string;
    };

export const backgroundMotions = ["none", "entrance", "fade-in", "float", "pulse"] as const;
type MotionType = (typeof backgroundMotions)[number];
export type BackgroundMotion =
  | MotionType
  | {
      type: MotionType;
      /** Delay in milliseconds, scaled by the active motion preference. */
      delay?: number;
    };

export type BackgroundOptions = {
  /** Move the whole component, including its content. */
  motion?: BackgroundMotion;
  /** A stripe on one edge, independent of the full border effect. */
  borderAccent?: BorderAccent;
  /** Highlight the surface on hover. Spotlight follows the pointer. */
  hoverEffect?: (typeof hoverEffects)[number];
  /** Sits in front of the other decorative layers. */
  overlay?: BackgroundOverlay;
  /** Blurs what is behind the Background. */
  blur?: BackgroundBlur;
  /** A preset, or options for the dot size, radius, colour role and opacity. */
  dots?: BackgroundDots | BackgroundDotsOptions;
  /** A preset, or options for the cell size, line thickness, colour role and opacity. */
  grid?: BackgroundGrid | BackgroundGridOptions;
  /** A preset, or options for the angle, spacing, thickness, colour role and opacity. */
  lines?: BackgroundLines | BackgroundLinesOptions;
  /** Reveals a grid artwork inside a window that follows the pointer or stays centred. */
  mask?: BackgroundMask | BackgroundMaskOptions;
  /** Base colour and matching foreground colour. */
  fill?: BackgroundFill;
  gradient?: BackgroundGradient | BackgroundCustomGradient;
  image?: BackgroundImage;
  /** A finish such as glass, frosted or metallic. */
  surface?: BackgroundSurface;
  /** Animate decorative artwork independently of the component. */
  animation?: BackgroundAnimation;
  /** Preset artwork, surface, lighting and border. Explicit options override the preset. */
  composition?: Effect;
  /** Override the preset border. Use "none" to disable it. */
  borderEffect?: BorderEffect;
  /** Decorative artwork such as aurora, mesh or orbs. Use "none" to disable it. */
  effect?: BackgroundEffect;
  /** Ambient, directional or accent highlights, or a glow along the edge. */
  lighting?: BackgroundLighting;
  /** Fixed texture. Use dots, grid or lines to tune spacing, size and opacity. */
  pattern?: BackgroundPattern;
};
