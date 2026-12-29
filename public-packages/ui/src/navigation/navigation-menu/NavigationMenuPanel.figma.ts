// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=775-12600
// source=public-packages/ui/src/navigation/navigation-menu/NavigationMenuPanel.tsx
// component=NavigationMenuPanel

import figma from "figma";

import { navigationMenuPanelTemplate } from "./NavigationMenuPanel.figma.helpers";

export default {
  id: navigationMenuPanelTemplate.id,
  ...navigationMenuPanelTemplate.render(figma.selectedInstance),
};
