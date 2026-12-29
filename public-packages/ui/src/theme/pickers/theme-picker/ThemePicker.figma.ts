// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=1336-6590
// source=public-packages/ui/src/theme/pickers/theme-picker/ThemePicker.tsx
// component=ThemePicker

import figma from "figma";

const instance = figma.selectedInstance;
const title = JSON.stringify(instance.getString("Title"));
const description = JSON.stringify(instance.getString("Description"));

export default {
  example: figma.code`<ThemePicker title={${title}} description={${description}} value={theme} onValueChange={setTheme} />`,
  id: "mystudio-v2-theme-picker",
  imports: ['import { ThemePicker } from "@mystudio/ui/theme/pickers";'],
};
