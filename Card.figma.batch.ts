import figma from "figma";

import { cardNestedEffects } from "./CardMapping.figma.helpers";

const { component, id, module: moduleName, name } = figma.batch;
const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;

function effect({ property, values }: { property: string; values: Record<string, string> }) {
  // Decorative layers omit "none". Motion and hover use it to turn off inherited effects.
  const none = property === "motion" || property === "hoverEffect" ? "none" : undefined;
  return figma.code`<Card${renderProp(property, instance.getEnum(property, { ...values, none }))} />`;
}

function cardExample() {
  switch (name) {
    case "Card.accent":
      return effect(cardNestedEffects.borderAccent);
    case "Card.backdrop":
      return effect(cardNestedEffects.gradient);
    case "Card.pattern":
      return effect(cardNestedEffects.pattern);
    case "Card.spotlight":
      return effect(cardNestedEffects.hoverEffect);
    case "Card.hover-effect":
      return effect({
        property: "hoverEffect",
        values: { glow: "glow", "glow-and-tilt": "glow-and-tilt", tilt: "tilt" },
      });
    case "Card.motion":
      return effect({
        property: "motion",
        values: { entrance: "entrance", "fade-in": "fade-in", float: "float", pulse: "pulse" },
      });
    case "Card.appearance": {
      const appearance = instance.getEnum("appearance", {
        default: "default",
        header: "header",
        muted: "muted",
        none: "none",
        subtle: "subtle",
      });
      return figma.code`<Card${renderProp("appearance", appearance)} title={${JSON.stringify(instance.getString("Title"))}}>{${JSON.stringify(instance.getString("Body"))}}</Card>`;
    }
    case "Card.composition": {
      const composition = instance.getEnum("composition", {
        "ambient-spotlight": "ambient-spotlight",
        editorial: "editorial",
        "iridescent-accent": "iridescent-accent",
        "premium-beam": "premium-beam",
        "studio-glass": "studio-glass",
      });
      const card = instance.findInstance("Card");
      const title = card?.type === "INSTANCE" ? card.getString("Title") : undefined;
      const description = card?.type === "INSTANCE" ? card.getString("Description") : undefined;
      return figma.code`<Card${renderProp("composition", composition)}${renderProp("title", title)}${renderProp("description", description)} />`;
    }
    default:
      throw new Error(`Unknown Card mapping: ${name}`);
  }
}

function contentExample() {
  switch (name) {
    case "CardContentLayout": {
      const layout = instance.getEnum("layout", {
        overlay: "overlay",
        split: "split",
        stacked: "stacked",
      });
      const size = instance.getEnum("size", {
        lg: "lg",
        md: "md",
        sm: "sm",
        xl: "xl",
      });
      const tone = instance.getEnum("tone", {
        media: "media",
        semantic: "semantic",
      });
      return figma.code`<CardContent${renderProp("layout", layout)}${renderProp("size", size)}${renderProp("tone", tone)}${renderProp("showDescription", instance.getBoolean("Show description"))}${renderProp("showAuthor", instance.getBoolean("Show author"))}${renderProp("showMetadata", instance.getBoolean("Show metadata"))}${renderProp("title", instance.getString("Title"))}${renderProp("description", instance.getString("Description"))}${renderProp("metadata", instance.getString("Metadata"))} author={{ name: ${JSON.stringify(instance.getString("Author name"))}, subtitle: ${JSON.stringify(instance.getString("Author subtitle"))} }} />`;
    }
    case "CardContentMediaScrim": {
      const overlay = instance.getEnum("overlay", {
        gradient: "gradient",
        heavy: "heavy",
        light: "light",
        medium: "medium",
        none: "none",
      });
      return figma.code`<CardContent layout="overlay"${renderProp("overlay", overlay)} />`;
    }
    case "CardContentOverlay": {
      const alternate = instance.getEnum("Alternate", { false: false, true: true });
      return figma.code`<CardContent layout="overlay" tone="media" overlay="gradient" media={media}${alternate ? figma.code` hoverMedia={hoverMedia}` : figma.code` zoomMedia`}${renderProp("title", instance.getString("title"))}${renderProp("description", instance.getString("description"))} />`;
    }
    default:
      throw new Error(`Unknown CardContent mapping: ${name}`);
  }
}

export default {
  example: component === "Card" ? cardExample() : contentExample(),
  id,
  imports: [`import { ${component} } from "@mystudio/ui/${moduleName}";`],
  metadata: { nestable: true },
};
