// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=2620-3726
// source=public-packages/ui/src/actions/button/Button.tsx
// component=Button

import figma from "figma";

import { buttonTemplate } from "./Button.figma.helpers";

const instance = figma.selectedInstance;
const button = instance.findInstance("Button");
const hoverEffect = instance.getEnum("hoverEffect", {
  Glow: "glow",
  Lift: "lift",
  None: "none",
  Sweep: "sweep",
});

export default {
  id: "mystudio-button-interactive",
  ...(button.type === "INSTANCE"
    ? buttonTemplate.render(button, hoverEffect)
    : {
        example: figma.code`<Button${figma.helpers.react.renderProp("hoverEffect", hoverEffect)}>Continue</Button>`,
        imports: ['import { Button } from "@mystudio/ui/button";'],
        metadata: { nestable: true },
      }),
};
