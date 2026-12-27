import { describe, expect, expectTypeOf, it } from "vitest";

import { z } from "zod";

import {
  pageForgeSectionBackgroundSchema as background,
  pageForgeSectionCardSchema as card,
} from "@internal/types/page";
import type { BackgroundProps } from "@mystudio/ui/background";
import type { CardContentProps, CardProps } from "@mystudio/ui/card";

type Paint = z.output<typeof background>;
type Surface = z.output<typeof card>;
type Content = Extract<Surface["presentation"], { kind: "content" }>;
// ComposedSection maps saved names and combines the scroll and gradient options.
type SharedPaint = Exclude<
  keyof Paint,
  | "enabled"
  | "motionMedia"
  | "reveal"
  | "parallax"
  | "surface"
  | "material"
  | "customGradient"
  | "gradient"
>;
type SharedCard = Exclude<
  keyof Surface,
  | "theme"
  | "fontStyle"
  | "accent"
  | "accentSize"
  | "accentGradient"
  | "presentation"
  | "material"
  | "pattern"
  | "backdrop"
  | "gradient"
  | "motion"
  | "motionDelay"
  | "spotlight"
  | "shimmer"
>;
type SharedContent = Exclude<keyof Content, "kind" | "descriptionRole">;

function options(field: unknown): unknown[] {
  if (field instanceof z.ZodOptional) return options(field.unwrap());
  if (field instanceof z.ZodPipe) return options(field.out);
  if (field instanceof z.ZodBoolean) return [true, false];
  if (field instanceof z.ZodNumber) return [1];
  if (field instanceof z.ZodUUID) return ["00000000-0000-4000-8000-000000000001"];
  if (field instanceof z.ZodEnum) return field.options;
  if (field instanceof z.ZodUnion) return field.options.flatMap(options);
  if (field instanceof z.ZodLiteral) return [field.value];
  if (field instanceof z.ZodObject) {
    const required = Object.fromEntries(
      Object.entries(field.shape)
        .filter(([, entry]) => !(entry instanceof z.ZodOptional))
        .map(([name, entry]) => [name, options(entry)[0]]),
    );
    return Object.entries(field.shape).flatMap(([name, entry]) =>
      options(entry).map((value) => ({ ...required, [name]: value })),
    );
  }
  throw new Error("Missing surface control");
}

describe("Section surfaces", () => {
  it("uses the full public enums and structured layers from the UI owners", () => {
    expectTypeOf<Extract<keyof BackgroundProps, "reveal" | "parallax">>().toBeNever();
    expectTypeOf<Paint["surface"]>().toEqualTypeOf<BackgroundProps["fill"]>();
    expectTypeOf<Paint["material"]>().toEqualTypeOf<BackgroundProps["surface"]>();
    expectTypeOf<Paint["gradient"] | Paint["customGradient"]>().toEqualTypeOf<
      BackgroundProps["gradient"]
    >();
    expectTypeOf<Pick<Paint, SharedPaint>>().toExtend<Pick<BackgroundProps, SharedPaint>>();
    expectTypeOf<Pick<BackgroundProps, SharedPaint>>().toExtend<Pick<Paint, SharedPaint>>();
    expectTypeOf<Surface["gradient"]>().toEqualTypeOf<Paint["gradient"]>();
    expectTypeOf<Surface["motion"]>().toExtend<CardProps["motion"]>();
    expectTypeOf<CardProps["motion"]>().toEqualTypeOf<BackgroundProps["motion"]>();
    expectTypeOf<Surface["material"]>().toEqualTypeOf<CardProps["surface"]>();
    expectTypeOf<CardProps["pattern"]>().toEqualTypeOf<BackgroundProps["pattern"]>();
    expectTypeOf<Exclude<Surface["pattern"], "off">>().toExtend<CardProps["pattern"]>();
    expectTypeOf<Pick<Surface, SharedCard>>().toEqualTypeOf<Pick<CardProps, SharedCard>>();
    expectTypeOf<Pick<Content, SharedContent>>().toEqualTypeOf<
      Pick<CardContentProps, SharedContent>
    >();
  });
  it("serializes every editable enum, nested option and visibility switch", () => {
    for (const schema of [background, card]) {
      const variants = options(schema);
      expect(variants.length).toBeGreaterThan(100);
      for (const entry of variants)
        expect(schema.parse(JSON.parse(JSON.stringify(entry)))).toEqual(entry);
    }
  });
});
