import figma from "figma";

function renderGlyph(
  icon: figma.InstanceHandle | figma.ErrorHandle | undefined,
  iconOnly: boolean,
) {
  if (icon?.type === "INSTANCE") {
    if (icon.hasCodeConnect()) return { example: icon.executeTemplate().example, imports: [] };
    if (icon.symbolId === "4:4928") {
      return {
        example: figma.code`<Bookmark aria-hidden="true" />`,
        imports: ['import { Bookmark } from "lucide-react";'],
      };
    }
  }
  return iconOnly
    ? {
        example: figma.code`<Plus aria-hidden="true" />`,
        imports: ['import { Plus } from "lucide-react";'],
      }
    : { example: "", imports: [] };
}

export const legacyButtonTemplate = {
  id: "mystudio-v2-button",
  render(instance: figma.InstanceHandle, iconLabel?: string) {
    const { renderProp } = figma.helpers.react;
    const variant = instance.getEnum("variant", {
      destructive: "destructive",
      ghost: "ghost",
      glass: "glass",
      link: "link",
      outline: "outline",
      primary: "primary",
      secondary: "secondary",
    });
    const size = instance.getEnum("size", {
      "icon-lg": "icon-lg",
      "icon-md": "icon-md",
      "icon-sm": "icon-sm",
      "icon-xl": "icon-xl",
      "icon-xs": "icon-xs",
      landing: "landing",
      lg: "lg",
      md: "md",
      sm: "sm",
      xl: "xl",
      xs: "xs",
    });
    const iconControl = instance.getEnum("Example", {
      "Icon action": true,
      "Outline icon": true,
      Symbol: true,
    });
    const disabled = instance.getEnum("disabled", { false: false, true: true });
    const iconOnly = size?.startsWith("icon");
    const label = instance.getString("Label");
    const iconSwap =
      iconOnly || instance.getBoolean("Show icon") ? instance.getInstanceSwap("Icon") : undefined;
    const iconInstance = iconControl
      ? instance.findInstance(
          instance.getPropertyValue("Example") === "Symbol"
            ? "Token icon / onPrimary"
            : "Token icon / ink",
        )
      : iconSwap;
    const accessibleName = iconLabel && (!label || label === "Button") ? iconLabel : label;
    const glyph = renderGlyph(iconInstance, !!iconOnly);

    return {
      example: figma.code`<Button${renderProp("variant", variant)}${renderProp("size", size)}${renderProp("disabled", disabled)}${renderProp("aria-label", iconOnly ? accessibleName : undefined)}>${glyph.example}${iconOnly ? "" : label}</Button>`,
      imports: ['import { Button } from "@mystudio/ui/button";', ...glyph.imports],
      metadata: { nestable: true },
    };
  },
  symbolIds: [
    "118:856",
    "118:371",
    "118:381",
    "118:401",
    "118:533",
    "118:543",
    "118:649",
    "118:705",
    "118:725",
    "118:745",
    "118:806",
    "118:811",
  ],
};
