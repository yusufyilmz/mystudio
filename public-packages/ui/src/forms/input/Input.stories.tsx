import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search } from "lucide-react";
import { expect, fn } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Input } from "./index";

const meta = {
  args: { "aria-label": "Project name", placeholder: "Project name" },
  component: Input,
  parameters: { globals: { brand: "default", theme: "platform" }, layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Forms/Input",
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="w-[310px]">
        <Story />
      </div>
    ),
  ],
};

export const LeadingIcon: Story = {
  args: { "aria-label": "Find a project", icon: <Search />, placeholder: "Find a project" },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Find a project" });
    await expect(field).toHaveClass("shadow-md");
    await userEvent.type(field, "Services");
    await expect(field).toHaveFocus();
    await expect(field).toHaveValue("Services");
  },
};

export const Textarea: Story = {
  args: {
    "aria-label": "Project description",
    onChange: fn(),
    placeholder: "Describe your project",
    rows: 3,
    textarea: true,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-[600px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Project description" });
    const height = field.clientHeight;
    const { lineHeight, paddingBottom, paddingTop } = getComputedStyle(field);
    const contentHeight = height - Number.parseFloat(paddingTop) - Number.parseFloat(paddingBottom);
    await expect(contentHeight).toBeCloseTo(3 * Number.parseFloat(lineHeight), 0);

    await userEvent.type(field, "Project goals{Enter}Delivery details{Enter}Schedule{Enter}Notes");
    await expect(field).toHaveValue("Project goals\nDelivery details\nSchedule\nNotes");
    await expect(field.clientHeight).toBe(height);
    await expect(field.scrollHeight).toBeGreaterThan(height);
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const Labelled: Story = {
  args: {
    "aria-label": undefined,
    helperText: "Choose a unique project name.",
    label: "Project name",
    onChange: fn(),
    required: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Project name" });
    await expect(field).toBeRequired();
    await expect(field).toHaveAccessibleDescription("Choose a unique project name.");
    await userEvent.click(canvas.getByText("Project name"));
    await expect(field).toHaveFocus();
    await userEvent.type(field, "DevHub");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const FormDescription: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Project name" })).toHaveAccessibleDescription(
      "Visible on your public site. Choose a unique project name.",
    );
  },
  render: () => (
    <>
      <p id="project-visibility">Visible on your public site.</p>
      <Input
        aria-describedby="project-visibility"
        helperText="Choose a unique project name."
        label="Project name"
      />
    </>
  ),
};

export const Multiline: Story = {
  args: {
    "aria-label": undefined,
    label: "Description",
    placeholder: "Describe your project",
    textarea: true,
  },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Description" });
    const height = field.clientHeight;
    await userEvent.type(field, "First line{Enter}Second line");
    await expect(field.clientHeight).toBeGreaterThan(height);
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="grid w-[310px] gap-s">
      <Input {...args} />
      <Input {...args} defaultValue="Project name" />
      <Input {...args} aria-invalid defaultValue="Untitled project" />
      <Input {...args} disabled />
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="grid w-[310px] gap-s">
      <Input {...args} />
      <Input {...args} density="comfortable" />
      <Input {...args} size="lg" />
    </div>
  ),
};

const inputSizes = [
  { density: "compact", label: "Compact", size: "md" },
  { density: "comfortable", label: "Comfortable", size: "md" },
  { density: "compact", label: "Portfolio", size: "lg" },
] as const;

export const SizeStates: Story = {
  play: async ({ canvas, userEvent }) => {
    for (const { label } of inputSizes) {
      const field = canvas.getByRole("textbox", { name: `${label} focus example` });
      canvas.getByRole("textbox", { name: `${label} filled` }).focus();
      await userEvent.tab();
      await expect(field).toHaveFocus();
      await expect(canvas.getByRole("textbox", { name: `${label} disabled` })).toBeDisabled();
    }
  },
  render: () => (
    <div className="grid max-w-5xl gap-md md:grid-cols-3">
      {inputSizes.map(({ label, ...size }) => (
        <fieldset className="grid min-w-0 gap-s" key={label}>
          <legend className="text-sm font-medium">{label}</legend>
          <Input {...size} aria-label={`${label} empty`} placeholder="Project name" />
          <Input {...size} aria-label={`${label} filled`} defaultValue="DevHub" />
          <Input {...size} aria-label={`${label} focus example`} defaultValue="Portfolio" />
          <Input {...size} aria-invalid aria-label={`${label} invalid`} defaultValue="Untitled" />
          <Input {...size} aria-label={`${label} disabled`} disabled placeholder="Unavailable" />
        </fieldset>
      ))}
    </div>
  ),
};

export const Invalid: Story = {
  args: {
    "aria-label": undefined,
    defaultValue: "Untitled project",
    error: "Project name is already in use.",
    helperText: "Choose a unique project name.",
    label: "Project name",
  },
  decorators: [
    (Story) => (
      <div className="w-[310px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: "Project name" });
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription("Project name is already in use.");
    await expect(canvas.getByRole("alert")).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  decorators: [
    (Story) => (
      <div className="w-[310px]">
        <Story />
      </div>
    ),
  ],
};

export const Interaction: Story = {
  args: { onChange: fn() },
  decorators: [
    (Story) => (
      <div className="w-[310px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Project name" });
    await userEvent.click(field);
    await expect(field).toHaveFocus();
    await userEvent.type(field, "DevHub");
    await expect(field).toHaveValue("DevHub");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const AllVariants: Story = {
  render: () => (
    <VariantGallery
      variants={inputSizes.map(({ label, ...size }) => [
        label,
        <div className="grid gap-s" key={label}>
          <Input {...size} aria-label={`${label} empty`} placeholder="Project name" />
          <Input {...size} aria-label={`${label} filled`} defaultValue="DevHub" />
          <Input
            {...size}
            defaultValue="Untitled"
            error="Name already in use."
            label="Project name"
            required
          />
          <Input {...size} aria-label={`${label} disabled`} disabled placeholder="Unavailable" />
          <Input {...size} aria-label={`${label} icon`} icon={<Search />} />
          <Input {...size} aria-label={`${label} icon end`} icon={<Search />} iconPosition="end" />
          <Input
            {...size}
            helperText="Visible on your public site."
            label="Description"
            placeholder="Describe your project"
            textarea
          />
          <Input
            {...size}
            defaultValue="A portfolio for independent designers."
            label="Notes"
            rows={3}
            textarea
          />
          <Input
            {...size}
            defaultValue="Too short"
            error="Add a longer summary."
            label="Summary"
            textarea
          />
          <Input
            {...size}
            aria-label="Archived description"
            disabled
            placeholder="Archived"
            textarea
          />
        </div>,
      ])}
    />
  ),
};
