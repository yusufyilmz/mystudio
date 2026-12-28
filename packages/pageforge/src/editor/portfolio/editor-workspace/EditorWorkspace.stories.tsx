import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { profile } from "@internal/types";
import { ProfileFields } from "@mystudio/ui/cv-fields";
import { EditorWorkspace } from "@mystudio/ui/editor-workspace";

import { DraftPreviewPane } from "./DraftPreviewPane";

const meta = {
  component: EditorWorkspace,
  parameters: { layout: "fullscreen" },
  title: "PageForge/Portfolio/Editor Workspace",
} satisfies Meta<typeof EditorWorkspace>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Profile: Story = {
  args: {
    active: "Profile",
    children: null,
    groups: [
      { items: ["Profile", "Experience", "Projects"], label: "Content" },
      { items: ["Publishing"], label: "Settings" },
    ],
    onNavigate: () => undefined,
    preview: null,
    username: "fictional-owner",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }));
    const title = canvas.getByRole("textbox", { name: "Professional title" });
    await userEvent.clear(title);
    await userEvent.type(title, "Studio designer");
    await userEvent.click(canvas.getByRole("button", { name: "Done editing" }));
    await userEvent.click(canvas.getByRole("button", { name: "CV" }));
    await expect(canvas.getByRole("article", { name: "CV content preview" })).toHaveTextContent(
      "Studio designer",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Website" }));
  },
  render: function Render(args) {
    const [active, setActive] = useState(args.active);
    const [draft, setDraft] = useState(profile);
    return (
      <div className="studio max-w-290 p-[var(--studio-top,36px)_40px_var(--studio-bottom,80px)] m-auto max-[767px]:p-[var(--studio-top,20px)_18px_var(--studio-bottom,50px)] [&.studio-editor]:max-w-none p-[0_32px_96px_0] max-[767px]:[&.studio-editor]:p-[20px_16px_104px] [--studio-bottom:0px] studio-editor [&_.editor-workspace-body]:pt-8 md:[&_.editor-workspace-body]:pl-(--editor-sidebar-gap,16px) max-[767px]:[&_.editor-workspace-body]:pt-0 [&_>_.editor-companion[data-placement='floating']]:[--agent-launcher-size:clamp(3.75rem,8vw,5.25rem)] min-h-svh bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_4%,transparent),transparent_50%),var(--background)]">
        <EditorWorkspace
          {...args}
          active={active}
          onNavigate={setActive}
          preview={
            <DraftPreviewPane downloadHref="#" profile={draft}>
              <p>Private website preview</p>
            </DraftPreviewPane>
          }
        >
          <ProfileFields
            onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}
            value={draft}
          />
        </EditorWorkspace>
      </div>
    );
  },
};
