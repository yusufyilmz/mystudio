import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Eye, FilePenLine, Plus, Save } from "lucide-react";
import { expect, fn } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { Button } from "../button";
import { Toolbar, ToolbarItem } from "./Toolbar";
import {
  type EditorSaveStatus,
  editorSaveStatuses,
  type PreviewAppearance,
  type PreviewDevice,
  type PreviewZoom,
  type ToolbarDefaultProps,
  type ToolbarEditorProps,
  type ToolbarPreviewProps,
} from "./types";

const savePage = fn();
const actions = [
  { icon: <Plus aria-hidden />, id: "add", label: "Add page", onClick: fn() },
  {
    icon: <Save aria-hidden />,
    id: "save",
    label: "Save page",
    onClick: savePage,
  },
  { icon: <Eye aria-hidden />, id: "preview", label: "Preview", onClick: fn() },
] as const;
const pageActions = {
  actions,
  "aria-label": "Page actions",
  icon: <FilePenLine aria-hidden className="text-muted-foreground" />,
  label: "Olive Kitchen",
} satisfies ToolbarDefaultProps;

const meta = {
  component: Toolbar,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Actions/Toolbar",
} satisfies Meta<typeof Toolbar>;

export default meta;
type ActionsStory = StoryObj<ToolbarDefaultProps>;
type EditorStory = StoryObj<ToolbarEditorProps>;
type PreviewStory = StoryObj<ToolbarPreviewProps>;

const noop = () => {};
const editor = {
  onAddPage: noop,
  onHome: noop,
  onMenu: noop,
  onPreview: noop,
  onSave: noop,
  pageName: "Olive Kitchen",
  status: "draft",
  variant: "editor",
} satisfies ToolbarEditorProps;
const preview = {
  appearance: "light",
  device: "desktop",
  onAppearanceChange: noop,
  onDeviceChange: noop,
  variant: "preview",
} satisfies ToolbarPreviewProps;

export const Default: ActionsStory = {
  args: pageActions,
  play: async ({ canvas, userEvent }) => {
    const save = canvas.getByRole("button", { name: "Save page" });
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Add page" })).toHaveFocus();
    await userEvent.tab();
    await expect(save).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(savePage).toHaveBeenCalledOnce();
  },
};

export const WithTabs: ActionsStory = {
  args: {
    ...pageActions,
    separator: true,
    tabs: [
      { id: "home", label: "Home" },
      { id: "menu", label: "Menu" },
      { id: "contact", label: "Contact" },
    ],
    tabsLabel: "Pages",
  },
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole("button", { name: "Menu" });
    const pages = canvas.getByRole("navigation", { name: "Pages" });
    await expect(pages.previousElementSibling?.tagName).toBe("HR");
    await expect(pages.getBoundingClientRect().top).toBeGreaterThan(
      canvas.getByRole("button", { name: "Save page" }).getBoundingClientRect().bottom,
    );
    await userEvent.click(menu);
    await expect(menu).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("button", { name: "Home" })).not.toHaveAttribute("aria-current");
  },
  render: (args) => {
    const [current, setCurrent] = useState("home");
    return (
      <Toolbar
        {...args}
        tabs={args.tabs?.map((tab) => ({
          ...tab,
          current: current === tab.id,
          onClick: () => setCurrent(tab.id),
        }))}
      />
    );
  },
};

export const Wrapping: ActionsStory = {
  args: {
    ...pageActions,
    className: "max-w-3xs",
    label: "Ressources et paramètres de publication du site",
  },
};

export const Stacked: ActionsStory = {
  args: { "aria-label": "Site links", className: "max-w-3xs", layout: "stacked" },
  render: (args) => (
    <Toolbar {...args}>
      <ToolbarItem aria-current="page" href="#home">
        Home
      </ToolbarItem>
      <ToolbarItem href="#menu">Menu</ToolbarItem>
    </Toolbar>
  ),
};

export const Editor: EditorStory = {
  args: editor,
  argTypes: {
    size: { control: "inline-radio", options: ["auto", "compact", "wide"] },
    status: { control: "select", options: [...editorSaveStatuses] },
  },
};

export const Compact: EditorStory = { args: { ...editor, size: "compact" } };

export const NarrowTranslatedTitle: EditorStory = {
  args: {
    ...editor,
    pageName: "Ressources et paramètres de publication du site",
    size: "compact",
    status: "failed",
  },
  render: (args) => (
    <div className="w-full max-w-[320px]">
      <Toolbar {...args} />
    </div>
  ),
};

export const Wide: EditorStory = { args: { ...editor, size: "wide" } };

export const Statuses: EditorStory = {
  args: editor,
  render: (args) => (
    <div className="grid gap-s">
      {editorSaveStatuses.map((status) => (
        <Toolbar {...args} key={status} showPages={false} status={status} />
      ))}
    </div>
  ),
};

export const WithoutPages: EditorStory = { args: { ...editor, showPages: false } };

export const SavingWithoutAnimation: EditorStory = {
  args: { ...editor, status: "saving" },
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Saving…");
    const spinner = status.querySelector("svg");
    if (!spinner) throw new Error("Missing toolbar saving indicator");
    await expect(getComputedStyle(spinner).animationDuration).toBe("0s");
  },
  render: (args) => (
    <ThemeScopeProvider appearance={{ animation: "none" }}>
      <Toolbar {...args} />
    </ThemeScopeProvider>
  ),
};

const reviewStatuses = ["unsaved", "saving", "saved", "failed", "stale"] as const;

function PageExample(props: ToolbarEditorProps) {
  const [count, setCount] = useState(3);
  const [current, setCurrent] = useState(1);
  return (
    <Toolbar
      {...props}
      onAddPage={() => {
        setCount(count + 1);
        setCurrent(count + 1);
      }}
      pages={Array.from({ length: count }, (_, index) => {
        const number = index + 1;
        return {
          current: current === number,
          id: String(number),
          label: `Page ${number}`,
          onClick: () => setCurrent(number),
        };
      })}
    />
  );
}

export const PageNavigation: EditorStory = {
  args: editor,
  play: async ({ canvas, userEvent }) => {
    const second = canvas.getByRole("button", { name: "Page 2" });
    second.focus();
    await userEvent.keyboard("{Enter}");
    await expect(second).toHaveAttribute("aria-current", "page");
    await expect(second).toHaveFocus();
    await expect(getComputedStyle(second).backgroundImage).toContain("linear-gradient");
    await userEvent.click(canvas.getByRole("button", { name: "Add page" }));
    await expect(canvas.getByRole("button", { name: "Page 4" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(second).not.toHaveAttribute("aria-current");
    await expect(getComputedStyle(second).backgroundImage).toBe("none");
  },
  render: (args) => <PageExample {...args} />,
};

export const ReviewedSaveStates: EditorStory = {
  args: editor,
  render: (args) => (
    <div className="flex flex-wrap gap-lg">
      {(["light", "dark"] as const).map((mode) => (
        <ThemeScopeProvider
          className="grid w-full max-w-110 gap-md rounded-lg border p-s sm:p-4"
          key={mode}
          mode={mode}
        >
          <h2 className="text-lg font-semibold capitalize">Save states · {mode}</h2>
          {reviewStatuses.map((status) => (
            <PageExample
              {...args}
              key={status}
              pagesLabel={`Pages · ${mode} · ${status}`}
              size="compact"
              status={status}
            />
          ))}
        </ThemeScopeProvider>
      ))}
    </div>
  ),
};

function SaveLifecycleExample(props: ToolbarEditorProps) {
  const [status, setStatus] = useState<EditorSaveStatus>("unsaved");

  return (
    <div className="grid w-full max-w-93.75 gap-sm">
      <Toolbar {...props} onSave={() => setStatus("saving")} status={status} />
      {status === "saving" && (
        <fieldset
          aria-label="Simulated save outcomes"
          className="m-0 flex flex-wrap gap-s border-0 p-0"
        >
          <Button onClick={() => setStatus("saved")} size="sm" variant="outline">
            Succeed
          </Button>
          <Button onClick={() => setStatus("failed")} size="sm" variant="outline">
            Fail
          </Button>
        </fieldset>
      )}
      {status === "saved" && (
        <Button className="w-fit" onClick={() => setStatus("unsaved")} size="sm" variant="outline">
          Edit again
        </Button>
      )}
    </div>
  );
}

export const SaveLifecycle: EditorStory = {
  args: { ...editor, size: "compact" },
  play: async ({ canvas, userEvent }) => {
    const save = () => canvas.getByRole("button", { name: "Save page" });
    const status = canvas.getByRole("status");
    await expect(status).toHaveAttribute("title", "Unsaved changes");
    await userEvent.click(save());
    await expect(status).toHaveTextContent("Saving…");
    await expect(canvas.getByRole("button", { name: "Saving…" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Fail" }));
    await expect(status).toHaveTextContent("Save failed");
    await userEvent.click(canvas.getByRole("button", { name: "Retry save" }));
    await expect(status).toHaveTextContent("Saving…");
    await userEvent.click(canvas.getByRole("button", { name: "Succeed" }));
    await expect(status).toHaveTextContent("All changes saved");
    await expect(status).toHaveAttribute("title", "All changes saved");
    await expect(save()).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Edit again" }));
    await expect(status).toHaveTextContent("Unsaved changes");
    await expect(save()).toBeEnabled();
  },
  render: (args) => <SaveLifecycleExample {...args} />,
};

export const Preview: PreviewStory = { args: preview };

export const Dark: PreviewStory = { args: { ...preview, appearance: "dark" } };

export const Phone: PreviewStory = { args: { ...preview, device: "phone" } };

export const NarrowTranslatedLabels: PreviewStory = {
  args: {
    ...preview,
    appearance: "dark",
    device: "phone",
    labels: {
      dark: "Thème sombre",
      desktop: "Ordinateur",
      light: "Thème clair",
      phone: "Téléphone",
    },
  },
  render: (args) => (
    <div className="w-full max-w-[320px]">
      <Toolbar {...args} />
    </div>
  ),
};

export const Interactive: PreviewStory = {
  args: preview,
  play: async ({ canvas, userEvent }) => {
    const phone = canvas.getByRole("button", { name: "Phone" });
    const dark = canvas.getByRole("button", { name: "Dark" });
    await userEvent.click(phone);
    await userEvent.click(dark);
    const zoom = canvas.getByRole("button", { name: "75%" });
    zoom.focus();
    await userEvent.keyboard("{Enter}");
    await expect(zoom).toHaveFocus();
    await expect(zoom).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "Fit" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(phone).toHaveAttribute("aria-pressed", "true");
    await expect(dark).toHaveAttribute("aria-pressed", "true");
    for (const choice of [phone, zoom, dark]) {
      await expect(getComputedStyle(choice).backgroundImage).toContain("linear-gradient");
    }
    await expect(
      getComputedStyle(canvas.getByRole("button", { name: "Fit" })).backgroundImage,
    ).toBe("none");
  },
  render: () => {
    const [zoom, setZoom] = useState<PreviewZoom>("fit");
    const [device, setDevice] = useState<PreviewDevice>("desktop");
    const [appearance, setAppearance] = useState<PreviewAppearance>("light");
    return (
      <Toolbar
        appearance={appearance}
        device={device}
        onAppearanceChange={setAppearance}
        onDeviceChange={setDevice}
        onZoomChange={setZoom}
        variant="preview"
        zoom={zoom}
      />
    );
  },
};

export const AllVariants: StoryObj<typeof meta> = {
  parameters: { layout: "padded" },
  render: () => (
    <VariantGallery
      variants={[
        ["Text and icon", <Toolbar {...pageActions} key="both" />],
        ["Text only", <Toolbar actions={actions} key="text" label="Olive Kitchen" />],
        [
          "Icon only",
          <Toolbar
            actions={actions}
            aria-label="Page actions"
            icon={pageActions.icon}
            key="icon"
          />,
        ],
        [
          "With tabs",
          <Toolbar
            {...pageActions}
            key="tabs"
            separator
            tabs={[
              { current: true, id: "home", label: "Home", onClick: noop },
              { id: "menu", label: "Menu", onClick: noop },
            ]}
            tabsLabel="Pages"
          />,
        ],
        ["Editor", <Toolbar {...editor} key="editor" />],
        ["Preview", <Toolbar {...preview} key="preview" />],
      ]}
    />
  ),
};
