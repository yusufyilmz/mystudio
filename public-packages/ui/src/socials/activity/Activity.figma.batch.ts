import figma from "figma";

const { component, module: moduleName } = figma.batch;
const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;

function example() {
  if (component === "ActivityItemLoading") {
    return figma.code`<ActivityItemLoading />`;
  }
  const state = instance.getEnum("State", {
    New: "unread",
    Read: "read",
    Unread: "unread",
  });
  const isNew = instance.getEnum("State", {
    New: true,
    Read: false,
    Unread: false,
  });
  const title = JSON.stringify(instance.getString("Title"));
  const time = JSON.stringify(instance.getString("Time"));
  return figma.code`<ActivityItem${renderProp("state", state)}${renderProp("isNew", isNew)} title={${title}} time={${time}} />`;
}

export default {
  example: example(),
  id:
    component === "ActivityItemLoading"
      ? "mystudio-v2-activity-item-loading"
      : "mystudio-v2-activity-item",
  imports: [`import { ${component} } from "@mystudio/ui/${moduleName}";`],
  metadata: { nestable: true },
};
