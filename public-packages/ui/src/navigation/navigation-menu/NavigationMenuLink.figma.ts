// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=775-12541
// source=public-packages/ui/src/navigation/navigation-menu/NavigationMenuLink.tsx
// component=NavigationMenuLink

import figma from "figma";

import { navigationMenuLinkTemplate } from "./NavigationMenuLink.figma.helpers";

export default {
  id: navigationMenuLinkTemplate.id,
  ...navigationMenuLinkTemplate.render(figma.selectedInstance),
};
