// url=https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=244-5470
// source=public-packages/ui/src/overlays/dialog/Dialog.tsx
// component=Dialog

import figma from "figma";

const instance = figma.selectedInstance;
const { renderProp } = figma.helpers.react;
const size = instance.getEnum("size", { default: "md", sm: "sm" }) ?? "md";
const title = instance.getString("Title");
const description = instance.getString("Description");
const showMedia = instance.getBoolean("Show media");
const icon = instance.getInstanceSwap("Media icon");
const media = showMedia && icon?.type === "INSTANCE" ? icon.executeTemplate().example : undefined;

export default {
  example: figma.code`<Dialog variant="alert"><DialogContent${renderProp("size", size)}${renderProp("title", title)}${renderProp("description", description)}${renderProp("showMedia", showMedia)}${media ? figma.code` media={${media}}` : ""} actions={<><DialogCancel>Cancel</DialogCancel><DialogClose>Confirm</DialogClose></>} /></Dialog>`,
  id: "mystudio-v2-dialog-alert",
  imports: [
    'import { Dialog, DialogCancel, DialogClose, DialogContent } from "@mystudio/ui/dialog";',
  ],
  metadata: { nestable: true },
};
