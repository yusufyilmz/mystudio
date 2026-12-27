import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { StoryGallery } from "../../__mocks__/StoryGallery";
import { Button } from "../../actions/button";
import { Badge } from "../../feedback/badge";
import { PageBanner } from "./PageBanner";

const meta = {
  component: PageBanner,
  title: "UI/Blocks/Page Banner",
} satisfies Meta<typeof PageBanner>;

export default meta;

export const Workspace: StoryObj<typeof meta> = {
  args: {
    actions: <Button href="/studio/sites">Open sites</Button>,
    description: "Manage your site pages and published settings.",
    eyebrow: "Studio",
    title: "Your workspace",
  },
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1, name: "Your workspace" });
    await expect(title.closest("header")).toHaveAttribute("data-page-heading", "landing");
  },
};

export const Sticky: StoryObj<typeof meta> = {
  args: { ...Workspace.args, sticky: true },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("article");
    const viewport = banner.parentElement;
    if (!viewport) throw new Error("Missing scroll container");
    const top = banner.getBoundingClientRect().top;
    viewport.scrollTop = 120;
    await expect(viewport.scrollTop).toBeGreaterThan(0);
    await expect(banner.getBoundingClientRect().top).toBeCloseTo(top);
    viewport.scrollTop = 0;
  },
  render: (args) => (
    <div className="h-96 overflow-y-auto">
      <PageBanner {...args} />
      {["Sites", "Pages", "Domains", "Publishing"].map((label) => (
        <section className="min-h-40 border-b border-border p-md" key={label}>
          <h2 className="font-semibold">{label}</h2>
        </section>
      ))}
    </div>
  ),
};

export const Highlight: StoryObj<typeof meta> = {
  args: {
    cardProps: { asChild: true },
    headerProps: {
      actions: (
        <Button effect="aurora" hoverEffect="sweep" href="#order" size="lg">
          Review order
        </Button>
      ),
      breadcrumb: <Badge variant="secondary">Auction won</Badge>,
      children: (
        <>
          <p className="font-medium wrap-anywhere">Field Notes, signed print</p>
          <p className="text-muted-foreground">Confirm your delivery address before checkout.</p>
        </>
      ),
      heading: { eyebrow: "Next step", title: "Complete your purchase" },
    },
    media: (
      // biome-ignore lint/performance/noImgElement: same-origin Storybook artwork
      <img
        alt="Field Notes print"
        className="aspect-[256/280] w-full max-w-64 rounded-xl border border-accent object-cover"
        height={280}
        src="./masonry/field-notes.svg"
        width={256}
      />
    ),
    variant: "highlight",
  },
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Complete your purchase" });
    const title = canvas.getByRole("heading", { level: 2, name: "Complete your purchase" });
    await expect(title.closest("header")).toHaveAttribute("data-page-heading", "landing");
    await expect(region).toContainElement(canvas.getByRole("img", { name: "Field Notes print" }));
    await expect(canvas.getByRole("link", { name: "Review order" })).toHaveAttribute(
      "href",
      "#order",
    );
  },
};

export const EmptyHighlight: StoryObj<typeof meta> = {
  args: {
    actions: (
      <Button href="#auctions" size="lg">
        Explore auctions
      </Button>
    ),
    cardProps: { asChild: true },
    description: "When you win an auction, your order will appear here.",
    eyebrow: "Next step",
    title: "Find your first print",
    variant: "highlight",
  },
};

export const AllVariants: StoryObj = {
  render: () => (
    <StoryGallery stories={{ default: meta, EmptyHighlight, Highlight, Sticky, Workspace }} wide />
  ),
};
