import { composeStory, type StoryObj } from "@storybook/react-vite";
import { clearAllMocks, within } from "storybook/test";

import { ThemeScopeProvider } from "../theme/providers/theme-scope";
import { appearanceOptions } from "../theme/variables";
import { VariantGallery } from "./VariantGallery";

type Args = Record<string, unknown>;
type PlayContext = Parameters<NonNullable<StoryObj["play"]>>[0];
type PortableStory = Parameters<typeof composeStory>[0];
type Variant = Pick<StoryObj, "args" | "globals">;

function rowArgs(args: Args, variant: Variant, key: string) {
  const props: Args = { ...args, ...variant.args };
  // Saved IDs and heading IDs are unique when the examples appear on the same page.
  if (
    props.section &&
    typeof props.section === "object" &&
    "id" in props.section &&
    typeof props.section.id === "string"
  )
    props.section = { ...props.section, id: `${props.section.id}-${key}` };
  if (typeof props.headingId === "string") props.headingId = `${props.headingId}-${key}`;
  return props;
}

/** Compare the same content at full width and in a phone-sized container. */
export function sectionWidthVariants(meta: object) {
  return SectionStoryGallery(meta, [
    ["Full width", {}],
    ["Phone", { globals: { viewport: { isRotated: false, value: "phone" } } }],
  ]);
}

/** Render the variants together and run each interaction against its own row. */
export function SectionStoryGallery(
  meta: object,
  variants: readonly (readonly [string, Variant])[],
) {
  const rows = variants.map(([label, variant]) => {
    const key = label.toLowerCase().replaceAll(" ", "-");
    const Story = composeStory(variant as PortableStory, { ...meta }, undefined, key);
    return { key, label, Story, variant };
  });
  const interactiveRows = rows.filter(({ Story }) => Story.play);

  return {
    play: interactiveRows.length
      ? async ({
          args,
          canvasElement,
          mount,
          step,
          userEvent,
        }: Pick<PlayContext, "args" | "canvasElement" | "mount" | "step" | "userEvent">) => {
          await mount();
          for (const { key, label, Story, variant } of interactiveRows) {
            const row = canvasElement.querySelector<HTMLElement>(
              `[data-story-variant="${CSS.escape(label)}"]`,
            );
            if (!row) throw new Error(`Missing story row: ${label}`);
            clearAllMocks();
            await step(label, async () => {
              await Story.play?.({
                args: rowArgs(args, variant, key),
                canvas: within(row),
                canvasElement: row,
                userEvent,
              });
            });
          }
          // Leave each row in the state it demonstrates after exercising its interactions.
          await mount();
        }
      : undefined,
    render: (args: Args) => (
      <VariantGallery
        variants={rows.map(({ key, label, Story, variant }) => {
          const sample = <Story {...rowArgs(args, variant, key)} key={key} />;
          const globals = variant.globals;
          if (!globals) return [label, sample];

          return [
            label,
            <ThemeScopeProvider
              appearance={
                globals.motion === "reduced" ? { animation: "none", transition: "none" } : undefined
              }
              className={globals.viewport?.value === "phone" ? "mx-auto max-w-97.5" : undefined}
              key={key}
              mode={globals.mode === "dark" ? "dark" : undefined}
              theme={appearanceOptions.theme.find((theme) => theme === globals.theme)}
            >
              {sample}
            </ThemeScopeProvider>,
          ];
        })}
        wide
      />
    ),
  };
}
