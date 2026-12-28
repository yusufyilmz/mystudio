// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=2656-2698
// source=public-packages/ui/src/cards/card-text-reveal/CardTextReveal.tsx
// component=CardTextReveal

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const content = instance.findInstance("Collapsible content");
const title = content.type === "INSTANCE" ? content.getString("Title") : "Research";
const body = content.type === "INSTANCE" ? content.getString("Body") : "Research details";
const state = instance.getEnum("state", {
  closed: "closed",
  open: "open",
});

export default {
  example: figma.code`<CardTextReveal${renderProp("state", state)}${renderProp("title", title)}>{${JSON.stringify(body)}}</CardTextReveal>`,
  id: "mystudio-v2-card-text-reveal",
  imports: ['import { CardTextReveal } from "@mystudio/ui/card-text-reveal";'],
  metadata: { nestable: true },
};
