import figma from "figma";

import { renderLayers, slotLayers } from "../../utils/slot.figma.helpers";
import { cardNestedEffects, cardSurfaceDefaults } from "./CardMapping.figma.helpers";

export const cardTemplate = {
  id: "mystudio-v2-card",
  render(instance: figma.InstanceHandle) {
    const { renderProp } = figma.helpers.react;
    const type = instance.getEnum("Type", {
      default: "default",
      elevated: "elevated",
      ghost: "ghost",
      glass: "glass",
      gradient: "gradient",
      "liquid-glass": "liquid-glass",
      outline: "outline",
      subtle: "subtle",
    });
    const layout = instance.getEnum("layout", {
      custom: "custom",
      plain: "plain",
      stack: "stack",
    });
    const showDescription = instance.getBoolean("Show description");
    const showBody = instance.getBoolean("Show body");

    /** Each effect layer is an exposed nested instance; "None" leaves the prop off. */
    const layer = <Value>({
      layer: name,
      property,
      values,
    }: {
      layer: string;
      property: string;
      values: Record<string, Value>;
    }) => {
      const found = instance.findInstance(name);
      return found?.type === "INSTANCE" ? found.getEnum(property, values) : undefined;
    };
    const surface = layer(cardNestedEffects.surface);
    const effect = layer(cardNestedEffects.effect);
    const lighting = layer(cardNestedEffects.lighting);
    const borderEffect = layer(cardNestedEffects.borderEffect);
    const gradient = layer(cardNestedEffects.gradient);
    const pattern = layer(cardNestedEffects.pattern);
    const borderAccent = layer(cardNestedEffects.borderAccent);
    const hoverEffect = layer(cardNestedEffects.hoverEffect);
    const builtInGlass = type && cardSurfaceDefaults[type] === surface;
    const effects = figma.code`${renderProp("loading", instance.getBoolean("loading") || undefined)}${renderProp("surface", builtInGlass ? undefined : surface)}${renderProp("effect", effect)}${renderProp("lighting", lighting)}${renderProp("borderEffect", borderEffect)}${renderProp("gradient", gradient)}${renderProp("pattern", pattern)}${renderProp("borderAccent", borderAccent)}${renderProp("hoverEffect", hoverEffect)}`;

    return {
      example:
        layout === "custom"
          ? figma.code`<Card${renderProp("type", type)} layout="custom"${effects}>${renderLayers(slotLayers(instance, "Content"))}</Card>`
          : figma.code`<Card${renderProp("type", type)}${renderProp("layout", layout)}${renderProp("showDescription", showDescription)}${renderProp("showBody", showBody)}${effects} title={${JSON.stringify(instance.getString("Title"))}} description={${JSON.stringify(instance.getString("Description"))}}>{${JSON.stringify(instance.getString("Body"))}}</Card>`,
      imports: ['import { Card } from "@mystudio/ui/card";'],
      metadata: { nestable: true },
    };
  },
  symbolIds: ["117:474", "117:414"],
};
