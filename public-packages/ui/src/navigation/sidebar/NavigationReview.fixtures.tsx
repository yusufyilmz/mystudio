import { useState } from "react";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Briefcase,
  CalendarDays,
  ClipboardList,
  Command,
  CreditCard,
  FileText,
  Folders,
  Gavel,
  LayoutGrid,
  LogOut,
  Map as MapIcon,
  MessagesSquare,
  Package,
  PanelsTopLeft,
  Pencil,
  PieChart,
  Plus,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  SquareDashed,
  Store,
  User,
  X,
} from "lucide-react";

import { Button } from "../../actions/button";
import { NavigatorItem } from "../../effects/navigator";
import { Header } from "../../layout/header";
import { useMotionPreference } from "../../motion/useMotionPreference";
import { FloatingPanelSeparator } from "../../overlays/floating-panel";
import { MenuItem } from "../../overlays/menu-item";
import { Menubar } from "../../overlays/menubar";
import { ThemeModeSwitch } from "../../theme/controls";
import { type ThemeScopeMode, ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { Typography } from "../../typography/typography";
import { Brand, Wordmark } from "../brand";
import { LanguageSelector } from "../language-selector";
import { MobileMenu } from "../mobile-menu";
import { ProfileMenu, ProfileMenuGroup } from "../profile-menu";
import { SkipLink } from "../skip-link";
import { NavMain } from "./NavMain";
import { NavUser } from "./NavUser";
import { Sidebar } from "./Sidebar";
import { SidebarNavigationList } from "./SidebarNavigationList";
import { TeamSwitcher } from "./TeamSwitcher";

const projectItems = [
  { href: "#navigation-review-content", icon: <SquareDashed />, name: "Design Engineering" },
  { href: "#navigation-review-content", icon: <PieChart />, name: "Sales & Marketing" },
  { href: "#navigation-review-content", icon: <MapIcon />, name: "Travel" },
];
const documentItems = ["Project brief", "Design notes", "Delivery plan"].map((name) => ({
  href: "#navigation-review-content",
  icon: <FileText />,
  name,
}));
const more = { href: "#navigation-review-content" };
const portfolioItems = [
  "About",
  "Experience",
  "Projects",
  "Skills",
  "Education",
  "Testimonials",
].map((label) => ({
  href: "#navigation-review-content",
  label,
}));
const workspace = [
  { icon: Folders, label: "My portfolio" },
  { icon: Pencil, label: "Edit profile" },
  { icon: MessagesSquare, label: "Studio assistant" },
  { icon: CalendarDays, label: "My Calendar" },
  { icon: Folders, label: "Manage portfolios" },
  { icon: LayoutGrid, label: "Trello boards" },
];
const jobs = [
  { icon: Briefcase, label: "Job Hunter" },
  { icon: Bookmark, label: "Saved jobs" },
  { icon: ClipboardList, label: "Applications" },
  { icon: Settings2, label: "Job settings" },
];

function AccountPanel({ compact = false, label }: { compact?: boolean; label?: string }) {
  return (
    <ProfileMenu
      aria-label={label}
      footer={
        <>
          <ProfileMenuGroup>
            <MenuItem
              href="#navigation-review-content"
              icon={<CreditCard />}
              presentation="rounded"
            >
              Plan and billing
            </MenuItem>
          </ProfileMenuGroup>
          <ProfileMenuGroup>
            <MenuItem icon={<LogOut />} presentation="rounded" state="destructive">
              Sign out
            </MenuItem>
          </ProfileMenuGroup>
        </>
      }
      handle="@adalovelace"
      initials="AL"
      name="Ada Lovelace"
      presentation="panel"
      viewport={compact ? "mobile" : "desktop"}
    >
      <ProfileMenuGroup label="Workspace">
        {workspace.map(({ icon: Icon, label }) => (
          <MenuItem
            href="#navigation-review-content"
            icon={<Icon />}
            key={label}
            presentation="rounded"
          >
            {label}
          </MenuItem>
        ))}
      </ProfileMenuGroup>
      <ProfileMenuGroup label="Jobs">
        {(compact ? jobs.slice(0, 1) : jobs).map(({ icon: Icon, label }) => (
          <MenuItem
            href="#navigation-review-content"
            icon={<Icon />}
            key={label}
            presentation="rounded"
          >
            {label}
          </MenuItem>
        ))}
      </ProfileMenuGroup>
    </ProfileMenu>
  );
}

function AccountPresence() {
  const [visible, setVisible] = useState(true);
  const { transitions } = useMotionPreference();
  const entrance = { opacity: 0, y: transitions ? 4 : 0 };

  return (
    <section aria-label="Profile menu presence" className="grid min-w-0 content-start gap-md">
      <Typography as="h2" className="text-lg font-semibold" variant="inherit">
        Profile menu presence
      </Typography>
      <Button
        aria-expanded={visible}
        className="w-fit"
        onClick={() => setVisible((previous) => !previous)}
        size="sm"
        variant="outline"
      >
        {visible ? "Hide account menu" : "Show account menu"}
      </Button>
      <AnimatePresence initial={false}>
        {visible && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            exit={entrance}
            initial={entrance}
            transition={{ duration: transitions ? 0.15 : 0, ease: [0.4, 0, 0.2, 1] }}
          >
            <AccountPanel />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const sidebarWords = {
  en: {
    collapse: "Collapse sidebar",
    container: "Container",
    docs: "Documentation",
    expand: "Expand sidebar",
    group: "Playground",
    history: "History",
    models: "Models",
    more: "More",
    page: "Page",
    plan: "Enterprise",
    platform: "Platform",
    projects: "Projects",
    settings: "Settings",
    space: "Personal space",
    starred: "Starred",
  },
  tr: {
    collapse: "Kenar çubuğunu daralt",
    container: "Kutu",
    docs: "Belgeler",
    expand: "Kenar çubuğunu genişlet",
    group: "Deneme alanı",
    history: "Geçmiş",
    models: "Modeller",
    more: "Daha fazla",
    page: "Sayfa",
    plan: "Kurumsal",
    platform: "Platform",
    projects: "Projeler",
    settings: "Ayarlar",
    space: "Kişisel alan",
    starred: "Yıldızlılar",
  },
};

const accountLinks = [
  { en: "Account", Icon: User, tr: "Hesabım" },
  { en: "My items", Icon: Package, tr: "Ürünlerim" },
  { en: "My auctions", Icon: Gavel, tr: "Mezatlarım" },
  { en: "Orders", Icon: ShoppingBag, tr: "Siparişlerim" },
  { en: "Storefront", Icon: Store, tr: "Mağazam" },
  { en: "Business verification", Icon: ShieldCheck, tr: "İşletme doğrulama" },
];
const href = "#navigation-review-content";

function ReviewSidebar({
  collapsed = false,
  locale = "en",
  variant = "page",
  interactive = false,
  header = true,
  footer = true,
}: {
  collapsed?: boolean;
  locale?: keyof typeof sidebarWords;
  variant?: "page" | "container";
  interactive?: boolean;
  header?: boolean;
  footer?: boolean;
}) {
  const words = sidebarWords[locale];
  const [state, setState] = useState<"expanded" | "icon">(collapsed ? "icon" : "expanded");
  return (
    <Sidebar
      aria-label={words[variant]}
      className={variant === "page" ? "h-[660px]" : undefined}
      footer={footer && <NavUser email="ada@example.com" initials="AL" name="Ada Lovelace" />}
      header={
        header && (
          <TeamSwitcher
            logo={<LayoutGrid />}
            name="Signal Studio"
            plan={words.plan}
            teams={[
              { active: true, logo: <LayoutGrid />, name: "Signal Studio", plan: words.plan },
            ]}
          />
        )
      }
      onStateChange={setState}
      state={state}
      toggleLabels={interactive ? words : undefined}
      variant={variant}
    >
      {variant === "page" ? (
        <>
          <NavMain
            items={[
              {
                icon: <Command />,
                items: [
                  { active: true, href, title: words.history },
                  { href, title: words.starred },
                  { href, title: words.settings },
                ],
                title: words.group,
              },
              { href, icon: <PanelsTopLeft />, title: words.models },
              { href, icon: <BookOpen />, title: words.docs },
              { href, icon: <Settings2 />, title: words.settings },
            ]}
            label={words.platform}
          />
          {state === "expanded" && (
            <SidebarNavigationList
              items={
                locale === "en"
                  ? projectItems
                  : projectItems.map((item, index) => ({
                      ...item,
                      name:
                        ["Tasarım mühendisliği", "Satış ve pazarlama", "Seyahat"][index] ??
                        item.name,
                    }))
              }
              label={words.projects}
              more={{ href, label: words.more }}
            />
          )}
        </>
      ) : (
        <SidebarNavigationList
          items={accountLinks.map(({ Icon, ...names }, index) => ({
            active: index === 0,
            href,
            icon: <Icon />,
            name: names[locale],
          }))}
          label={words.space}
        />
      )}
    </Sidebar>
  );
}

function SidebarReview() {
  const [turkish, setTurkish] = useState(false);
  const [header, setHeader] = useState(false);
  const [footer, setFooter] = useState(true);
  const locale = turkish ? "tr" : "en";
  const words = sidebarWords[locale];
  return (
    <section aria-label="Sidebar layouts" className="grid gap-md" lang={locale}>
      <div className="flex flex-wrap gap-s">
        <Button onClick={() => setTurkish(!turkish)} size="sm" variant="outline">
          {turkish ? "English" : "Türkçe"}
        </Button>
        <Button
          aria-pressed={header}
          onClick={() => setHeader(!header)}
          size="sm"
          variant="outline"
        >
          {turkish ? "Kutu başlığı" : "Container header"}
        </Button>
        <Button
          aria-pressed={footer}
          onClick={() => setFooter(!footer)}
          size="sm"
          variant="outline"
        >
          {turkish ? "Kutu profili" : "Container profile"}
        </Button>
      </div>
      <div className="grid gap-md xl:grid-cols-2">
        {(["winter", "royal-indigo"] as const).map((theme) => (
          <ThemeScopeProvider
            className="grid min-w-0 content-start gap-lg rounded-2xl p-md"
            isolated
            key={theme}
            mode={theme === "winter" ? "light" : "dark"}
            theme={theme}
          >
            <Typography as="h2" className="text-xl font-semibold" variant="inherit">
              {theme === "winter" ? "Kış" : "Royal Indigo"}
            </Typography>
            <div className="flex flex-wrap items-start gap-xl">
              {(["page", "container"] as const).map((variant) => (
                <div className="grid content-start gap-md pe-lg" key={variant}>
                  <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {words[variant]}
                  </span>
                  <ReviewSidebar
                    footer={variant === "page" || footer}
                    header={variant === "page" || header}
                    interactive
                    locale={locale}
                    variant={variant}
                  />
                </div>
              ))}
            </div>
          </ThemeScopeProvider>
        ))}
      </div>
    </section>
  );
}

function RowActions({ documents = false }: { documents?: boolean }) {
  const menu = (
    <>
      <MenuItem icon={<Folders />}>{documents ? "Open" : "View Project"}</MenuItem>
      <MenuItem icon={<ArrowUpRight />}>{documents ? "Share" : "Share Project"}</MenuItem>
      <FloatingPanelSeparator />
      <MenuItem icon={<X />} state="destructive">
        {documents ? "Delete" : "Delete Project"}
      </MenuItem>
    </>
  );
  const items = (documents ? documentItems : projectItems).map((item) => ({ ...item, menu }));
  return (
    <section
      aria-label={documents ? "Document actions" : "Project actions"}
      className="grid min-w-0 content-start gap-md"
    >
      <Typography as="h2" className="text-lg font-semibold" variant="inherit">
        {documents ? "Document actions" : "Project actions"}
      </Typography>
      <SidebarNavigationList
        items={items}
        label={documents ? "Documents" : "Projects"}
        more={more}
      />
    </section>
  );
}

function PortfolioMenu({ label = "Open mobile menu" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <MobileMenu
      footer={
        <Button size="sm" variant="outline">
          Create CV <ArrowUpRight aria-hidden="true" />
        </Button>
      }
      label={label}
      onOpenChange={setOpen}
      open={open}
    >
      <Menubar
        aria-label="Portfolio sections"
        className="[&_a]:justify-center"
        items={portfolioItems}
        layout="vertical"
      />
    </MobileMenu>
  );
}

export function NavigationInteractionReview() {
  return (
    <main className="grid gap-xl p-md" id="navigation-review-content" tabIndex={-1}>
      <Typography as="h1" className="text-2xl font-semibold" variant="inherit">
        Navigation interaction review
      </Typography>
      <SidebarReview />
      <div className="grid gap-xl sm:grid-cols-2 xl:grid-cols-3">
        <AccountPresence />
        <RowActions />
        <RowActions documents />
      </div>
    </main>
  );
}

export function NavigationResponsiveSurfaces() {
  return (
    <main className="grid gap-lg p-md" id="navigation-review-content" tabIndex={-1}>
      <Typography as="h1" className="text-2xl font-semibold" variant="inherit">
        Responsive navigation surfaces
      </Typography>
      <div className="grid gap-lg sm:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <ThemeScopeProvider
            appearance={mode === "dark" ? { transition: "none" } : undefined}
            className="grid max-w-lg min-w-0 content-start gap-md rounded-xl border border-border p-md"
            key={mode}
            mode={mode}
          >
            <Typography as="h2" className="text-lg font-semibold" variant="inherit">
              {mode === "light" ? "Light · motion specimen" : "Dark · static appearance"}
            </Typography>
            <div className="flex flex-wrap items-start gap-md">
              <div className="w-full max-w-72">
                <AccountPanel compact label={`${mode} profile menu`} />
              </div>
              <PortfolioMenu label={`Open ${mode} mobile menu`} />
            </div>
            <div className="grid w-full max-w-72 gap-s">
              <Typography as="p" className="text-sm text-muted-foreground" variant="inherit">
                Profile row · focus state
              </Typography>
              <MenuItem
                href="#navigation-review-content"
                icon={<Folders />}
                presentation="rounded"
                state="focus"
              >
                My portfolio
              </MenuItem>
            </div>
          </ThemeScopeProvider>
        ))}
      </div>
    </main>
  );
}

export function NavigationDarkReview() {
  const [mode, setMode] = useState<ThemeScopeMode>("dark");

  return (
    <ThemeScopeProvider
      className="rounded-xl border border-border p-md"
      mode={mode}
      theme="platform"
    >
      <SkipLink href="#navigation-review-content" />
      <main className="grid gap-lg" id="navigation-review-content" tabIndex={-1}>
        <Typography as="h1" className="text-2xl font-semibold" variant="inherit">
          Dark mode navigation
        </Typography>
        <div className="flex flex-wrap items-start gap-lg">
          <ReviewSidebar />
          <div className="grid min-w-0 flex-1 basis-72 gap-lg">
            <Header
              actions={<PortfolioMenu />}
              className="min-h-[68px] w-full gap-md px-md"
              context="portfolio"
              leading={<Wordmark initials="ST" />}
              viewport="mobile"
            />
            <div className="flex flex-wrap items-start gap-md">
              <LanguageSelector
                options={[
                  { code: "EN", label: "English", value: "en" },
                  { code: "TR", label: "Türkçe", value: "tr" },
                ]}
                presentation="compact"
              />
              <div className="flex items-center gap-s">
                <ul aria-label="Section markers" className="m-0 p-0">
                  {portfolioItems.slice(0, 5).map(({ label }) => (
                    <NavigatorItem
                      aria-label={label}
                      className="min-h-6 justify-center bg-transparent px-xs focus-visible:ring-inset"
                      href="#navigation-review-content"
                      key={label}
                      state={label === "Projects" ? "active" : "default"}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-0.5 rounded-full ${label === "Projects" ? "w-6 bg-primary" : "w-2.5 bg-muted-foreground"}`}
                      />
                    </NavigatorItem>
                  ))}
                </ul>
              </div>
              <ThemeModeSwitch
                onValueChange={(value) => setMode(value === "light" ? "light" : "dark")}
                value={mode}
              />
            </div>
            <section
              aria-label="Documents toolbar"
              className="flex flex-wrap items-center justify-between gap-md border-y border-border py-md"
            >
              <Typography
                as="h2"
                className="inline-flex items-center gap-s font-semibold"
                variant="inherit"
              >
                <PanelsTopLeft aria-hidden="true" className="size-4" /> Documents
              </Typography>
              <div className="flex flex-wrap gap-s">
                <Button size="sm" variant="outline">
                  Filter
                </Button>
                <Button size="sm">
                  <Plus aria-hidden="true" />
                  New document
                </Button>
              </div>
            </section>
            <div className="flex flex-wrap items-center gap-md">
              <Brand href="#navigation-review-content" />
              <Wordmark initials="AL" />
              <Brand href="#navigation-review-content" kind="mark" />
            </div>
          </div>
          <ReviewSidebar collapsed />
        </div>
      </main>
    </ThemeScopeProvider>
  );
}
