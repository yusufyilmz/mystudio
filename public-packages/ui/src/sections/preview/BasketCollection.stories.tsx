import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { BasketCollection } from "./BasketCollection";
import { basketLabels as labels } from "./preview.fixtures";

const checkout = {
  fields: <p>Collect and pay at the studio.</p>,
  onRequestPayment: fn(),
  pending: false,
  summary: <p>Wobble cup · €18</p>,
};
const meta = {
  args: { entries: [{ content: <p>Sample order · €18</p>, id: "sample" }], label: "Bag", labels },
  component: BasketCollection,
  title: "UI/Sections/Preview/Basket Collection",
} satisfies Meta<typeof BasketCollection>;
export default meta;
type Story = StoryObj<typeof meta>;

const PublishedSampleExample: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
};
const HostCheckout: Story = {
  args: { checkout },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.queryByText(/Sample order/)).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.checkout?.onRequestPayment).toHaveBeenCalledWith();
  },
};
const Pending: Story = {
  args: {
    checkout: { ...checkout, pending: true },
    labels: { ...labels, payment: "Ödeme", pending: "Lütfen bekleyin…", summary: "Sipariş özeti" },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
};
const Empty: Story = {
  args: { entries: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

export const PublishedSample: Story = {
  ...SectionStoryGallery(meta, [
    ["Published Sample", PublishedSampleExample],
    ["Host Checkout", HostCheckout],
    ["Pending", Pending],
    ["Empty", Empty],
  ]),
  name: "All variants",
};
