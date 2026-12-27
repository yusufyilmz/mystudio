import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRight } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { exampleFooter, turkishLayout } from "../../__mocks__/layout.fixtures";
import { StoryGallery } from "../../__mocks__/StoryGallery";
import { Button } from "../../actions/button";
import { ToastProvider, useToast } from "../../feedback/toast";
import { Brand } from "../../navigation/brand";
import { LanguageSelector } from "../../navigation/language-selector";
import { UserMenuTrigger } from "../../navigation/profile-menu";
import { SkipLink } from "../../navigation/skip-link/SkipLink";
import { ThemeSettingsToggle } from "../../theme/controls";
import { appearanceOptions } from "../../theme/variables";
import { PageFooter } from "../footer";
import { PageHeader } from "../header/PageHeader";
import { PageState } from "../page-variants/PageState";
import { PageLayout } from "./PageLayout";

const sections = [
  { id: "page-layout-work", title: "Work" },
  { id: "page-layout-contact", title: "Contact" },
];

function SaveButton() {
  const { showSuccess } = useToast();
  return (
    <Button onClick={() => showSuccess("Changes saved")} type="button" variant="outline">
      Save
    </Button>
  );
}

const content = (
  <div className="mx-auto grid max-w-[1200px] gap-lg px-md py-2xl">
    <h1 className="text-3xl font-semibold">Website examples</h1>
    {sections.map(({ id, title }) => (
      <section className="min-h-48" id={id} key={id}>
        <h2 className="text-xl font-semibold">{title}</h2>
      </section>
    ))}
  </div>
);

const heading = (title: string) => (
  <div className="mx-auto max-w-[1200px] px-lg py-2xl">
    <h1 className="text-3xl font-semibold">{title}</h1>
  </div>
);

const languages = [
  { code: "EN", label: "English", value: "en" },
  { code: "TR", label: "Türkçe", value: "tr" },
];

const language = (value: "en" | "tr", compact?: boolean) => (
  <LanguageSelector
    options={languages}
    presentation={compact ? "compact" : undefined}
    value={value}
  />
);

const brand = <Brand aria-label="MyStudio" className="max-[560px]:[&>span]:hidden" href="/" />;

function platformHeader({
  locale = "en",
  links = ["Examples", "Themes", "Questions"],
  navigation = "Main navigation",
  action = "Sign in",
} = {}) {
  return (
    <PageHeader
      actions={
        <Button href="/login" size="lg" variant="outline">
          {action}
          <ArrowUpRight aria-hidden="true" size={14} />
        </Button>
      }
      brand={brand}
      closeLabel="Close menu"
      context="public"
      links={links.map((label) => ({ href: `#${label}`, label }))}
      menuLabel="Open navigation"
      navigationLabel={navigation}
      settings={
        <>
          <div className="hidden md:block">{language(locale === "tr" ? "tr" : "en", true)}</div>
          <ThemeSettingsToggle />
        </>
      }
    />
  );
}

const studioHeader = (onSearch?: (query: string) => void) => (
  <PageHeader
    actions={<UserMenuTrigger initials="AR" name="Alex Rivera" subtitle="Pro plan" />}
    brand={brand}
    closeLabel="Close menu"
    context="studio"
    links={[
      { href: "/studio", label: "Workspace" },
      { href: "/studio/sites", label: "Sites" },
      { href: "/#questions", label: "Help" },
    ]}
    menuLabel="Studio navigation"
    navigationLabel="Studio navigation"
    onSearch={onSearch}
    searchLabels={{ close: "Close search", search: "Search Studio" }}
    settings={<ThemeSettingsToggle />}
  />
);

const footer = (accountHref: string) => (
  <PageFooter footerGroups={exampleFooter(accountHref)} variant="platform" />
);

const meta = {
  args: {
    children: content,
    embed: true,
    footer: footer("/login"),
    header: platformHeader(),
  },
  // Left unset, each of these follows the Storybook toolbar.
  argTypes: {
    appearance: { control: "object" },
    brand: { control: "select", options: appearanceOptions.brand },
    mode: { control: "inline-radio", options: ["light", "dark"] },
    theme: { control: "select", options: appearanceOptions.theme },
  },
  component: PageLayout,
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
  parameters: { layout: "fullscreen", pageCanvas: true },
  tags: ["autodocs"],
  title: "UI/Layout/Page Shell/Page Layout",
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("main")).toHaveAttribute("id", "page-content");
    await expect(canvas.getByRole("link", { name: "Skip to content" })).toHaveAttribute(
      "href",
      "#page-content",
    );
  },
};

export const SignedIn: Story = {
  args: { footer: footer("/avery/edit"), header: platformHeader({ action: "My studio" }) },
};

export const Turkish: Story = {
  args: {
    children: heading("Web sitesi örnekleri"),
    footer: (
      <PageFooter
        footerGroups={turkishLayout.footerGroups}
        footerLabels={turkishLayout.footerLabels}
        homeHref={turkishLayout.homeHref}
        language={language("tr")}
        variant="platform"
      />
    ),
    header: platformHeader({
      action: "Giriş yap",
      links: ["Örnekler", "Temalar", "Sorular"],
      locale: "tr",
      navigation: "Ana menü",
    }),
    lang: "tr",
    skipLabel: "İçeriğe geç",
  },
};

export const Studio: Story = {
  args: { children: heading("Your sites"), footer: footer("/studio"), header: studioHeader() },
};

export const StudioEditor: Story = {
  args: { children: heading("Edit your portfolio"), footer: undefined, header: studioHeader() },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("contentinfo")).toBeNull();
  },
};

export const StudioSearch: Story = {
  args: {
    children: heading("Your sites"),
    footer: footer("/studio"),
    header: studioHeader(fn()),
  },
};

export const Bare: Story = {
  args: { children: heading("Projects"), footer: undefined, header: undefined },
};

export const Dark: Story = { args: { mode: "dark" } };

export const Themed: Story = {
  args: {
    appearance: { font: "serif", radius: "pill", spacing: "spacious" },
    brand: "cyan",
    theme: "ink",
  },
  play: async ({ canvas }) => {
    const frame = canvas.getByRole("main").closest("[data-theme]");
    await expect(frame).toHaveAttribute("data-theme", "ink");
    await expect(frame).toHaveAttribute("data-brand", "cyan");
    await expect(frame).toHaveAttribute("data-font", "serif");
    await expect(getComputedStyle(canvas.getByRole("heading", { level: 1 })).fontFamily).toMatch(
      /(?<!sans-)serif/i,
    );
  },
};

const recoveryFrame = {
  children: <PageState variant="not-found" />,
  footer: <footer className="p-sm">Help</footer>,
  header: <header className="p-md">Workspace</header>,
};

async function checkRecoveryFrame(root: HTMLElement) {
  const view = within(root);
  const main = view.getByRole("main").getBoundingClientRect();
  const region = view.getByRole("region").getBoundingClientRect();
  await expect(Math.abs(main.height - region.height)).toBeLessThanOrEqual(1);
  await expect(Math.abs(main.width - region.width)).toBeLessThanOrEqual(1);
  await waitFor(() => {
    const rect = view.getByRole("region").firstElementChild?.getBoundingClientRect();
    if (!rect) throw new Error("Missing message panel");
    expect(Math.abs(rect.top + rect.bottom - main.top - main.bottom)).toBeLessThanOrEqual(2);
  });
  const footer = view.getByRole("contentinfo").getBoundingClientRect();
  const header = view.getByText("Workspace").getBoundingClientRect();
  await expect(Math.abs(footer.bottom - header.top - root.clientHeight)).toBeLessThanOrEqual(1);
  await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
}

export const RouteState: Story = {
  args: recoveryFrame,
  play: async ({ canvas }) => checkRecoveryFrame(canvas.getByTestId("preview")),
  render: (args) => (
    <div className="h-[667px] w-[375px] max-w-full" data-testid="preview">
      <PageLayout {...args} className="h-full" />
    </div>
  ),
};

export const RouteStateWithMotion: Story = {
  args: { ...recoveryFrame, scrollVariant: ["reveal", "parallax"] },
  play: async ({ canvas }) => checkRecoveryFrame(canvas.getByTestId("preview")),
  render: (args) => (
    <div className="h-[900px] w-full max-w-[1440px]" data-testid="preview">
      <PageLayout {...args} className="h-full" />
    </div>
  ),
};

function RecoverablePage() {
  const [failed, setFailed] = useState(true);
  return (
    <PageLayout {...recoveryFrame} className="h-full" embed>
      {failed ? (
        <PageState
          actions={<Button onClick={() => setFailed(false)}>Try again</Button>}
          title="Projects couldn’t load"
          variant="load-error"
        />
      ) : (
        <>
          <h1>Projects</h1>
          <PageState title="Showing saved projects" variant="offline" />
        </>
      )}
    </PageLayout>
  );
}

export const RetryRoute: Story = {
  play: async ({ canvas, userEvent }) => {
    await checkRecoveryFrame(canvas.getByTestId("preview"));
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    const main = canvas.getByRole("main");
    await expect(getComputedStyle(main).display).toBe("block");
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Projects");
    await expect(canvas.getByRole("region").clientHeight).toBeLessThan(main.clientHeight);
  },
  render: () => (
    <div className="h-[667px]" data-testid="preview">
      <RecoverablePage />
    </div>
  ),
};

export const WithEffects: Story = {
  args: {
    background: { dots: "fine", effect: "orbit", lighting: "ambient", overlay: "primary" },
    foreground: { pointerCircle: true, scrollProgress: true, scrollToTop: true },
    navigator: { items: sections, label: "On this page" },
  },
  play: async ({ canvasElement }) => {
    const backdrop = canvasElement.querySelector("[data-page-background]");
    await expect(backdrop).toHaveAttribute("data-effect", "orbit");
    await expect(backdrop?.querySelector('[data-lighting="ambient"]')).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-slot="mouse-circle"]')).toBeInTheDocument();
  },
};

/** Page controls stay outside the animated sections and share a single floating button. */
export const ScrollSections: Story = {
  args: {
    background: { dots: "fine", effect: "aurora" },
    children: sections.map(({ id, title }, index) => (
      <section
        className="grid min-h-svh content-center gap-md border-b border-border px-xl sm:px-2xl"
        id={id}
        key={id}
      >
        <p className="font-mono text-sm text-muted-foreground">
          0{index + 1} / 0{sections.length}
        </p>
        <h2 className="text-5xl font-semibold tracking-tight sm:text-7xl">{title}</h2>
        <p className="max-w-md text-lg text-muted-foreground">
          {index === 0
            ? "I design tools for independent publishers, from editorial systems to reading apps."
            : "Have a project in mind? Write to hello@example.com."}
        </p>
      </section>
    )),
    footer: undefined,
    foreground: {
      scrollButton: sections.map(({ id }) => id),
      scrollProgress: true,
      scrollToTop: true,
    },
    header: undefined,
    scrollVariant: ["staggered", "sweep"],
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const main = canvas.getByRole("main");
    await expect(main.querySelectorAll('[data-reveal="sweep"]')).toHaveLength(sections.length);
    await expect(canvasElement.querySelector('[data-slot="scroll-progress"]')).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-slot="scroll-to-top"]')).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Scroll to next section" }));
    const back = await canvas.findByRole("button", { name: "Scroll to top" });
    await userEvent.click(back);
    await expect(
      await canvas.findByRole("button", { name: "Scroll to next section" }),
    ).toBeVisible();
  },
};

export const Notification: Story = {
  args: { children: <SaveButton /> },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(within(document.body).getByText("Changes saved")).toBeVisible());
  },
};

export const AllVariants: StoryObj = {
  parameters: { layout: "padded" },
  render: () => (
    <StoryGallery
      stories={{
        Bare,
        Dark,
        default: meta,
        SignedIn,
        Studio,
        StudioEditor,
        StudioSearch,
        Themed,
        Turkish,
        WithEffects: {
          ...WithEffects,
          // Keeps the fixed backdrop and controls inside this gallery cell.
          decorators: [
            (Story: React.ComponentType) => (
              <div className="translate-z-0">
                <Story />
              </div>
            ),
          ],
        },
      }}
      wide
    />
  ),
};

const ownSkipPage = (
  <div>
    <SkipLink href="#own-content">Skip to the portfolio</SkipLink>
    <div id="own-content" tabIndex={-1}>
      {heading("Published portfolio")}
    </div>
  </div>
);

/** A page that brings its own skip link, such as a published site, hides the layout's. */
export const PageWithItsOwnSkipLink: Story = {
  args: { children: ownSkipPage },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: "Skip to content" })).toBeNull();
    await expect(canvas.getByRole("link", { name: "Skip to the portfolio" })).toBeInTheDocument();
  },
};

/** A workspace that only previews such a page marks itself and keeps the layout's link. */
export const WorkspaceWithAPreview: Story = {
  args: { children: <div data-keep-skip-link>{ownSkipPage}</div> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Skip to content" })).toBeInTheDocument();
  },
};
