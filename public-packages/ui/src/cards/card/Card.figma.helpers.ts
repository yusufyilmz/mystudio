import figma from "figma";

import { renderLayers, slotLayers } from "../../utils/slot.figma.helpers";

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
    const layer = <Value>(name: string, property: string, values: Record<string, Value>) => {
      const found = instance.findInstance(name);
      return found?.type === "INSTANCE" ? found.getEnum(property, values) : undefined;
    };
    const surface = layer("Surface", "Material", {
      Floating: "floating",
      Frosted: "frosted",
      Glass: "glass",
      Iridescent: "iridescent",
      Metallic: "metallic",
      Translucent: "translucent",
    });
    const effect = layer("Background effect", "effect", {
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
    });
    const lighting = layer("Lighting", "Lighting", {
      Accent: "accent",
      Ambient: "ambient",
      Directional: "directional",
      "Edge glow": "edge",
    });
    const borderEffect = layer("Border effect", "Effect", {
      "Beam end": "beam",
      "Beam start": "beam",
      Gradient: "gradient",
      Luminous: "luminous",
      "Shine end": "shine",
      "Shine midpoint": "shine",
      "Shine start": "shine",
    });
    const gradient = layer("Gradient", "gradient", { "accent-glow": "accent-glow" });
    const pattern = layer("Pattern", "pattern", { dots: "dots", grid: "grid" });
    const borderAccent = layer("Border accent", "borderAccent", {
      bottom: "bottom",
      left: "left",
      right: "right",
      top: "top",
    });
    const hoverEffect = layer("Hover spotlight", "hoverEffect", {
      spotlight: "spotlight",
    });
    const effects = figma.code`${renderProp("loading", instance.getBoolean("loading") || undefined)}${renderProp("surface", surface)}${renderProp("effect", effect)}${renderProp("lighting", lighting)}${renderProp("borderEffect", borderEffect)}${renderProp("gradient", gradient)}${renderProp("pattern", pattern)}${renderProp("borderAccent", borderAccent)}${renderProp("hoverEffect", hoverEffect)}`;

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
