import figma from "figma";

import { destinationValue } from "./NavigationMenuLink.figma.helpers";

export function readNavigationMenuItem(instance: figma.InstanceHandle) {
  const label = instance.getString("Label");
  const active = instance.getEnum("state", { active: true, default: false }) === true;
  return {
    active,
    label,
    showChevron: instance.getBoolean("Show chevron") === true,
    value: destinationValue(label),
  };
}

export function renderNavigationMenuItem(
  item: ReturnType<typeof readNavigationMenuItem>,
  panel?: figma.TemplateStringResult,
) {
  const { active, label, showChevron, value } = item;
  const props = figma.code` label={${JSON.stringify(label)}} value="${value}"${active ? " active" : ""}`;

  // The React trigger supplies and rotates its own chevron.
  if (panel) {
    return figma.code`<NavigationMenuItem${props}${showChevron ? " showChevron" : ""}>${panel}</NavigationMenuItem>`;
  }
  return showChevron
    ? figma.code`<NavigationMenuItem${props} showChevron />`
    : figma.code`<NavigationMenuItem${props} href="#${value}" />`;
}

export const navigationMenuItemTemplate = {
  id: "mystudio-v2-navigation-menu-navbar-item",
  render(instance: figma.InstanceHandle) {
    return {
      example: renderNavigationMenuItem(readNavigationMenuItem(instance)),
      imports: ['import { NavigationMenuItem } from "@mystudio/ui/navigation-menu";'],
      metadata: { nestable: true },
    };
  },
  symbolIds: ["969:20678", "969:20682"],
};
