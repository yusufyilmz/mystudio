import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderOpen, Mail } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "../../actions/button";
import { PageFrame } from "../page-shell/PageLayout";
import { ViewState } from "./ViewState";

const inboxTitle = "Check your inbox";
const meta = {
  args: {
    actions: <Button href="#resend">Resend email</Button>,
    description: "Follow the link in your email to finish signing in.",
    effect: "aurora",
    eyebrow: "One last step",
    icon: <Mail />,
    title: inboxTitle,
    type: "glass",
  },
  component: ViewState,
  parameters: { layout: "fullscreen", pageCanvas: true },
  tags: ["autodocs"],
  title: "UI/Layout/Page Variants/View State",
} satisfies Meta<typeof ViewState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const card = canvas.getByRole("article");
    await expect(card).toHaveAttribute("data-type", "glass");
    await expect(card).toHaveAttribute("data-effect", "aurora");
    await expect(card).toHaveAttribute("data-interaction", "static");
    await expect(canvas.getByRole("region").clientHeight).toBe(
      canvas.getByRole("main").clientHeight,
    );
  },
  render: (args) => (
    <PageFrame>
      <ViewState {...args} />
    </PageFrame>
  ),
};

export const Loading: Story = {
  args: {
    description: "Fetching your latest work.",
    eyebrow: undefined,
    layout: "stack",
    loading: true,
    title: "Loading projects",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading projects");
    await expect(canvas.queryByRole("link")).toBeNull();
  },
};

export const Inline: Story = {
  args: { effect: "none", eyebrow: undefined, layout: "inline", level: 2, type: "subtle" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 2 })).toBeVisible();
  },
};

export const Stack = {
  args: {
    actions: <Button>Add project</Button>,
    description: "Add a project to start your portfolio.",
    effect: "none",
    eyebrow: undefined,
    icon: <FolderOpen />,
    layout: "stack",
    title: "No projects yet",
    type: "ghost",
  } as const,
  parameters: {
    design: {
      type: "figma",
      url: "https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O?node-id=232-3906",
    },
    layout: "padded",
  },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 3 });
    const button = canvas.getByRole("button", { name: "Add project" });
    const title = heading.getBoundingClientRect();
    const action = button.getBoundingClientRect();
    await expect(action.top).toBeGreaterThan(title.bottom);
    await expect(action.left).toBeCloseTo(title.left, 0);
    await expect(canvas.getByRole("article")).toHaveAttribute("data-type", "ghost");
  },
} satisfies Story;

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid gap-lg md:grid-cols-2">
      <ViewState layout="stack" title="No projects yet" type="ghost" />
      <ViewState {...Stack.args} actions={undefined} icon={undefined} />
      <ViewState {...Stack.args} actions={undefined} />
      <ViewState {...Stack.args} />
      <ViewState {...args} layout="panel" />
      <ViewState
        {...args}
        effect="none"
        headingRole="centered-page"
        layout="panel"
        type="elevated"
      />
      <ViewState {...args} className="md:col-span-2" effect="none" layout="inline" type="subtle" />
      <ViewState
        {...args}
        className="md:col-span-2"
        effect="none"
        headingRole="cinematic"
        layout="page"
        type="ghost"
      />
    </div>
  ),
};
