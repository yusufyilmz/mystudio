import { Background, type BackgroundProps } from "../../layout/background";

const presets = {
  aurora: { effect: "aurora", fill: "default" },
  editorial: { fill: "default" },
  grid: { fill: "default", grid: "regular" },
  mesh: { effect: "mesh", fill: "card" },
  spotlight: { effect: "spotlight", fill: "default" },
  transparent: { fill: "transparent" },
} as const satisfies Record<string, BackgroundProps>;
export type SectionBackgroundProps = BackgroundProps & { preset?: keyof typeof presets };

/**
 * Background for a page section. Unlike Background, it starts transparent with no layers,
 * so a section adds decoration only when it asks for it.
 */
export function SectionBackground({ preset = "transparent", ...props }: SectionBackgroundProps) {
  return <Background {...presets[preset]} {...props} />;
}
