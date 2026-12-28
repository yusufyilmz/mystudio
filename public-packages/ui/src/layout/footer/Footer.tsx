"use client";

import type { ReactNode } from "react";

import { ArrowUpRight } from "lucide-react";
import { Slot } from "radix-ui";

import { Brand, Wordmark } from "../../navigation/brand";
import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";
import { getNameInitials } from "../../utils/initials";
import { useUiText } from "../locale";
import { Separator } from "../separator";
import type { FooterLink, FooterLinkGroup, FooterProps, FooterViewport } from "./types";

export type { FooterProps, FooterViewport } from "./types";

const shellClasses = {
  desktop: "gap-xl px-lg py-xl",
  mobile: "gap-lg px-md py-lg",
  responsive: "gap-lg px-md py-lg md:gap-xl md:px-lg md:py-xl",
} satisfies Record<FooterViewport, string>;

const topClasses = {
  desktop: "flex-row justify-between",
  mobile: "flex-col gap-xl",
  responsive: "flex-col gap-xl md:flex-row md:justify-between md:gap-md",
} satisfies Record<FooterViewport, string>;

const bottomClasses = {
  desktop: "flex-row flex-wrap items-center justify-between",
  mobile: "flex-col items-start gap-lg",
  responsive:
    "flex-col-reverse items-start gap-lg md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-s",
} satisfies Record<FooterViewport, string>;

const descriptionClass = "m-0 text-sm text-muted-foreground";
const isWebLink = (href: string) => /^https?:\/\//i.test(href);

function CreateAction({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a
      className="inline-flex items-center gap-xs text-sm font-medium text-primary hover:underline"
      href={href}
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3.5" />
    </a>
  );
}

/** MyStudio attribution and invitation for a portfolio footer. */
export function FooterPlatform({
  actionHref,
  actionLabel: actionLabelProp,
  description: descriptionProp,
  homeHref = "/",
}: {
  actionHref: string;
  actionLabel?: string;
  description?: string;
  homeHref?: string;
}) {
  const uiText = useUiText("footer");
  const actionLabel = actionLabelProp === undefined ? uiText("actionLabel") : actionLabelProp;
  const description =
    descriptionProp === undefined ? uiText("buildOwnWebsiteMystudio") : descriptionProp;

  return (
    <div className="col-span-2 flex flex-col gap-md sm:col-span-1">
      <Brand href={homeHref} kind="mark" label="MyStudio" />
      <p className={descriptionClass}>{description}</p>
      <CreateAction href={actionHref}>{actionLabel}</CreateAction>
    </div>
  );
}

function contactLinks(profile: NonNullable<FooterProps["profile"]>, websiteLabel: string) {
  const visible = (field: "email" | "website" | "linkedin" | "github") =>
    Boolean(profile[field]?.trim()) && profile.websiteFields?.[field] !== false;
  const links: FooterLink[] = [];

  if (visible("email")) {
    links.push({ href: `mailto:${profile.email}`, id: "profile-email", label: profile.email });
  }
  for (const [field, label] of [
    ["website", websiteLabel],
    ["linkedin", "LinkedIn"],
    ["github", "GitHub"],
  ] as const) {
    if (visible(field) && isWebLink(profile[field])) {
      links.push({ external: true, href: profile[field], id: `profile-${field}`, label });
    }
  }
  for (const link of profile.footer?.links ?? []) {
    if (isWebLink(link.href) && link.label.trim()) links.push({ ...link, external: true });
  }
  return links;
}

function FooterNavigation({
  columns,
  label,
  platform,
  themed,
}: {
  columns: readonly FooterLinkGroup[];
  label: string;
  platform?: ReactNode;
  themed: boolean;
}) {
  const Grid = columns.length ? "nav" : "div";
  return (
    <Grid
      aria-label={columns.length ? label : undefined}
      className={cn(
        "grid w-full max-w-2xl grid-cols-2 gap-x-(--spacing-lg) gap-y-(--spacing-xl) sm:grid-cols-3",
        themed && "max-w-3xl",
      )}
    >
      {columns.map(({ title, links }) => (
        <div className="flex flex-col gap-md" key={title}>
          <h2
            className={cn(
              "font-semibold wrap-anywhere",
              themed
                ? "text-sm text-[var(--brand-highlight,var(--foreground))]"
                : "text-xs tracking-wider text-foreground uppercase",
            )}
          >
            {title}
          </h2>
          <ul className="m-0 flex list-none flex-col gap-sm p-0">
            {links.map(({ external, href, id, label: linkLabel, linkAs: Link = "a" }) => (
              <li key={id ?? href}>
                <Link
                  className={cn(
                    "inline-flex items-center gap-xs text-sm wrap-anywhere transition-colors motion-duration-fast",
                    themed
                      ? "min-h-8 text-foreground underline-offset-4 hover:underline"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  href={href}
                  rel={external ? "noopener noreferrer" : undefined}
                  target={external ? "_blank" : undefined}
                >
                  {linkLabel}
                  {external && <ArrowUpRight aria-hidden="true" className="size-3.5" />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {platform}
    </Grid>
  );
}

function FooterBrand({
  action,
  brand,
  description,
}: {
  action?: ReactNode;
  brand?: ReactNode;
  description?: ReactNode;
}) {
  if (!description && !action) return brand;
  return (
    <div className="flex max-w-xs flex-col gap-md">
      {brand}
      {description && <p className={descriptionClass}>{description}</p>}
      {action}
    </div>
  );
}

function renderTopRow(
  {
    action,
    createHref,
    brand,
    description,
    explore,
    groups,
    labels,
    navigation,
    navigationLabel,
    platform,
    profile,
    surface,
    viewport,
  }: Pick<
    FooterProps,
    | "action"
    | "createHref"
    | "brand"
    | "description"
    | "explore"
    | "labels"
    | "groups"
    | "navigation"
    | "navigationLabel"
    | "platform"
    | "profile"
    | "surface"
  > & { viewport: FooterViewport },
  uiText: ReturnType<typeof useUiText>,
) {
  const text = {
    contact: uiText("contact"),
    createCv: uiText("createCv"),
    explore: uiText("explore"),
    footer: uiText("footer"),
    footerNavigation: uiText("footerNavigation"),
    website: uiText("website"),
    ...labels,
  };
  const portfolioGroups = profile
    ? [
        { links: explore ?? [], title: text.explore },
        { links: contactLinks(profile, text.website), title: text.contact },
      ]
    : [];
  const columns = (groups ?? portfolioGroups).filter((group) => group.links.length > 0);
  if (!(brand || profile || description || action || (navigation ?? columns.length) || platform)) {
    return null;
  }

  const portfolioBrand = profile && (
    <Wordmark aria-label={profile.name} initials={getNameInitials(profile.name)} role="img" />
  );
  const portfolioDescription = profile && (profile.footer?.description?.trim() || text.footer);
  const portfolioAction = profile && !platform && createHref && (
    <CreateAction href={createHref}>{text.createCv}</CreateAction>
  );
  const groupedNavigation = (columns.length > 0 || platform) && (
    <FooterNavigation
      columns={columns}
      label={navigationLabel ?? text.footerNavigation}
      platform={platform}
      themed={surface === "themed"}
    />
  );
  return (
    <div className={cn("flex min-w-0 gap-md", topClasses[viewport])}>
      <FooterBrand
        action={action ?? portfolioAction}
        brand={brand ?? portfolioBrand}
        description={description ?? portfolioDescription}
      />
      {navigation ?? groupedNavigation}
      {navigation != null && platform}
    </div>
  );
}

/**
 * Page footer on the page background: brand and link columns, a divider, then the copyright with
 * theme and language settings. Desktop puts the copyright first and the settings at the end;
 * mobile shows the settings first and the copyright last.
 * Supply footer slots directly or pass a portfolio to use its saved content and link visibility.
 */
export function Footer({
  action,
  createHref,
  asChild,
  brand,
  children,
  className,
  contentClassName,
  copyright,
  credit,
  description,
  explore,
  groups,
  labels,
  navigation,
  navigationLabel,
  platform,
  profile,
  settings,
  surface,
  viewport = "desktop",
  ...props
}: FooterProps) {
  const uiText = useUiText("footer");
  const themed = surface === "themed";
  if (asChild) {
    return (
      <Slot.Root {...props} className={className}>
        {children}
      </Slot.Root>
    );
  }

  const top = renderTopRow(
    {
      action,
      brand,
      createHref,
      description,
      explore,
      groups,
      labels,
      navigation,
      navigationLabel,
      platform,
      profile,
      surface,
      viewport,
    },
    uiText,
  );
  const settingsGroup = settings ? (
    <div className="flex min-w-0 flex-wrap items-center gap-md">{settings}</div>
  ) : null;
  const portfolioCredit = profile && `© ${new Date().getFullYear()} ${profile.name}`;
  const footerCredit = copyright ?? credit ?? portfolioCredit;
  const copyrightLine = footerCredit ? (
    <Typography
      as="p"
      className="m-0 text-xs text-muted-foreground wrap-anywhere"
      variant="inherit"
    >
      {footerCredit}
    </Typography>
  ) : null;
  const bottom =
    settings || footerCredit ? (
      <div className={cn("flex min-w-0 gap-s", bottomClasses[viewport])}>
        {viewport === "mobile" ? settingsGroup : copyrightLine}
        {viewport === "mobile" ? copyrightLine : settingsGroup}
      </div>
    ) : null;
  const content = (
    <>
      {top}
      {top && bottom && <Separator className="shrink opacity-70" decorative />}
      {bottom}
    </>
  );

  return (
    <footer
      {...props}
      className={cn(
        "flex min-w-0 flex-col bg-transparent text-foreground",
        shellClasses[viewport],
        // Resolve palette fallbacks before overriding the semantic roles on the content.
        themed &&
          "bg-[var(--footer-surface,var(--card))] [--footer-ui-background:var(--footer-surface,var(--card))] [--footer-ui-text:var(--footer-text,var(--foreground))] [--footer-ui-subtle:var(--footer-subtle,var(--muted-foreground))] [--footer-ui-border:var(--footer-border,var(--border))]",
        className,
      )}
      data-viewport={viewport}
    >
      {contentClassName || themed ? (
        <div
          className={cn(
            "flex min-w-0 flex-col gap-[inherit]",
            themed &&
              "[--foreground:var(--footer-ui-text)] [--muted-foreground:var(--footer-ui-subtle)] [--border:var(--footer-ui-border)] [--muted:color-mix(in_srgb,var(--footer-ui-text)_12%,var(--footer-ui-background))]",
            contentClassName,
          )}
        >
          {content}
        </div>
      ) : (
        content
      )}
    </footer>
  );
}
