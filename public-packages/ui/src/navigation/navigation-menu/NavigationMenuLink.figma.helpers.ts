import figma from "figma";

export function destinationValue(label: string) {
  return (
    label
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "") || "item"
  );
}

// Match the live icon masters when a glyph has no published Code Connect template.
const glyphs: Record<string, string> = {
  "4:4924": "BookOpen",
  "4:4932": "Boxes",
  "4:4933": "Briefcase",
  "4:5038": "Compass",
  "4:5095": "PenLine",
  "4:5310": "Layers",
  "4:5314": "LayoutTemplate",
  "4:5426": "Paintbrush",
  "4:5468": "Puzzle",
  "4:5487": "Rocket",
  "4:5647": "User",
  "4:5665": "WandSparkles",
  "4:5666": "Wand",
};

export function navigationMenuIcon(icon: figma.InstanceHandle) {
  const parts = icon.executeTemplate().example;
  if (parts.length && parts.every((part) => part.type === "CODE")) {
    return { example: figma.code`${parts}`, imports: [] };
  }

  const glyph = glyphs[icon.symbolId];
  return glyph
    ? {
        example: figma.code`<${glyph} aria-hidden="true" />`,
        imports: [`import { ${glyph} } from "lucide-react";`],
      }
    : undefined;
}

export const navigationMenuLinkTemplate = {
  id: "mystudio-v2-navigation-menu-destination",
  render(instance: figma.InstanceHandle) {
    const { renderProp } = figma.helpers.react;
    const presentation = instance.getEnum("presentation", {
      prominent: "prominent",
      quiet: "quiet",
    });
    const link = instance.findInstance("NavigationMenuLink");
    const text = link.type === "INSTANCE" ? link.findLayers((layer) => layer.type === "TEXT") : [];
    const [titleLayer, descriptionLayer] = text;
    const title = titleLayer?.type === "TEXT" ? titleLayer.textContent : instance.name;
    const description =
      descriptionLayer?.type === "TEXT" ? descriptionLayer.textContent : undefined;
    const icon = instance.getInstanceSwap("Icon");
    const iconCode = icon?.type === "INSTANCE" ? navigationMenuIcon(icon) : undefined;

    return {
      example: figma.code`<NavigationMenuLink${renderProp("presentation", presentation)} title={${JSON.stringify(title)}}${description ? figma.code` description={${JSON.stringify(description)}}` : ""}${iconCode ? figma.code` icon={${iconCode.example}}` : ""} href="#${destinationValue(title)}" />`,
      imports: [
        'import { NavigationMenuLink } from "@mystudio/ui/navigation-menu";',
        ...(iconCode?.imports ?? []),
      ],
      metadata: { nestable: true },
    };
  },
  symbolIds: ["775:12542", "775:12552", "775:12562", "775:12572", "775:12581", "775:12590"],
};
