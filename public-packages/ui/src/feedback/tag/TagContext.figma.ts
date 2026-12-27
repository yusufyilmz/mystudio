// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=990-20356
// source=public-packages/ui/src/feedback/tag/Tag.tsx
// component=Tag

import figma from "figma";

const instance = figma.selectedInstance;

export default {
  example: figma.code`<Tag size="m" label={<span className="flex items-center gap-1.5"><AssistantGlyph />${instance.getString("Label")}</span>} />`,
  id: "mystudio-v2-tag-context",
  imports: [
    'import { Tag } from "@mystudio/ui/tag";',
    'import { AssistantGlyph } from "@mystudio/ui/icons";',
  ],
  metadata: { nestable: true },
};
