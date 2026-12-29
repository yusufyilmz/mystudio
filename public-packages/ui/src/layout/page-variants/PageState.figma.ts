// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=5478-86818
// source=public-packages/ui/src/layout/page-variants/PageState.tsx
// component=PageState

import figma from "figma";

const variant = figma.selectedInstance.getEnum("variant", {
  "load-error": "load-error",
  loading: "loading",
  "no-access": "no-access",
  "no-results": "no-results",
  "not-found": "not-found",
  offline: "offline",
  "session-expired": "session-expired",
  unavailable: "unavailable",
});

export default {
  example: figma.code`<PageState${figma.helpers.react.renderProp("variant", variant ?? "not-found")} />`,
  id: "mystudio-page-state",
  imports: ['import { PageState } from "@mystudio/ui/page-state";'],
  metadata: { nestable: true },
};
