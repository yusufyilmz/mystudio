import { borderEffectValues } from "../../effects/border/Border.figma.helpers.ts";

export const cardNestedEffects = {
  borderAccent: {
    aliases: [],
    layer: "Border accent",
    property: "borderAccent",
    values: {
      bottom: "bottom",
      left: "left",
      right: "right",
      top: "top",
    },
  },
  borderEffect: {
    aliases: ["Border effect"],
    layer: "Border effect",
    property: "Effect",
    values: borderEffectValues,
  },
  effect: {
    aliases: ["Background effect"],
    layer: "Background effect",
    layerAliases: ["Effect"],
    property: "effect",
    values: {
      aurora: "aurora",
      eclipse: "eclipse",
      fold: "fold",
      "folded-light": "folded-light",
      grain: "grain",
      grid: "grid",
      halo: "halo",
      "home-orbit": "home-orbit",
      "login-orbit": "login-orbit",
      mesh: "mesh",
      "milky-way": "milky-way",
      orbit: "orbit",
      "orbit-beam": "orbit-beam",
      orbs: "orbs",
      platform: "platform",
      "portfolio-halo": "portfolio-halo",
      spotlight: "spotlight",
      waves: "waves",
    },
  },
  gradient: {
    aliases: [],
    layer: "Gradient",
    property: "gradient",
    values: { "accent-glow": "accent-glow" },
  },
  hoverEffect: {
    aliases: ["Hover spotlight", "Effect"],
    layer: "Hover spotlight",
    property: "hoverEffect",
    values: {
      spotlight: "spotlight",
    },
  },
  lighting: {
    aliases: [],
    layer: "Lighting",
    property: "Lighting",
    values: {
      Accent: "accent",
      Ambient: "ambient",
      Directional: "directional",
      "Edge glow": "edge",
    },
  },
  pattern: {
    aliases: [],
    layer: "Pattern",
    property: "pattern",
    values: { dots: "dots", grid: "grid" },
  },
  surface: {
    aliases: ["Surface"],
    layer: "Surface",
    property: "Material",
    values: {
      Floating: "floating",
      Frosted: "frosted",
      Glass: "glass",
      Iridescent: "iridescent",
      Metallic: "metallic",
      Translucent: "translucent",
    },
  },
};

export const cardSurfaceDefaults: Record<string, string> = {
  glass: "glass",
  "liquid-glass": "glass",
};
