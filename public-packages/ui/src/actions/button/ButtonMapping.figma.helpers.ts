import { borderEffectValues } from "../../effects/border/Border.figma.helpers.ts";

const decorationProps: Record<
  string,
  { effect?: string; variant?: string; borderEffect?: string }
> = {
  aurora: { effect: "aurora" },
  glass: { variant: "glass" },
  luminous: { borderEffect: "luminous" },
};

export const buttonNestedEffects = {
  borderEffect: {
    aliases: ["Border effect"],
    layer: "Border effect",
    property: "Effect",
    values: borderEffectValues,
  },
  effect: {
    aliases: ["Background effect"],
    layer: "Effect",
    layerAliases: ["Background effect"],
    property: "Effect",
    values: { Aurora: "aurora", Shimmer: "shimmer", Spotlight: "spotlight" },
  },
};

export const buttonDecoration = {
  aliases: [],
  layer: "Decoration",
  property: "Decoration",
  props: decorationProps,
  values: {
    Aurora: "aurora",
    Glass: "glass",
    Luminous: "luminous",
    None: "none",
    Primary: "primary",
  },
};
