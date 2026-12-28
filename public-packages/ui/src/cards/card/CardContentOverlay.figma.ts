// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=136-732
// source=public-packages/ui/src/cards/card/CardContent.tsx
// component=CardContent

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const alternate = instance.getEnum("Alternate", { false: false, true: true });

export default {
  example: figma.code`<CardContent layout="overlay" tone="media" overlay="gradient" media={media}${alternate ? figma.code` hoverMedia={hoverMedia}` : figma.code` zoomMedia`}${renderProp("title", instance.getString("title"))}${renderProp("description", instance.getString("description"))} />`,
  id: "mystudio-card-content-overlay",
  imports: ['import { CardContent } from "@mystudio/ui/card-content";'],
  metadata: { nestable: true },
};
