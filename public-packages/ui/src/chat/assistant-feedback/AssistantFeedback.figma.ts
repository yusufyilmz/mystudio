// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=1346-2817
// source=public-packages/ui/src/chat/assistant-feedback/AssistantFeedback.tsx
// component=AssistantFeedback

import figma from "figma";

import { withTemplate } from "../../__mocks__/nested-example.figma.helpers";
import { renderLayers, slotLayers } from "../../utils/slot.figma.helpers";
import { assistantFeedbackItemTemplate } from "./AssistantFeedbackItem.figma.helpers";

const instance = figma.selectedInstance;
const heading = JSON.stringify(instance.getString("Heading"));
const entries = renderLayers(
  slotLayers(instance, "Feedback entries"),
  withTemplate(assistantFeedbackItemTemplate),
);

export default {
  example: figma.code`<AssistantFeedback heading={${heading}}>
  ${entries}
</AssistantFeedback>`,
  id: "mystudio-v2-assistant-feedback",
  imports: ['import { AssistantFeedback } from "@mystudio/ui/assistant-feedback";'],
  metadata: { nestable: true },
};
