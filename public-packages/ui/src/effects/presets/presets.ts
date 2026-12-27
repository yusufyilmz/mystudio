import { type EffectProps, effects } from "../../theme/variables/effect-presets";
import { borderAttributes } from "../border";

/** Omitting a property keeps the preset value. "none" explicitly disables it. */
export function resolveEffect({ effect = "none", background, border }: EffectProps) {
  const preset: Omit<EffectProps, "effect"> = effect === "none" ? {} : effects[effect];
  const base = preset.background;
  return {
    background: {
      ...base,
      ...background,
      effect: background?.effect ?? base?.effect ?? "none",
      lighting: background?.lighting ?? base?.lighting ?? "none",
      surface: background?.surface ?? base?.surface ?? "none",
    },
    border: border ?? preset.border ?? "none",
    borderTone: effect === "iridescent-accent" && border === undefined ? "neutral" : undefined,
  } as const;
}

export type ResolvedEffect = ReturnType<typeof resolveEffect>;

export function effectAttributes({ background, border, borderTone }: ResolvedEffect) {
  const { lighting, surface } = background;
  return {
    ...borderAttributes(border),
    "data-border-tone": borderTone,
    "data-lighting": lighting === "edge" ? "edge" : undefined,
    "data-material": surface === "none" ? undefined : surface,
  };
}
