import { type ReactNode, useRef, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { GripVertical } from "lucide-react";
import { expect, waitFor } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { cn } from "../../styles/cn";
import { ScrollProcess, type ScrollProcessStep } from "./index";

const pilot: ScrollProcessStep[] = [
  {
    description: "Choose a starting template or the sections you need.",
    id: "select",
    media: <Preview kind="templates" label="Template and section choices" />,
    title: "Select",
  },
  {
    description: "Put the sections into the order that tells your story.",
    id: "arrange",
    media: <Preview kind="sections" label="Sections moving into place" />,
    title: "Arrange",
  },
  {
    description: "Add your content and apply your brand.",
    id: "make",
    media: <Preview kind="theme" label="Content, colours and typography applied" />,
    title: "Make it yours",
  },
];

function Preview({ label, kind }: { label: string; kind: "templates" | "sections" | "theme" }) {
  return (
    <div
      aria-label={label}
      className="grid h-48 w-full min-w-0 place-items-center rounded-lg border border-border bg-muted/50 p-sm"
      role="img"
    >
      {kind === "templates" ? (
        <div aria-hidden="true" className="flex w-full max-w-sm gap-sm">
          {["h-12", "h-8", "h-16"].map((height, index) => (
            <div
              className={
                index === 0
                  ? "flex-1 rounded-lg border border-primary bg-card p-2"
                  : "flex-1 rounded-lg border border-border bg-card p-2"
              }
              key={height}
            >
              <div className={`mb-3 rounded-sm bg-primary/20 ${height}`} />
              <div className="mb-2 h-1.5 w-2/3 rounded-full bg-foreground/60" />
              <div className="h-1 w-full rounded-full bg-muted-foreground/40" />
            </div>
          ))}
        </div>
      ) : kind === "sections" ? (
        <div aria-hidden="true" className="grid w-full max-w-xs gap-2 text-sm">
          {["Introduction", "Projects", "Contact"].map((title, index) => (
            <div
              className={
                index === 1
                  ? "flex items-center gap-3 rounded-md border border-primary bg-primary/10 px-3 py-2 text-primary"
                  : "flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2"
              }
              key={title}
            >
              <GripVertical className="size-4 shrink-0" />
              {title}
            </div>
          ))}
        </div>
      ) : (
        <div aria-hidden="true" className="flex items-center gap-4">
          <span className="font-serif text-5xl">Aa</span>
          <div className="grid grid-cols-2 gap-1">
            {["bg-primary", "bg-foreground", "bg-muted-foreground", "bg-primary/40"].map(
              (color) => (
                <span className={`size-6 rounded-full ${color}`} key={color} />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const sixSteps: ScrollProcessStep[] = [
  "Choose a template",
  "Add your sections",
  "Arrange the story",
  "Write the copy",
  "Apply your brand",
  "Publish with confidence",
].map((title, index) => ({
  description: `Step copy for ${title.toLowerCase()}.`,
  id: `step-${index}`,
  title,
}));

const meta = {
  args: { label: "How to build a page", steps: pilot },
  component: ScrollProcess,
  id: "ui-effects-scroll-process-scroll-process",
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "UI/Collections/Scroll Process",
} satisfies Meta<typeof ScrollProcess>;

export default meta;
type Story = StoryObj<typeof meta>;

function Prose({ children }: { children: ReactNode }) {
  return <p className="mx-auto max-w-prose text-base text-muted-foreground">{children}</p>;
}

/** The homepage pilot with real page content above and below, so entry, pinning and release are visible. */
export const FullPage: Story = {
  render: (args) => (
    <div className="grid gap-xl px-lg py-xl">
      <Prose>Content before the process. Keep scrolling to see the steps pin and release.</Prose>
      <ScrollProcess {...args} />
      <Prose>
        Content after the process. The section releases and the page continues normally.
      </Prose>
    </div>
  ),
};

const sidebarClass =
  "mx-auto max-w-4xl rounded-xl border border-border bg-card p-sm sm:p-lg [&_[data-slot=scroll-process-step]]:min-h-full [&_[data-slot=scroll-process-step]]:content-center";

export const Sidebar: Story = {
  args: { className: sidebarClass, variant: "sidebar" },
  parameters: { layout: "padded" },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Arrange" });
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(button).toHaveAttribute("aria-current", "step");
    const panel = canvas.getByRole("region", { name: "How to build a page" });
    await waitFor(() => expect(panel.scrollTop).toBeGreaterThan(0));
  },
};

export const Playable: Story = {
  args: { label: "How to build a page" },
  parameters: { layout: "fullscreen" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Arrange" }));
    await expect(
      canvas.getByText("Put the sections into the order that tells your story."),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Arrange" })).toHaveAttribute(
      "aria-current",
      "step",
    );
  },
};

export const ControlledStep: Story = {
  play: async ({ canvas, userEvent }) => {
    const navigator = canvas.getByRole("navigation");
    await userEvent.click(canvas.getByRole("button", { name: "Select last step" }));
    await expect(canvas.getByRole("button", { current: "step" })).toHaveTextContent(
      "Make it yours",
    );
    const orbit = navigator.querySelector<HTMLElement>('[data-slot="scroll-process-orbit"]');
    // The browser rounds the requested scroll offset to a device pixel.
    await waitFor(() => {
      const degrees = orbit?.style.transform.match(/rotate\((-?[\d.]+)deg\)/)?.[1];
      expect(Number(degrees)).toBeCloseTo(-80, 1);
    });
  },
  render: function ControlledStepDemo(args) {
    const ref = useRef<HTMLDivElement>(null);
    const [step, setStep] = useState(0);
    return (
      <div className="grid gap-md">
        <Button className="justify-self-start" onClick={() => setStep(args.steps.length - 1)}>
          Select last step
        </Button>
        <div className="h-125 overflow-y-auto" ref={ref}>
          <ScrollProcess {...args} container={ref} onStepChange={setStep} step={step} />
        </div>
      </div>
    );
  },
};

export const ContinuousOrbit: Story = {
  args: { variant: "continuous-orbit" },
};

export const TwoSteps: Story = { args: { steps: pilot.slice(0, 2) } };

export const SixSteps: Story = { args: { steps: sixSteps } };

export const LongText: Story = {
  args: {
    steps: pilot.map((step) => ({
      ...step,
      description: `${step.description} `.repeat(12),
      title: `${step.title} with a long heading that wraps onto a second line`,
    })),
  },
};

export const MissingMedia: Story = {
  args: {
    steps: pilot.map((step, index) => ({
      ...step,
      media:
        index === 1 ? (
          <div className="rounded-lg border border-dashed border-border p-md text-sm text-muted-foreground">
            Preview unavailable. The step text still explains the action.
          </div>
        ) : undefined,
    })),
  },
};

export const SingleStep: Story = { args: { steps: pilot.slice(0, 1) } };

export const Empty: Story = { args: { steps: [] } };

export const Reordered: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Arrange" }));
    await userEvent.click(canvas.getByRole("button", { name: "Move first step to end" }));
    await expect(canvas.getByRole("button", { name: "Arrange" })).toHaveAttribute(
      "aria-current",
      "step",
    );
    await expect(canvas.getByText("Step 1 of 3")).toBeInTheDocument();
  },
  render: function ReorderDemo(args) {
    const [steps, setSteps] = useState(args.steps);
    return (
      <div className="grid gap-md">
        <Button
          className="justify-self-start"
          onClick={() => setSteps((items) => [...items.slice(1), ...items.slice(0, 1)])}
        >
          Move first step to end
        </Button>
        <ScrollProcess {...args} steps={steps} />
      </div>
    );
  },
};

/** A preview inside its own scrolling box, the way a builder preview hosts the section. */
function NestedPreview({ label, steps }: { label: string; steps: ScrollProcessStep[] }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      className="relative h-150 overflow-y-auto rounded-lg border border-border bg-background p-lg text-foreground"
      data-testid={label}
      ref={ref}
    >
      <Prose>Content above the nested process.</Prose>
      <ScrollProcess container={ref} label={label} steps={steps} />
      <Prose>Content below the nested process.</Prose>
    </div>
  );
}

export const NestedScrollRoot: Story = {
  render: () => <NestedPreview label="Nested process" steps={pilot} />,
};

/** Two previews on one page; each scrolls its own root and keeps its own selection. */
export const TwoNestedPreviews: Story = {
  play: async ({ canvas }) => {
    const first = canvas.getByTestId("First process");
    const second = canvas.getByTestId("Second process");
    first.scrollTop = first.scrollHeight;
    await waitFor(() =>
      expect(first.querySelector('[aria-current="step"]')).toHaveTextContent("Make it yours"),
    );
    await expect(second.scrollTop).toBe(0);
    await expect(second.querySelector('[aria-current="step"]')).toHaveTextContent("Select");
    first.scrollTop = 0;
    await waitFor(() =>
      expect(first.querySelector('[aria-current="step"]')).toHaveTextContent("Select"),
    );
  },
  render: () => (
    <div className="grid gap-lg">
      <NestedPreview label="First process" steps={pilot} />
      <NestedPreview label="Second process" steps={pilot.slice(0, 2)} />
    </div>
  ),
};

function OrbitPreview({ continuous = false }: { continuous?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const label = continuous ? "Continuous orbit" : "Orbit";
  return (
    <section
      aria-label={`${label} preview`}
      className="relative rounded-xl border border-border bg-card has-data-[mode=pinned]:h-104 has-data-[mode=pinned]:overflow-y-auto has-data-[mode=static]:py-sm"
      ref={ref}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard visitors can scroll the preview independently.
      tabIndex={0}
    >
      <ScrollProcess
        className={cn(
          "px-sm sm:px-lg **:data-[slot=scroll-process-step]:grid **:data-[slot=scroll-process-step]:content-center",
          "**:data-[slot=scroll-process-orbit]:rounded-full **:data-[slot=scroll-process-orbit]:ring-1 **:data-[slot=scroll-process-orbit]:ring-primary/30",
          "[&_nav_button]:bg-card [&_nav_button]:ring-1 [&_nav_button]:ring-border",
          "[&_nav_button[aria-current=step]]:bg-accent [&_nav_button[aria-current=step]]:pe-4 [&_nav_button[aria-current=step]]:ring-primary/60",
        )}
        container={ref}
        label={label}
        steps={pilot}
        variant={continuous ? "continuous-orbit" : "orbit"}
      />
    </section>
  );
}

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  play: async ({ canvas }) => {
    const orbit = canvas.getByRole("region", { name: "Orbit preview" });
    const continuous = canvas.getByRole("region", { name: "Continuous orbit preview" });
    await expect(canvas.getByRole("navigation", { name: "Sidebar" })).toBeVisible();
    if (!orbit.querySelector('[data-mode="pinned"]')) {
      await expect(orbit.querySelector("ol")).toBeVisible();
      return;
    }
    orbit.scrollTop = orbit.scrollHeight;
    await waitFor(() =>
      expect(orbit.querySelector('[aria-current="step"]')).toHaveTextContent("Make it yours"),
    );
    await expect(continuous.scrollTop).toBe(0);
    orbit.scrollTop = 0;
  },
  render: () => (
    <div className="mx-auto max-w-4xl">
      <VariantGallery
        variants={[
          ["Orbit", <OrbitPreview key="orbit" />],
          ["Continuous orbit", <OrbitPreview continuous key="continuous" />],
          [
            "Sidebar",
            <ScrollProcess
              className={sidebarClass}
              key="sidebar"
              label="Sidebar"
              steps={pilot}
              variant="sidebar"
            />,
          ],
          [
            "Static list",
            <ScrollProcess key="static" label="Static list" pinnedQuery="not all" steps={pilot} />,
          ],
        ]}
        wide
      />
    </div>
  ),
};
