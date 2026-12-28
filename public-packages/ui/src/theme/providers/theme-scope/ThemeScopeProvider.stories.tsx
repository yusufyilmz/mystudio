import { useState } from "react";
import { createPortal } from "react-dom";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { StoryGallery } from "../../../__mocks__/StoryGallery";
import { ToggleGroup } from "../../../actions/toggle-group";
import { Background } from "../../../layout/background";
import { Eyebrow } from "../../../typography/eyebrow";
import { Body2, Heading3 } from "../../../typography/typography";
import { type AppearanceValue, appearanceOptions, interfaceThemePresets } from "../../variables";
import { ThemeScopeProvider, useThemeScope } from ".";

function Sample({ label, theme }: { label: string; theme?: AppearanceValue<"theme"> }) {
  const preset = theme && interfaceThemePresets[theme];
  return (
    <div className="grid gap-s rounded-lg border bg-card p-md text-card-foreground shadow-md">
      <Eyebrow className="text-card-foreground">{label}</Eyebrow>
      <Heading3>Selected work</Heading3>
      <Body2>
        {preset
          ? `${preset.font} · ${preset.spacing} · ${preset.radius} corners`
          : "The same content under its own theme."}
      </Body2>
      <span className="w-fit rounded-md bg-primary px-sm py-s text-sm text-primary-foreground">
        Primary
      </span>
      <span className="text-sm dark:underline">Underlined in dark only</span>
    </div>
  );
}

const meta = {
  component: ThemeScopeProvider,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Theme/Providers/Theme Scope/Theme Scope Provider",
} satisfies Meta<typeof ThemeScopeProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InterfaceThemes: Story = {
  play: async ({ canvasElement }) => {
    for (const mode of ["light", "dark"]) {
      const palettes = appearanceOptions.theme.map((theme) => {
        const scope = canvasElement.querySelector(`[data-theme="${theme}"][data-mode="${mode}"]`);
        if (!scope) throw new Error(`Missing ${theme} ${mode}`);
        // Some themes intentionally share a canvas color.
        const colors = getComputedStyle(scope);
        return [colors.backgroundColor, colors.color, colors.getPropertyValue("--primary")].join(
          "|",
        );
      });
      await expect(new Set(palettes).size).toBe(appearanceOptions.theme.length);
    }
  },
  render: () => (
    <div className="grid gap-md sm:grid-cols-2">
      {appearanceOptions.theme.flatMap((theme) =>
        (["light", "dark"] as const).map((mode) => (
          <ThemeScopeProvider
            className="rounded-lg p-md"
            key={theme + mode}
            mode={mode}
            theme={theme}
          >
            <Sample label={`${theme} · ${mode}`} theme={theme} />
          </ThemeScopeProvider>
        )),
      )}
    </div>
  ),
};

export const Default: Story = {
  args: { brand: "emerald", className: "max-w-sm p-md", mode: "light" },
  render: (args) => (
    <ThemeScopeProvider {...args}>
      <Sample label="One scope" />
    </ThemeScopeProvider>
  ),
};

export const BackgroundOverrides: Story = {
  play: async ({ canvasElement }) => {
    const scope = canvasElement.querySelector('[data-effect="orbs"]');
    await expect(scope).toHaveAttribute("data-fill", "card");
    await expect(scope?.querySelector('[data-layer="effect"]')).toHaveAttribute(
      "data-background-effect",
      "orbs",
    );
    await expect(canvasElement.querySelectorAll('[data-layer="effect"]')).toHaveLength(2);
  },
  render: () => (
    <ThemeScopeProvider
      background={{ effect: "aurora", fill: "card" }}
      className="grid gap-md sm:grid-cols-3"
    >
      <Background className="min-h-56 p-lg">Inherited aurora</Background>
      <ThemeScopeProvider background={{ dots: "fine", effect: "orbs" }}>
        <Background className="h-full min-h-56 p-lg">Scoped orbs and dots</Background>
      </ThemeScopeProvider>
      <Background className="min-h-56 p-lg" effect="none">
        Artwork off
      </Background>
    </ThemeScopeProvider>
  ),
};

export const IndependentPreviews: Story = {
  render: () => (
    <div className="grid gap-md sm:grid-cols-2">
      <ThemeScopeProvider
        appearance={{ radius: "square", spacing: "compact" }}
        brand="emerald"
        className="p-md"
        mode="light"
      >
        <Sample label="Editor · light · compact" />
      </ThemeScopeProvider>
      <ThemeScopeProvider
        appearance={{ radius: "rounded", spacing: "spacious" }}
        brand="violet"
        className="p-md"
        mode="dark"
      >
        <Sample label="Published · dark · spacious" />
      </ThemeScopeProvider>
    </div>
  ),
};

/** Direct CSS values and utilities should agree even inside a different parent theme. */
export const ScopedTokens: Story = {
  play: async ({ canvas }) => {
    for (const pair of canvas.getAllByRole("group")) {
      const [utility, direct] = Array.from(pair.children, (node) => getComputedStyle(node));
      if (!utility || !direct) throw new Error("Missing token comparison");
      await expect(utility.boxShadow.endsWith(direct.boxShadow)).toBe(true);
      await expect(direct.borderRadius).toBe(utility.borderRadius);
      await expect(direct.fontSize).toBe(utility.fontSize);
    }
  },
  render: () => (
    <ThemeScopeProvider appearance={{ shadow: "soft" }} className="grid gap-xl p-lg">
      {(
        [
          { radius: "square", scale: "small", shadow: "none" },
          { radius: "small", scale: "95", shadow: "soft" },
          { radius: "base", scale: "base", shadow: "medium" },
          { radius: "rounded", scale: "large", shadow: "strong" },
        ] as const
      ).map((appearance) => (
        <ThemeScopeProvider
          appearance={appearance}
          aria-label={appearance.shadow}
          className="grid gap-md sm:grid-cols-2"
          key={appearance.shadow}
          role="group"
        >
          <div className="rounded-md border bg-card p-md text-sm shadow-md">
            {appearance.shadow} · Tailwind
          </div>
          <div
            className="border bg-card p-md"
            style={{
              borderRadius: "var(--radius-md)",
              boxShadow: "var(--shadow-md)",
              fontSize: "var(--text-sm)",
            }}
          >
            {appearance.shadow} · CSS
          </div>
        </ThemeScopeProvider>
      ))}
    </ThemeScopeProvider>
  ),
};

const elevations = ["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl"];

function ShadowComparison() {
  const [strength, setStrength] = useState("soft");
  return (
    <div className="grid max-w-5xl gap-md">
      <ToggleGroup
        aria-label="Shadow strength"
        className="justify-self-center"
        onValueChange={setStrength}
        options={appearanceOptions.shadow.map((value) => ({
          label: value.charAt(0).toUpperCase() + value.slice(1),
          value,
        }))}
        type="required"
        value={strength}
      />
      <div className="grid md:grid-cols-2" data-shadow={strength}>
        {(["light", "dark"] as const).map((mode) => (
          <ThemeScopeProvider
            className="grid min-w-0 gap-xl overflow-clip p-md sm:p-xl"
            key={mode}
            mode={mode}
          >
            <h2 className="text-xl font-semibold">{mode === "light" ? "Light" : "Dark"}</h2>
            {elevations.map((token) => (
              <fieldset
                aria-label={`${mode} ${token}`}
                className="grid min-w-0 grid-cols-2 gap-md text-center font-mono text-xs last:mb-lg sm:text-sm"
                key={token}
              >
                <div className={`rounded-lg bg-card py-md text-card-foreground ${token}`}>
                  {token}
                </div>
                <div
                  className="rounded-lg bg-card py-md text-card-foreground"
                  style={{ boxShadow: `var(--${token})` }}
                >
                  --{token}
                </div>
              </fieldset>
            ))}
          </ThemeScopeProvider>
        ))}
      </div>
    </div>
  );
}

/** Compare the same elevation as a Tailwind utility and a CSS variable on each canvas. */
export const ShadowContrast: Story = {
  play: async ({ canvas, userEvent }) => {
    const shadows = (token: string) =>
      canvas.getAllByText(token).map((el) => getComputedStyle(el).boxShadow);
    for (const name of ["None", "Medium", "Strong", "Soft"]) {
      await userEvent.click(canvas.getByRole("radio", { name }));
      for (const pair of canvas.getAllByRole("group")) {
        const [utility, direct] = Array.from(pair.children, (node) => getComputedStyle(node));
        if (!utility || !direct) throw new Error("Missing shadow sample");
        await expect(utility.boxShadow.endsWith(direct.boxShadow)).toBe(true);
      }
      const [light, dark] = shadows("--shadow-lg");
      if (name === "None") {
        await expect(light).toContain(" / 0)");
        await expect(dark).toContain(" / 0)");
      } else if (name === "Soft") {
        const [xsLight, xsDark] = shadows("--shadow-xs");
        const [smLight, smDark] = shadows("--shadow-sm");
        await expect(xsLight).toContain(" / 0.06) 0px 0.5px 1px");
        await expect(smLight).toContain(" / 0.075) 0px 1px 3px");
        await expect(xsDark).toContain(" / 0.25)");
        await expect(smDark).toContain(" / 0.3125)");
        await expect(light).toContain("color(srgb 0 0 0 / 0.12)");
        await expect(dark).toContain(" / 0.5)");
        await expect(dark).not.toContain("color(srgb 0 0 0 ");
      }
    }
  },
  render: () => <ShadowComparison />,
};

export const NestedInheritance: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Outer dark")).toHaveStyle({ textDecorationLine: "underline" });
    await expect(canvas.getByText("Light preview")).toHaveStyle({ textDecorationLine: "none" });
    await expect(canvas.getByText("Nested dark")).toHaveStyle({ textDecorationLine: "underline" });
    await expect(canvas.getByText("Light again")).toHaveStyle({ textDecorationLine: "none" });
  },
  render: () => (
    <ThemeScopeProvider
      appearance={{ radius: "rounded" }}
      brand="sand"
      className="grid gap-md p-md"
      mode="dark"
    >
      <Sample label="Page · dark sand" />
      <span className="dark:underline">Outer dark</span>
      <ThemeScopeProvider appearance={{ spacing: "compact" }} className="p-md" mode="light">
        <Sample label="Section · inherits sand and radius" />
        <span className="dark:underline">Light preview</span>
        <ThemeScopeProvider mode="dark">
          <span className="dark:underline">Nested dark</span>
          <ThemeScopeProvider mode="light">
            <span className="dark:underline">Light again</span>
          </ThemeScopeProvider>
        </ThemeScopeProvider>
      </ThemeScopeProvider>
    </ThemeScopeProvider>
  ),
};

export const LocalPerspective: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Flat stage")).toHaveStyle({ perspective: "300px" });
    await expect(canvas.getByText("Dramatic stage")).toHaveStyle({ perspective: "1200px" });
    await expect(canvas.getByText("Explicit effect perspective")).toHaveStyle({
      perspective: "800px",
    });
  },
  render: () => (
    <div data-effect-intensity="balanced" data-perspective="flat">
      <div data-tilt-stage>Flat stage</div>
      <div data-perspective="dramatic">
        <div data-tilt-stage>Dramatic stage</div>
        <div data-effect-motion-perspective="800px" data-tilt-stage>
          Explicit effect perspective
        </div>
      </div>
    </div>
  ),
};

function Portal() {
  const [open, setOpen] = useState(false);
  const scope = useThemeScope();
  return (
    <div className="grid gap-s">
      <button
        className="w-fit rounded-md border px-sm py-s"
        onClick={() => setOpen(!open)}
        type="button"
      >
        {open ? "Hide" : "Show"} detached surface
      </button>
      {open &&
        createPortal(
          <div
            {...scope}
            className="fixed right-md bottom-md z-50 rounded-md bg-popover p-md text-popover-foreground"
            data-testid="detached"
          >
            Carries the scope's theme.
          </div>,
          document.body,
        )}
    </div>
  );
}

/** Portal content mounts outside the scope, so spread `useThemeScope()` on it. */
export const PortalAttributes: Story = {
  play: async ({ canvas, userEvent }) => {
    const root = document.documentElement;
    const rootMode = root.getAttribute("data-mode");
    const rootTheme = root.getAttribute("data-theme");
    const trigger = canvas.getByRole("button", { name: "Show detached surface" });
    const reference = canvas.getByText("In-scope surface");
    const sibling = canvas.getByText("Independent light surface");
    const siblingBackground = getComputedStyle(sibling).backgroundColor;
    await userEvent.click(trigger);
    const body = within(document.body);
    const detached = body.getByTestId("detached");
    await expect(detached.parentElement).toBe(document.body);
    await expect(detached).toHaveAttribute("data-mode", "dark");
    await expect(detached).toHaveAttribute("data-theme", "studio");
    await expect(detached).toHaveAttribute("data-radius", "pill");
    await expect(getComputedStyle(detached).backgroundColor).toBe(
      getComputedStyle(reference).backgroundColor,
    );
    await expect(getComputedStyle(detached).borderRadius).toBe(
      getComputedStyle(reference).borderRadius,
    );
    await expect(getComputedStyle(sibling).backgroundColor).toBe(siblingBackground);
    await expect(root.getAttribute("data-mode")).toBe(rootMode);
    await expect(root.getAttribute("data-theme")).toBe(rootTheme);
    await userEvent.click(canvas.getByRole("button", { name: "Hide detached surface" }));
    await expect(body.queryByTestId("detached")).not.toBeInTheDocument();
  },
  render: () => (
    <div className="grid max-w-sm gap-md">
      <ThemeScopeProvider appearance={{ radius: "pill" }} mode="dark">
        <ThemeScopeProvider className="grid gap-md p-md" theme="studio">
          <div className="rounded-md bg-popover p-md text-popover-foreground">In-scope surface</div>
          <Portal />
        </ThemeScopeProvider>
      </ThemeScopeProvider>
      <ThemeScopeProvider isolated>
        <div className="rounded-md bg-popover p-md text-popover-foreground">
          Independent light surface
        </div>
      </ThemeScopeProvider>
    </div>
  ),
};

export const IsolatedPreview: Story = {
  play: async ({ canvas }) => {
    const preview = canvas.getByText("Independent preview").closest("[data-theme]");
    await expect(preview).toHaveAttribute("data-theme", "platform");
    await expect(preview).not.toHaveAttribute("data-brand");
  },
  render: () => (
    <ThemeScopeProvider brand="blue" className="p-md" mode="dark" theme="studio">
      <ThemeScopeProvider className="p-md" isolated>
        <Sample label="Independent preview" theme="platform" />
      </ThemeScopeProvider>
    </ThemeScopeProvider>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <StoryGallery
      stories={{
        Default,
        default: meta,
        IndependentPreviews,
        InterfaceThemes,
        IsolatedPreview,
        PortalAttributes,
        ShadowContrast,
      }}
      wide
    />
  ),
};
