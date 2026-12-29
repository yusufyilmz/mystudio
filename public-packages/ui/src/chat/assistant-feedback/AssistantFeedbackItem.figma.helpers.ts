import figma from "figma";

export const assistantFeedbackItemTemplate = {
  id: "mystudio-v2-assistant-feedback-item",
  render(instance: figma.InstanceHandle) {
    const { renderProp } = figma.helpers.react;
    const resolution = instance.getEnum("Resolution", {
      "Needs input": "needs-input",
      Supported: "supported",
    });
    const showEditAction = instance.getBoolean("Show edit action");
    const action = showEditAction === false ? " showEditAction={false}" : " onEdit={edit}";
    const field = JSON.stringify(instance.getString("Field"));
    const issue = JSON.stringify(instance.getString("Issue"));
    const recommendation = JSON.stringify(instance.getString("Recommendation"));

    return {
      example: figma.code`<AssistantFeedbackItem field={${field}} issue={${issue}} recommendation={${recommendation}}${renderProp("resolution", resolution)}${action} />`,
      imports: ['import { AssistantFeedbackItem } from "@mystudio/ui/assistant-feedback";'],
    };
  },
  symbolIds: ["1346:2801", "1346:2809"],
};
