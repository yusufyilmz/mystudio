// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=969-20677
// source=public-packages/ui/src/navigation/navigation-menu/NavigationMenuItem.tsx
// component=NavigationMenuItem

import figma from "figma";

import { navigationMenuItemTemplate } from "./NavigationMenuItem.figma.helpers";

export default {
  id: navigationMenuItemTemplate.id,
  ...navigationMenuItemTemplate.render(figma.selectedInstance),
};
