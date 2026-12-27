import type { Meta, StoryObj } from "@storybook/react-vite";
import { Lock } from "lucide-react";
import { expect, fn } from "storybook/test";

import { Button } from "../../actions/button";
import { Background } from "../background";
import { PageFrame, PageLayout } from "../page-shell/PageLayout";
import { PageState, type PageStateVariant } from "./PageState";

const retry = fn();
const meta = {
  args: { variant: "not-found" },
  component: PageState,
  parameters: { layout: "fullscreen", pageCanvas: true },
  tags: ["autodocs"],
  title: "UI/Layout/Page Variants/Page State",
} satisfies Meta<typeof PageState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(canvas.getByText("404")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Go Back" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Go Home" })).toHaveAttribute("href", "/");
    await expect(canvas.getByRole("article")).toHaveAttribute("data-type", "ghost");
  },
  render: () => (
    <PageFrame>
      <PageState variant="not-found" />
    </PageFrame>
  ),
};

const routerActions = { onBack: fn(), onHome: fn() };

export const RouterActions: Story = {
  args: { defaultActions: routerActions, variant: "load-error" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Go Back" }));
    await userEvent.click(canvas.getByRole("button", { name: "Go Home" }));
    await expect(routerActions.onBack).toHaveBeenCalledOnce();
    await expect(routerActions.onHome).toHaveBeenCalledOnce();
  },
};

export const Page: Story = {
  args: {
    actions: <Button onClick={retry}>Try again</Button>,
    description: "Your changes are saved. Try loading the list again.",
    title: "We couldn’t load your projects",
    variant: "load-error",
  },
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole("main");
    const state = canvas.getByRole("region");
    await expect(state.clientHeight).toBe(main.clientHeight);
    await expect(state.clientWidth).toBe(main.clientWidth);
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(retry).toHaveBeenCalledOnce();
  },
  render: (args) => (
    <PageFrame>
      <PageState {...args} />
    </PageFrame>
  ),
};

export const Standalone: Story = {
  args: {
    actions: <Button href="#login">Sign in</Button>,
    layout: "standalone",
    variant: "session-expired",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("region").clientHeight).toBeGreaterThanOrEqual(
      window.innerHeight - 1,
    );
  },
};

export const Unavailable: Story = {
  args: {
    defaultActions: {
      homeHref: "https://studio.example.test/",
      labels: { goHome: "Go to homepage", signIn: "Owner sign in" },
      signInHref: "https://studio.example.test/login",
    },
    description:
      "If you own this page, sign in to check its visibility. Otherwise, you can return to MyStudio.",
    eyebrow: "Page unavailable",
    icon: <Lock className="size-6" />,
    layout: "standalone",
    title: "This page isn’t available.",
    tone: "neutral",
    variant: "unavailable",
  },
  parameters: {
    design: {
      type: "figma",
      url: "https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19817",
    },
  },
  play: async ({ canvas, userEvent }) => {
    const home = canvas.getByRole("link", { name: "Go to homepage" });
    const signIn = canvas.getByRole("link", { name: "Owner sign in" });
    await expect(home).toHaveAttribute("href", "https://studio.example.test/");
    await expect(signIn).toHaveAttribute("href", "https://studio.example.test/login");
    const region = canvas.getByRole("region");
    await expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth);
    if (region.clientWidth >= 512) {
      await expect(home.getBoundingClientRect().top).toBeCloseTo(
        signIn.getBoundingClientRect().top,
      );
      await expect(home.getBoundingClientRect().right).toBeLessThan(
        signIn.getBoundingClientRect().left,
      );
    }
    await userEvent.tab();
    await expect(home).toHaveFocus();
    await userEvent.tab();
    await expect(signIn).toHaveFocus();
  },
  render: (args) => (
    <Background data-mode="dark" data-theme="platform" effect="spotlight" radius="none">
      <PageState {...args} />
    </Background>
  ),
};

export const Loading: Story = {
  args: {
    actions: null,
    description: "Fetching the latest updates.",
    title: "Loading projects",
    variant: "loading",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toHaveAttribute("data-loading", "true");
    await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading projects");
    await expect(canvas.queryByRole("button")).toBeNull();
  },
  render: (args) => (
    <PageFrame>
      <PageState {...args} />
    </PageFrame>
  ),
};

export const Panel: Story = {
  args: {
    actions: <Button variant="outline">Tekrar dene</Button>,
    description: "Bağlantınızı kontrol ettikten sonra tekrar deneyin.",
    eyebrow: "",
    layout: "panel",
    title: "Son etkinlikleriniz yüklenemedi",
    variant: "load-error",
  },
  play: async ({ canvas }) => {
    const panel = canvas.getByRole("region");
    await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth);
    await expect(canvas.getByRole("heading", { level: 3 })).toBeVisible();
  },
  render: (args) => (
    <aside className="w-full max-w-xs p-sm" lang="tr">
      <PageState {...args} />
    </aside>
  ),
};

export const Inline: Story = {
  args: {
    actions: <Button variant="outline">Reconnect</Button>,
    description: "These results were saved earlier. Reconnect for the latest updates.",

    variant: "offline",
  },
  play: async ({ canvas }) => {
    const next = canvas.getByRole("link").getBoundingClientRect();
    await expect(next.top).toBeLessThan(window.innerHeight);
  },
  render: (args) => (
    <div className="grid gap-md p-lg">
      <PageState {...args} />
      <a className="underline" href="#saved">
        Browse saved results
      </a>
    </div>
  ),
};

export const LongMessage: Story = {
  args: {
    actions: (
      <Button href="#signin" size="lg">
        Yeniden giriş yap
      </Button>
    ),
    description:
      "Devam etmek için yeniden giriş yapın. Bu sayfayı açmak için erişim izniniz yoksa proje sahibinden size bir davet göndermesini isteyin.",
    lang: "tr",
    title: "Bu projeyi görüntülemek için izniniz yok",
    variant: "no-access",
  },
  globals: { mode: "dark", motion: "reduced" },
  play: async ({ canvas }) => {
    const preview = canvas.getByTestId("small-window");
    await expect(preview.scrollWidth).toBeLessThanOrEqual(preview.clientWidth);
    const link = canvas.getByRole("link", { name: "Yeniden giriş yap" });
    link.focus();
    link.scrollIntoView({ block: "nearest" });
    await expect(link).toHaveFocus();
    await expect(link.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      preview.getBoundingClientRect().bottom + 1,
    );
  },
  render: (args) => (
    <div className="h-52 w-80 max-w-full overflow-auto" data-testid="small-window">
      <PageLayout className="h-full" embed lang="tr">
        <PageState {...args} />
      </PageLayout>
    </div>
  ),
};

const variants = [
  "loading",
  "not-found",
  "load-error",
  "unavailable",
  "offline",
  "no-access",
  "session-expired",
  "no-results",
] as const satisfies readonly PageStateVariant[];

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="grid gap-lg md:grid-cols-2">
      {variants.map((variant) => (
        <div className="grid min-w-0 content-start gap-sm" key={variant}>
          <h2 className="font-mono text-sm text-muted-foreground">{variant}</h2>
          <PageState level={3} variant={variant} />
        </div>
      ))}
    </div>
  ),
};
