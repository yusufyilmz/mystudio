// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=1346-2800
// source=public-packages/ui/src/chat/assistant-feedback/AssistantFeedbackItem.tsx
// component=AssistantFeedbackItem

import figma from "figma";

import { assistantFeedbackItemTemplate } from "./AssistantFeedbackItem.figma.helpers";

export default {
  ...assistantFeedbackItemTemplate.render(figma.selectedInstance),
  id: assistantFeedbackItemTemplate.id,
  metadata: { nestable: true },
};
