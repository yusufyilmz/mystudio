import type figma from "figma";

/** Leave native Figma artwork alone and keep the import sections of connected previews. */
export function cardMedia(instance: figma.InstanceHandle, name: string) {
  const media = instance.getInstanceSwap(name);
  if (media?.type !== "INSTANCE" || !media.hasCodeConnect()) return undefined;
  const { example, metadata } = media.executeTemplate();
  if (metadata?.nestable === false || !example.length) return undefined;
  return example.some((part) => part.type === "ERROR") ? undefined : example;
}
