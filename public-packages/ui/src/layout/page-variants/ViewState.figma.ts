// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=232-3906
// source=public-packages/ui/src/layout/page-variants/ViewState.tsx
// component=ViewState

import figma from "figma";

import { buttonSlot } from "../../actions/button/ButtonSlot.figma.helpers";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;

const iconSwap = instance.getBoolean("Show icon") ? instance.getInstanceSwap("Icon") : undefined;
const icon = iconSwap?.type === "INSTANCE" ? iconSwap.executeTemplate().example : undefined;
const actions = buttonSlot(instance, "Actions");

export default {
  example: figma.code`<ViewState layout="stack" type="ghost"${renderProp("title", instance.getString("Title"))}${renderProp("description", instance.getString("Description"))}${icon ? figma.code` icon={<>${icon}</>}` : ""}${actions.length ? figma.code` actions={<>${actions}</>}` : ""} />`,
  id: "mystudio-v2-empty-state",
  imports: ['import { ViewState } from "@mystudio/ui/view-state";'],
  metadata: { nestable: true },
};
