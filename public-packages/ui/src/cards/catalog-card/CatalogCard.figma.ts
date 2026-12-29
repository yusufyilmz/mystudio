// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=865-17347
// source=public-packages/ui/src/cards/catalog-card/CatalogCard.tsx
// component=CatalogItemCard

import figma from "figma";

import { cardMedia } from "../card/CardMedia.figma.helpers";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const kind = instance.getEnum("kind", {
  app: "app",
  content: "content",
  page: "page",
  template: "template",
});
const state = instance.getEnum("state", {
  default: "default",
  selected: "selected",
  unavailable: "unavailable",
});
const media = cardMedia(instance, "media");
const zoomMedia = state !== "unavailable" && instance.getBoolean("zoomMedia");

export default {
  example: figma.code`<CatalogItemCard${renderProp("kind", kind)}${renderProp("state", state)}${renderProp("title", instance.getString("Title"))}${renderProp("summary", instance.getString("Summary"))}${renderProp("metadata", instance.getString("Metadata"))}${renderProp("media", media)}${renderProp("zoomMedia", zoomMedia || undefined)} />`,
  id: "mystudio-v2-catalog-card",
  imports: ['import { CatalogItemCard } from "@mystudio/ui/catalog-card";'],
  metadata: { nestable: false },
};
