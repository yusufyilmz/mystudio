// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=1334-2646
// source=public-packages/ui/src/actions/selection-action-bar/SelectionActionBar.tsx
// component=SelectionActionBar

import figma from "figma";

import { nestedExample } from "../../__mocks__/nested-example.figma.helpers";
import { buttonTemplate } from "../button/Button.figma.helpers";
import { legacyButtonTemplate } from "../button/ButtonLegacy.figma.helpers";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const layout = instance.getEnum("Layout", { Inline: "inline", Stacked: "stacked" });
const detail = instance.getBoolean("Show detail") ? instance.getString("Detail") : undefined;
// The default LayoutTemplate icon is already supplied by SelectionActionBar.
const glyph = instance.getInstanceSwap("Icon");
const icon =
  glyph?.type === "INSTANCE" && glyph.symbolId !== "4:5314" && glyph.hasCodeConnect()
    ? glyph.executeTemplate().example
    : undefined;
const button = instance.getBoolean("Show action")
  ? instance.findInstance("Alternative action")
  : undefined;
const action =
  button?.type === "INSTANCE"
    ? nestedExample(button, buttonTemplate, legacyButtonTemplate)
    : undefined;

export default {
  example: figma.code`<SelectionActionBar${renderProp("layout", layout)}${renderProp("title", instance.getString("Title"))}${renderProp("detail", detail)}${icon ? figma.code` icon={${icon}}` : ""}${action ? figma.code` action={${action}}` : ""} />`,
  id: "mystudio-v2-selection-action-bar",
  imports: ['import { SelectionActionBar } from "@mystudio/ui/selection-action-bar";'],
  metadata: { nestable: true },
};
