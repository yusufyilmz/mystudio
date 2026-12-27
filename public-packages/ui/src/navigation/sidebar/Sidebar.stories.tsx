import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Bell,
  BookOpen,
  Bot,
  CreditCard,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Settings,
  Settings2,
  User,
} from "lucide-react";
import { expect, fn, screen, type UserEventObject, waitFor } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { FloatingPanelSeparator } from "../../overlays/floating-panel";
import { MenuItem } from "../../overlays/menu-item";
import {
  NavigationDarkReview,
  NavigationInteractionReview,
  NavigationResponsiveSurfaces,
} from "./NavigationReview.fixtures";
import { NavMain } from "./NavMain";
import { NavUser } from "./NavUser";
import { Sidebar } from "./Sidebar";
import { SidebarNavigationList } from "./SidebarNavigationList";
import { SidebarNavRow } from "./SidebarNavRow";
import { TeamSwitcher } from "./TeamSwitcher";

const workspaceItems = [
  { active: true, href: "#projects", icon: <FolderOpen />, name: "Projects" },
  { href: "#settings", icon: <Settings />, name: "Settings" },
];

const sidebarStory = {
  args: {
    "aria-label": "Workspace navigation",
    children: <SidebarNavigationList items={workspaceItems} label="Workspace" />,
  },
} satisfies Meta<typeof Sidebar>;

const meta = {
  component: Sidebar,
  subcomponents: { NavMain, NavUser, SidebarNavigationList, SidebarNavRow, TeamSwitcher },
  tags: ["autodocs"],
  title: "UI/Navigation/Sidebar",
} satisfies Meta<typeof Sidebar>;

export default meta;

type SidebarStory = StoryObj<typeof sidebarStory & { component: typeof Sidebar }>;

export const Expanded: SidebarStory = {
  ...sidebarStory,
  decorators: [
    (Story) => (
      <div className="flex h-80">
        <Story />
      </div>
    ),
  ],
};

export const IconRail: SidebarStory = {
  ...sidebarStory,
  args: { ...sidebarStory.args, state: "icon" },
  decorators: Expanded.decorators,
  play: async ({ canvas, userEvent }) => {
    const projects = canvas.getByRole("link", { name: "Projects" });
    await userEvent.tab();
    await expect(projects).toHaveFocus();
    await expect(projects).toHaveAttribute("aria-current", "page");
    await expect(projects).toHaveAttribute("data-collapsed", "true");
  },
};

export const ScrollablePage: SidebarStory = {
  args: {
    ...sidebarStory.args,
    className: "h-52",
    footer: <NavUser email="ada@example.com" initials="AL" name="Ada Lovelace" />,
    header: <TeamSwitcher logo="S" name="Studio" />,
    toggleLabels: { collapse: "Collapse sidebar", expand: "Expand sidebar" },
  },
  parameters: { layout: "padded" },
  play: async ({ canvas, userEvent }) => {
    const profile = canvas.getByRole("button", { name: /Ada Lovelace/ });
    const team = canvas.getByRole("button", { name: "Studio" });
    const links = canvas.getByRole("region", { name: "Workspace" });
    const profileTop = profile.getBoundingClientRect().top;
    const teamTop = team.getBoundingClientRect().top;
    const linksTop = links.getBoundingClientRect().top;
    canvas.getByRole("link", { name: "Settings" }).focus();
    await waitFor(() => expect(links.getBoundingClientRect().top).toBeLessThan(linksTop));
    await expect(team.getBoundingClientRect().top).toBe(teamTop);
    await expect(profile.getBoundingClientRect().top).toBe(profileTop);
    await userEvent.click(canvas.getByRole("button", { name: "Collapse sidebar" }));
    for (const [trigger, name] of [
      [team, "Studio"],
      [profile, "Ada Lovelace"],
    ] as const) {
      trigger.focus();
      await expect(await screen.findByRole("tooltip")).toHaveTextContent(name);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    }
    await userEvent.click(canvas.getByRole("button", { name: "Expand sidebar" }));
    await expect(profile).toHaveTextContent("ada@example.com");
  },
};

export const Container: SidebarStory = {
  args: {
    ...sidebarStory.args,
    defaultState: "icon",
    toggleLabels: { collapse: "Collapse sidebar", expand: "Expand sidebar" },
    variant: "container",
  },
  parameters: { layout: "padded" },
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: "Expand sidebar" });
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.tab();
    await expect(await screen.findByRole("tooltip")).toHaveTextContent("Projects");
    await userEvent.keyboard("{Escape}");
    await userEvent.tab({ shift: true });
    await userEvent.keyboard("{Enter}");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  },
};

export const InteractionReview: SidebarStory = {
  ...sidebarStory,
  parameters: { chromatic: { viewports: [390, 1440] }, layout: "fullscreen" },
  play: async ({ canvas, userEvent }) => {
    const presence = canvas.getByRole("button", { name: "Hide account menu" });
    await userEvent.click(presence);
    await waitFor(() => expect(canvas.queryByRole("region", { name: "Profile menu" })).toBeNull());
    await expect(presence).toHaveFocus();
    await userEvent.click(presence);
    await expect(canvas.getByRole("region", { name: "Profile menu" })).toBeInTheDocument();

    for (const toggle of canvas.getAllByRole("button", { name: "Collapse sidebar" })) {
      toggle.focus();
      await userEvent.keyboard("{Enter}");
      await expect(toggle).toHaveFocus();
      await expect(toggle).toHaveAccessibleName("Expand sidebar");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await userEvent.keyboard(" ");
      await expect(toggle).toHaveFocus();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
    }
    for (const name of [
      "Container profile",
      "Container header",
      "Container profile",
      "Container header",
    ]) {
      await userEvent.click(canvas.getByRole("button", { name }));
      for (const link of canvas.getAllByRole("link", { name: "Account" })) {
        await expect(link).toHaveAttribute("aria-current", "page");
      }
    }
    await userEvent.click(canvas.getByRole("button", { name: "Türkçe" }));
    const turkishToggles = canvas.getAllByRole("button", { name: "Kenar çubuğunu daralt" });
    await expect(turkishToggles).toHaveLength(4);
    for (const toggle of turkishToggles) {
      await userEvent.click(toggle);
      await expect(toggle).toHaveAccessibleName("Kenar çubuğunu genişlet");
      await userEvent.click(toggle);
    }
    await userEvent.click(canvas.getByRole("button", { name: "English" }));

    for (const [name, action] of [
      ["Design Engineering", "View Project"],
      ["Project brief", "Open"],
    ] as const) {
      const trigger = canvas.getByRole("button", { name: `More actions for ${name}` });
      trigger.focus();
      await userEvent.keyboard("{Enter}");
      await waitFor(async () =>
        expect(screen.getByRole("menuitem", { name: action })).toBeVisible(),
      );
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(trigger).toHaveFocus());
    }
  },
  render: () => <NavigationInteractionReview />,
};

export const ResponsiveSurfaces: SidebarStory = {
  ...sidebarStory,
  parameters: { chromatic: { viewports: [390, 1280] } },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Open dark mobile menu" });
    await userEvent.click(trigger);
    const menu = screen.getByRole("dialog", { name: "Menu" });
    await expect(menu).toHaveAttribute("data-mode", "dark");
    await expect(menu).toHaveAttribute("data-transition", "none");
    await userEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(trigger).toHaveFocus());
  },
  render: () => <NavigationResponsiveSurfaces />,
};

export const DarkModeReview: SidebarStory = {
  ...sidebarStory,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    await expect(skip).toHaveFocus();
    await expect(skip).toHaveAttribute("href", "#navigation-review-content");
  },
  render: () => <NavigationDarkReview />,
};

export const AllVariants: SidebarStory = {
  ...sidebarStory,
  parameters: { layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        [
          "Expanded",
          <div className="flex h-64" key="expanded">
            <Sidebar {...args} aria-label="Expanded workspace navigation">
              <SidebarNavigationList items={workspaceItems} label="Expanded workspace sections" />
            </Sidebar>
          </div>,
        ],
        [
          "Icon rail",
          <div className="flex h-64" key="icon-rail">
            <Sidebar {...args} aria-label="Workspace icon rail" state="icon">
              <SidebarNavigationList items={workspaceItems} label="Workspace icon rail sections" />
            </Sidebar>
          </div>,
        ],
      ]}
    />
  ),
};

const navMainStory = {
  args: {
    items: [
      {
        icon: <LayoutDashboard />,
        items: [
          { href: "#history", title: "History" },
          { href: "#starred", title: "Starred" },
        ],
        title: "Playground",
      },
      { href: "#models", icon: <Bot />, title: "Models" },
      { href: "#docs", icon: <BookOpen />, title: "Documentation" },
      { active: true, href: "#settings", icon: <Settings2 />, title: "Settings" },
    ],
    label: "Platform",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-60">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  render: (args) => <NavMain {...args} />,
} satisfies Meta<typeof NavMain>;

type NavMainStory = StoryObj<typeof navMainStory & { component: typeof NavMain }>;

export const NavMainDefault: NavMainStory = {
  ...navMainStory,
};

const itemsWithActiveChild = navMainStory.args.items.map((item) => ({
  ...item,
  active: false,
  items: item.items?.map((link) => ({ ...link, active: link.title === "History" })),
}));

export const NavMainAllVariants: NavMainStory = {
  ...navMainStory,
  parameters: { ...navMainStory.parameters, layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        ["Collapsed group", <NavMain key="collapsed-group" {...args} label="Platform" />],
        [
          "Active sub-link",
          <NavMain
            key="active-sub-link"
            {...args}
            items={itemsWithActiveChild}
            label="Workspace shortcuts"
          />,
        ],
        [
          "Icon rail",
          <Sidebar
            aria-label="Platform icon rail"
            className="min-h-48"
            key="icon-rail"
            state="icon"
          >
            <NavMain {...args} label="Platform shortcuts" />
          </Sidebar>,
        ],
      ]}
    />
  ),
};

const navUserStory = {
  args: {
    email: "hello@example.com",
    initials: "AL",
    name: "Ada Lovelace",
    showBadge: true,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-60">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  render: (args) => <NavUser {...args} />,
} satisfies Meta<typeof NavUser>;

type NavUserStory = StoryObj<typeof navUserStory & { component: typeof NavUser }>;

const signOut = fn();

const accountItems = (
  <>
    <MenuItem icon={<User />}>Profile</MenuItem>
    <MenuItem icon={<Settings />}>Account settings</MenuItem>
    <MenuItem icon={<CreditCard />}>Billing</MenuItem>
    <MenuItem icon={<Bell />}>Notifications</MenuItem>
    <FloatingPanelSeparator />
    <MenuItem icon={<LogOut />} onSelect={signOut} state="destructive">
      Sign out
    </MenuItem>
  </>
);

export const NavUserClosed: NavUserStory = {
  ...navUserStory,
};

export const NavUserOpen: NavUserStory = {
  ...navUserStory,
  args: { ...navUserStory.args, children: accountItems, defaultOpen: true },
  play: async () => {
    const menu = await screen.findByRole("menu");
    await expect(getComputedStyle(menu).boxShadow).toContain("8px 16px");
  },
};

async function checkMenuFocus(trigger: HTMLElement, userEvent: UserEventObject) {
  await userEvent.tab();
  await expect(trigger).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  const menu = await screen.findByRole("menu");
  await expect(menu).toHaveAccessibleName();
  await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
  for (const shift of [false, true]) {
    await userEvent.tab({ shift });
    await expect(menu.contains(document.activeElement)).toBe(true);
    await expect(document.activeElement?.closest('[aria-hidden="true"]')).toBeNull();
  }
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(trigger).toHaveFocus());
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger.closest('[aria-hidden="true"]')).toBeNull();
}

export const NavUserKeyboardActions: NavUserStory = {
  ...navUserStory,
  args: { ...navUserStory.args, children: accountItems },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: /Ada Lovelace/ });
    await checkMenuFocus(trigger, userEvent);
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menuitem", { name: "Profile" });
    await userEvent.keyboard("{End}");
    await expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(signOut).toHaveBeenCalledOnce();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const NavUserAllVariants: NavUserStory = {
  ...navUserStory,
  parameters: { ...navUserStory.parameters, layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        [
          "With presence badge",
          <NavUser key="with-presence-badge" {...args}>
            {accountItems}
          </NavUser>,
        ],
        [
          "Without presence badge",
          <NavUser
            key="without-presence-badge"
            {...args}
            email="alex@example.com"
            initials="AR"
            name="Alex Rivera"
            showBadge={false}
          >
            {accountItems}
          </NavUser>,
        ],
      ]}
    />
  ),
};

const sidebarNavRowStory = {
  args: {
    href: "#playground",
    icon: <LayoutDashboard />,
    label: "Playground",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-60">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  render: (args) => <SidebarNavRow {...args} />,
} satisfies Meta<typeof SidebarNavRow>;

type SidebarNavRowStory = StoryObj<typeof sidebarNavRowStory & { component: typeof SidebarNavRow }>;

export const SidebarNavRowDefault: SidebarNavRowStory = {
  ...sidebarNavRowStory,
};

export const SidebarNavRowActive: SidebarNavRowStory = {
  ...sidebarNavRowStory,
  args: { ...sidebarNavRowStory.args, active: true },
};

export const SidebarNavRowWithChevron: SidebarNavRowStory = {
  ...sidebarNavRowStory,
  args: { ...sidebarNavRowStory.args, showChevron: true },
};

export const SidebarNavRowIconOnly: SidebarNavRowStory = {
  ...sidebarNavRowStory,
  args: { ...sidebarNavRowStory.args, collapsed: true },
};

export const SidebarNavRowKeyboardFocus: SidebarNavRowStory = {
  ...sidebarNavRowStory,
  args: { ...sidebarNavRowStory.args, collapsed: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Playground" })).toHaveFocus();
  },
};

export const SidebarNavRowAllVariants: SidebarNavRowStory = {
  ...sidebarNavRowStory,
  parameters: { ...sidebarNavRowStory.parameters, layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        ["Default", <SidebarNavRow key="default" {...args} />],
        ["Active", <SidebarNavRow key="active" {...args} active />],
        ["With chevron", <SidebarNavRow key="with-chevron" {...args} showChevron />],
        ["Icon only", <SidebarNavRow key="icon-only" {...args} collapsed />],
      ]}
    />
  ),
};

const sidebarNavigationListStory = {
  decorators: [
    (Story) => (
      <div className="w-full max-w-60">
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

type SidebarNavigationListStory = StoryObj;

const selectAllProjects = fn();

function ProjectList() {
  return (
    <SidebarNavigationList
      items={[{ href: "#website", icon: <FolderOpen />, name: "Website redesign" }]}
      label="Projects"
      more={{ label: "All projects", onSelect: selectAllProjects }}
    />
  );
}

export const SidebarNavigationListProjects: SidebarNavigationListStory = {
  ...sidebarNavigationListStory,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "All projects" }));
    await expect(selectAllProjects).toHaveBeenCalledOnce();
  },
  render: () => <ProjectList />,
};

function DocumentList() {
  return (
    <SidebarNavigationList
      items={[
        {
          href: "#brief",
          icon: <FileText />,
          menu: <MenuItem>Rename</MenuItem>,
          name: "Project brief",
        },
      ]}
      label="Documents"
    />
  );
}

export const SidebarNavigationListDocuments: SidebarNavigationListStory = {
  ...sidebarNavigationListStory,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "More actions for Project brief" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(await screen.findByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
  render: () => <DocumentList />,
};

function SecondaryList() {
  return (
    <SidebarNavigationList
      as="ul"
      density="comfortable"
      items={[
        { active: true, href: "#settings", icon: <Settings />, name: "Settings" },
        { href: "#support", icon: <HelpCircle />, name: "Support" },
      ]}
    />
  );
}

export const SidebarNavigationListSecondary: SidebarNavigationListStory = {
  ...sidebarNavigationListStory,
  render: () => <SecondaryList />,
};

export const SidebarNavigationListAllVariants: SidebarNavigationListStory = {
  ...sidebarNavigationListStory,
  render: () => (
    <VariantGallery
      variants={[
        ["Label and more action", <ProjectList key="label-and-more-action" />],
        ["Per-row actions", <DocumentList key="per-row-actions" />],
        ["Comfortable density", <SecondaryList key="comfortable-density" />],
      ]}
    />
  ),
};

const selectTeam = fn();

const teamSwitcherStory = {
  args: {
    logo: "S",
    name: "Sathittham.com",
    plan: "Enterprise",
    teams: [
      { active: true, logo: "S", name: "Sathittham.com", plan: "Enterprise" },
      { logo: "A", name: "Acme", onSelect: selectTeam, plan: "Team" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-60">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  render: (args) => <TeamSwitcher {...args} />,
} satisfies Meta<typeof TeamSwitcher>;

type TeamSwitcherStory = StoryObj<typeof teamSwitcherStory & { component: typeof TeamSwitcher }>;

export const TeamSwitcherClosed: TeamSwitcherStory = {
  ...teamSwitcherStory,
};

export const TeamSwitcherOpen: TeamSwitcherStory = {
  ...teamSwitcherStory,
  args: { ...teamSwitcherStory.args, defaultOpen: true },
  play: async () => {
    const menu = await screen.findByRole("menu");
    await expect(getComputedStyle(menu).boxShadow).toContain("8px 16px");
  },
};

export const TeamSwitcherKeyboardActions: TeamSwitcherStory = {
  ...teamSwitcherStory,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: /Sathittham/ });
    await checkMenuFocus(trigger, userEvent);
    await userEvent.keyboard("{Enter}");
    const team = await screen.findByRole("menuitem", { name: /Acme/ });
    await userEvent.keyboard("{End}");
    await expect(team).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(selectTeam).toHaveBeenCalledOnce();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const TeamSwitcherAllVariants: TeamSwitcherStory = {
  ...teamSwitcherStory,
  parameters: { ...teamSwitcherStory.parameters, layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        ["With plan", <TeamSwitcher key="with-plan" {...args} />],
        [
          "Without plan",
          <TeamSwitcher key="without-plan" {...args} logo="S" name="Studio" plan={undefined} />,
        ],
      ]}
    />
  ),
};
