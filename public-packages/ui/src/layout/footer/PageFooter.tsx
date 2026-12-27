"use client";

import type { ReactNode } from "react";

import { ArrowUpRight, Palette } from "lucide-react";

import { Button } from "../../actions/button";
import { Brand } from "../../navigation/brand";
import { Link } from "../../navigation/link";
import { cn } from "../../styles/cn";
import { type ThemeModeSwitchProps, ThemeSettingsToggle } from "../../theme/controls";
import { useUiText } from "../locale";
import { Footer } from "./Footer";
import { FooterThemeMode } from "./FooterThemeMode";
import type { FooterLinkGroup, FooterProps } from "./types";

const platformDefaults = {
  createWebsite: "Create your website",
  description: "Build something that feels like you, and manage it all in one place.",
  navigation: "Footer navigation",
};

type PageFooterBaseProps = Pick<
  FooterProps,
  | "action"
  | "className"
  | "contentClassName"
  | "copyright"
  | "credit"
  | "description"
  | "groups"
  | "navigationLabel"
> & {
  /** Add a shortcut to appearance settings next to the mode switch. */
  appearance?: boolean;
  /** Language control beside the theme mode. */
  language?: ReactNode;
  /** Translated names for the theme mode control. */
  themeLabels?: ThemeModeSwitchProps["labels"];
  /** Replaces the theme mode, appearance and language controls. */
  settings?: ReactNode;
};

export type PageFooterPlatformProps = {
  /** Use MyStudio branding and copy for a platform footer. */
  variant: "platform";
  brand?: ReactNode;
  createHref?: string;
  footerGroups?: readonly FooterLinkGroup[];
  footerLabels?: Partial<typeof platformDefaults> & { credit?: string };
  homeHref?: string;
};

export type PageFooterProps = PageFooterBaseProps &
  ({ brand: ReactNode; variant?: never } | PageFooterPlatformProps);

/** A responsive page footer with theme controls and optional MyStudio platform defaults. */
export function PageFooter(props: PageFooterProps) {
  const uiText = useUiText("pageFooter");
  const platform = props.variant === "platform" ? props : undefined;
  const copy = {
    createWebsite: uiText("createWebsite", platformDefaults.createWebsite),
    description: uiText("description", platformDefaults.description),
    navigation: uiText("navigation", platformDefaults.navigation),
    ...platform?.footerLabels,
  };
  const brand = props.brand ?? (platform ? <Brand href={platform.homeHref ?? "/"} /> : undefined);
  const action =
    props.action ??
    (platform?.createHref ? (
      <Link
        className="inline-flex items-center gap-xs text-sm font-medium no-underline hover:underline"
        href={platform.createHref}
        prefetch={false}
      >
        {copy.createWebsite}
        <ArrowUpRight aria-hidden="true" size={14} />
      </Link>
    ) : undefined);
  const className = cn(platform && "border-t border-border/70 bg-card", props.className);
  const contentClassName = cn("mx-auto w-full max-w-[1200px]", props.contentClassName);
  const credit =
    props.credit ??
    (platform
      ? (platform.footerLabels?.credit ?? `© ${new Date().getFullYear()} MyStudio`)
      : undefined);

  return (
    <Footer
      action={action}
      brand={brand}
      className={className}
      contentClassName={contentClassName}
      copyright={props.copyright}
      credit={credit}
      description={props.description ?? (platform ? copy.description : undefined)}
      groups={props.groups ?? platform?.footerGroups}
      navigationLabel={props.navigationLabel ?? (platform ? copy.navigation : undefined)}
      settings={
        <div className="flex flex-wrap items-center gap-s md:me-[var(--footer-control-inset,0px)]">
          {props.settings ?? (
            <>
              <FooterThemeMode labels={props.themeLabels} />
              {props.appearance && (
                <ThemeSettingsToggle
                  trigger={
                    <Button
                      aria-label={uiText("appearance", "Customize appearance")}
                      size="icon-lg"
                      variant="ghost"
                    >
                      <Palette aria-hidden="true" size={18} />
                    </Button>
                  }
                />
              )}
              {props.language}
            </>
          )}
        </div>
      }
      viewport="responsive"
    />
  );
}
