// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=135-597
// source=public-packages/ui/src/cards/card/Card.tsx
// component=Card

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;

const position = instance.getEnum("borderAccent", {
  bottom: "bottom",
  left: "left",
  none: undefined,
  right: "right",
  top: "top",
});

export default {
  example: figma.code`<Card${renderProp("borderAccent", position)} />`,
  id: "mystudio-v2-card-accent",
  imports: ['import { Card } from "@mystudio/ui/card";'],
  metadata: { nestable: true },
};
