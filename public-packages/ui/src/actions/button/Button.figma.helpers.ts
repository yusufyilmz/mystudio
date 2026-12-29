import figma from "figma";

import { borderEffectValues } from "../../effects/border/Border.figma.helpers";

function readDecoration(instance: figma.InstanceHandle, active: boolean) {
  const decoration = instance.getInstanceSwap("Decoration");
  const finish =
    decoration?.type === "INSTANCE"
      ? decoration.getEnum("Decoration", {
          Aurora: "aurora",
          Glass: "glass",
          Luminous: "luminous",
          None: "none",
          Primary: "primary",
        })
      : undefined;
  if (!active) return { finish };

  const effectLayer = instance.getInstanceSwap("Effect");
  const effect =
    effectLayer?.type === "INSTANCE"
      ? effectLayer.getEnum("Effect", {
          Aurora: "aurora",
          Shimmer: "shimmer",
          Spotlight: "spotlight",
        })
      : undefined;
  const borderLayer = instance.getInstanceSwap("Border effect");
  const borderEffect =
    borderLayer?.type === "INSTANCE"
      ? borderLayer.getEnum("Effect", borderEffectValues)
      : undefined;

  // Older instances selected either the face or the edge through Decoration.
  return {
    borderEffect: borderEffect ?? (finish === "luminous" ? "luminous" : undefined),
    effect: effect ?? (finish === "aurora" ? "aurora" : undefined),
    finish,
  };
}

function tokenIcon(instance: figma.InstanceHandle) {
  const iconControl = instance.getEnum("Example", {
    "Icon action": true,
    "Outline icon": true,
    Symbol: true,
  });
  return iconControl
    ? instance.findInstance(
        instance.getPropertyValue("Example") === "Symbol"
          ? "Token icon / onPrimary"
          : "Token icon / ink",
      )
    : undefined;
}

export const buttonTemplate = {
  id: "mystudio-v2-button-expressive",
  render(instance: figma.InstanceHandle, hoverEffect?: string) {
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
    const unstyled = instance.getEnum("unstyled", { false: false, true: true });
    const iconOnly = size?.startsWith("icon");
    const disabled = instance.getEnum("disabled", { false: false, true: true });
    const loading = instance.getEnum("loading", { false: false, true: true });
    const iconImports = new Set<string>();
    const swap = (name: string, enabled = true) => {
      const handle = enabled ? instance.getInstanceSwap(name) : undefined;
      if (handle?.type !== "INSTANCE") return undefined;
      // The library has an arrow-up-right glyph without a published icon template.
      if (!handle.hasCodeConnect() && handle.symbolId === "4:4875") {
        iconImports.add('import { ArrowUpRight } from "lucide-react";');
        return figma.code`<ArrowUpRight aria-hidden="true" />`;
      }
      return handle.executeTemplate().example;
    };
    const symbol = tokenIcon(instance);
    const startIcon =
      symbol?.type === "INSTANCE" && symbol.hasCodeConnect()
        ? symbol.executeTemplate().example
        : swap("startIcon", iconOnly || instance.getBoolean("Show start icon"));
    const endIcon = swap("endIcon", instance.getBoolean("Show end icon"));
    const label = instance.getString("Label");
    const fallbackIcon = iconOnly && !startIcon;

    const active = !unstyled && !disabled && !loading;
    const { finish, effect, borderEffect } = readDecoration(instance, active);

    return {
      example: figma.code`<Button${renderProp("unstyled", unstyled ? true : undefined)}${renderProp("variant", unstyled ? undefined : finish === "glass" ? "glass" : variant)}${renderProp("size", size)}${renderProp("aria-label", iconOnly ? label : undefined)}${renderProp("borderEffect", borderEffect)}${renderProp("effect", effect)}${renderProp("hoverEffect", active ? hoverEffect : undefined)}${renderProp("disabled", disabled)}${renderProp("loading", loading)}${renderProp("loadingLabel", loading ? instance.getString("Loading label") : undefined)}${startIcon && !iconOnly ? figma.code` startIcon={${startIcon}}` : ""}${endIcon ? figma.code` endIcon={${endIcon}}` : ""}>${iconOnly ? (startIcon ?? figma.code`<Plus aria-hidden="true" />`) : label}</Button>`,
      imports: [
        'import { Button } from "@mystudio/ui/button";',
        ...iconImports,
        ...(fallbackIcon ? ['import { Plus } from "lucide-react";'] : []),
      ],
      metadata: { nestable: true },
    };
  },
  symbolIds: ["118:1103", "118:864", "118:912", "118:936", "118:1008", "118:1032"],
};
