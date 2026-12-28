import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import {
  Select,
  SelectContent,
  SelectField,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./index";

function DensityOptions() {
  return (
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Display density</SelectLabel>
        <SelectItem value="comfortable">Comfortable</SelectItem>
        <SelectItem value="compact">Compact</SelectItem>
        <SelectSeparator />
        <SelectItem disabled value="extra-compact">
          Extra compact
        </SelectItem>
      </SelectGroup>
    </SelectContent>
  );
}

const meta = {
  parameters: { globals: { brand: "default", theme: "platform" }, layout: "centered" },
  tags: ["autodocs"],
  title: "UI/Forms/Select",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Display density">
        <SelectValue placeholder="Select a density" />
      </SelectTrigger>
      <DensityOptions />
    </Select>
  ),
};

export const Selected: Story = {
  render: () => (
    <Select defaultValue="comfortable">
      <SelectTrigger aria-label="Display density">
        <SelectValue placeholder="Select a density" />
      </SelectTrigger>
      <DensityOptions />
    </Select>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-s">
      <Select>
        <SelectTrigger aria-label="Default size">
          <SelectValue placeholder="Select a density" />
        </SelectTrigger>
        <DensityOptions />
      </Select>
      <Select defaultValue="compact">
        <SelectTrigger aria-label="Small size" size="sm">
          <SelectValue placeholder="Select a density" />
        </SelectTrigger>
        <DensityOptions />
      </Select>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Display density" invalid>
        <SelectValue placeholder="Select a density" />
      </SelectTrigger>
      <DensityOptions />
    </Select>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger aria-label="Display density">
        <SelectValue placeholder="Select a density" />
      </SelectTrigger>
      <DensityOptions />
    </Select>
  ),
};

export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Display density" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
  render: () => (
    <Select>
      <SelectTrigger aria-label="Display density">
        <SelectValue placeholder="Select a density" />
      </SelectTrigger>
      <DensityOptions />
    </Select>
  ),
};

export const ScopedPortal: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Display density" });
    const scopedBackground = getComputedStyle(
      canvas.getByTestId("popover-surface"),
    ).backgroundColor;
    const defaultBackground = getComputedStyle(
      canvas.getByTestId("default-surface"),
    ).backgroundColor;
    await expect(scopedBackground).not.toBe(defaultBackground);
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const listbox = await screen.findByRole("listbox");
    await expect(canvasElement.contains(listbox)).toBe(false);
    await expect(getComputedStyle(listbox).backgroundColor).toBe(scopedBackground);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
  render: () => (
    <div className="bg-popover" data-testid="default-surface">
      <ThemeScopeProvider mode="dark" theme="paper">
        <div className="bg-popover p-md" data-testid="popover-surface">
          <Select>
            <SelectTrigger aria-label="Display density">
              <SelectValue placeholder="Select a density" />
            </SelectTrigger>
            <DensityOptions />
          </Select>
        </div>
      </ThemeScopeProvider>
    </div>
  ),
};

export const NarrowLocalized: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("combobox", { name: "Görünüm yoğunluğu" });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "Kompakt" }));
    await expect(trigger).toHaveTextContent("Kompakt");
    // Radix releases pointer events when the closing menu unmounts.
    await waitFor(() => expect(getComputedStyle(trigger).pointerEvents).not.toBe("none"));
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: /uluslararası portfolyo/i }));
    await expect(trigger).toHaveTextContent("Uluslararası portfolyo ve yayın ayarları");
    await waitFor(() => expect(getComputedStyle(trigger).pointerEvents).not.toBe("none"));
  },
  render: () => <LocalizedDensitySelect />,
};

function LocalizedDensitySelect() {
  return (
    <div className="w-49 max-w-full">
      <Select defaultValue="comfortable">
        <SelectTrigger aria-label="Görünüm yoğunluğu" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="comfortable">Uluslararası portfolyo ve yayın ayarları</SelectItem>
          <SelectItem value="compact">Kompakt</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <VariantGallery
      variants={[
        ["Placeholder", <DensitySelect key="Placeholder" label="Display density" />],
        [
          "Selected",
          <DensitySelect
            defaultValue="comfortable"
            key="Selected"
            label="Selected display density"
          />,
        ],
        [
          "Small",
          <DensitySelect
            defaultValue="compact"
            key="Small"
            label="Small display density"
            size="sm"
          />,
        ],
        ["Invalid", <DensitySelect invalid key="Invalid" label="Required display density" />],
        ["Disabled", <DensitySelect disabled key="Disabled" label="Locked display density" />],
        [
          "Long labels at narrow width",
          <LocalizedDensitySelect key="Long labels at narrow width" />,
        ],
      ]}
    />
  ),
};

function DensitySelect({
  defaultValue,
  disabled,
  invalid,
  label,
  size = "default",
}: {
  defaultValue?: string;
  disabled?: boolean;
  invalid?: boolean;
  label: string;
  size?: "default" | "sm";
}) {
  return (
    <Select defaultValue={defaultValue} disabled={disabled}>
      <SelectTrigger aria-label={label} invalid={invalid} size={size}>
        <SelectValue placeholder="Select a density" />
      </SelectTrigger>
      <DensityOptions />
    </Select>
  );
}

function DialogSelect() {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  return (
    <>
      <button onClick={() => dialog?.showModal()} type="button">
        Open filters
      </button>
      <dialog aria-label="Filters" className="m-auto bg-card p-6 text-foreground" ref={setDialog}>
        <Select>
          <SelectTrigger aria-label="Display density">
            <SelectValue placeholder="Choose density" />
          </SelectTrigger>
          <SelectContent container={dialog}>
            <SelectItem value="compact">Compact</SelectItem>
            <SelectItem value="comfortable">Comfortable</SelectItem>
          </SelectContent>
        </Select>
        <button onClick={() => dialog?.close()} type="button">
          Close
        </button>
      </dialog>
    </>
  );
}

export const InsideDialog: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    const dialog = within(canvas.getByRole("dialog"));
    const trigger = dialog.getByRole("combobox");
    await userEvent.click(trigger);
    await userEvent.click(await dialog.findByRole("option", { name: "Compact" }));
    await expect(trigger).toHaveTextContent("Compact");
    const close = await dialog.findByRole("button", { name: "Close" });
    await waitFor(() => expect(getComputedStyle(close).pointerEvents).not.toBe("none"));
    await userEvent.click(close);
    await expect(canvas.queryByRole("dialog")).toBeNull();
  },
  render: () => <DialogSelect />,
};

export const FormField: Story = {
  play: async ({ canvas }) => {
    const field = canvas.getByRole("combobox", { name: "Filter by tag" });
    const form = field.closest("form");
    if (!form) throw new Error("Missing form");
    const choose = async (name: string) => {
      await userEvent.click(field);
      await userEvent.click(await screen.findByRole("option", { name }));
    };
    await choose("Projects");
    await expect(new FormData(form).getAll("tag")).toEqual(["projects"]);
    await waitFor(() => expect(getComputedStyle(field).pointerEvents).not.toBe("none"));
    await choose("All tags");
    await expect(new FormData(form).getAll("tag")).toEqual([""]);
  },
  render: () => (
    <form>
      <SelectField emptyLabel="All tags" label="Filter by tag" name="tag">
        <SelectItem value="projects">Projects</SelectItem>
        <SelectItem value="events">Events</SelectItem>
      </SelectField>
    </form>
  ),
};
