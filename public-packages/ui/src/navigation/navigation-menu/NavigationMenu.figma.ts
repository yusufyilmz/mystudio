// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=241-4850
// source=public-packages/ui/src/navigation/navigation-menu/NavigationMenu.tsx
// component=NavigationMenu

import figma from "figma";

import { withTemplate } from "../../__mocks__/nested-example.figma.helpers";
import {
  navigationMenuItemTemplate,
  readNavigationMenuItem,
  renderNavigationMenuItem,
} from "./NavigationMenuItem.figma.helpers";
import {
  fallbackNavigationMenuPanel,
  navigationMenuLinks,
  navigationMenuPanelTemplate,
} from "./NavigationMenuPanel.figma.helpers";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const viewport = instance.getEnum("viewport", { false: false, true: true });
const withBackground = instance.getBoolean("With background");
const state = instance.getEnum("state", {
  closed: "closed",
  examples: "examples",
  open: "open",
  studio: "studio",
});
const label = instance.getEnum("context", {
  General: "Main",
  Portfolio: "Portfolio sections",
  Public: "Main",
});

const items = instance
  .findLayers(
    (layer) =>
      layer.type === "INSTANCE" &&
      (navigationMenuItemTemplate.symbolIds.includes(layer.symbolId) ||
        layer.codeConnectId() === navigationMenuItemTemplate.id),
  )
  .flatMap((layer) =>
    layer.type === "INSTANCE" ? [{ ...readNavigationMenuItem(layer), layer }] : [],
  );

const publicDropdown =
  state === "examples" ? "Examples" : state === "studio" ? "Studio" : undefined;
const openItem = publicDropdown
  ? items.find((item) => item.layer.name === publicDropdown)
  : state === "open"
    ? (items.find((item) => item.layer.name === "Explore") ??
      items.find((item) => item.active && item.showChevron))
    : undefined;

function readOpenPanel() {
  if (publicDropdown) {
    const links = navigationMenuLinks(instance, [`${publicDropdown} dropdown`]);
    return links.length
      ? figma.code`<NavigationMenuPanel><div className="flex flex-col">${links}</div></NavigationMenuPanel>`
      : undefined;
  }
  if (state === "open") {
    const panel = instance.findInstance(
      viewport === false ? "Item-local panel" : "Shared viewport panel",
    );
    if (panel.type === "INSTANCE") {
      return figma.code`${withTemplate(navigationMenuPanelTemplate)(panel)}`;
    }
  }
  return undefined;
}

const openPanel = readOpenPanel();
const hasPanel = items.some((item) => item.showChevron || (item === openItem && openPanel));
const fallbackDestinations: Record<string, string> = {
  Examples: "Portfolios",
  Explore: "Templates",
  Studio: "Templates",
};
const children = items.flatMap((item) => {
  const fallback = fallbackDestinations[item.layer.name] ?? item.label;
  const panel =
    item === openItem && openPanel
      ? openPanel
      : item.showChevron
        ? fallbackNavigationMenuPanel(fallback)
        : undefined;
  return renderNavigationMenuItem(item, panel).sections;
});

export default {
  example: figma.code`<NavigationMenu${renderProp("aria-label", label ?? "Main")}${viewport === false ? " viewport={false}" : ""}${withBackground ? " withBackground" : ""}${renderProp("defaultValue", openItem?.value)}>${children}</NavigationMenu>`,
  id: "mystudio-v2-navigation-menu",
  imports: [
    'import { NavigationMenu } from "@mystudio/ui/navigation-menu";',
    ...(items.length ? ['import { NavigationMenuItem } from "@mystudio/ui/navigation-menu";'] : []),
    ...(hasPanel
      ? [
          'import { NavigationMenuLink } from "@mystudio/ui/navigation-menu";',
          'import { NavigationMenuPanel } from "@mystudio/ui/navigation-menu";',
        ]
      : []),
  ],
  metadata: { nestable: true },
};
