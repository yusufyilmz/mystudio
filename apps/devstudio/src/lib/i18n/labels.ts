import { format, getMessages, type Locale } from "@internal/config/i18n";
import { getPortfolioCopy } from "@internal/types";

export type PlatformAction = { href: string; signedIn: boolean };

export const platformHomeHref = (locale: Locale) => (locale === "tr" ? "/tr" : "/");

export function platformFooterLabels(
  locale: Locale,
  action: PlatformAction | undefined,
  homePage = false,
) {
  const { home, legal } = getMessages(locale);
  const homeHref = platformHomeHref(locale);
  const prefix = homePage ? "" : homeHref;
  const homeFooter = home.homeFooter;
  return {
    footerGroups: [
      {
        links: [
          ...(action
            ? [
                {
                  href: action.href,
                  label: action.signedIn ? homeFooter.openStudio : homeFooter.signIn,
                },
              ]
            : []),
          { href: "/studio/billing", label: homeFooter.plans },
        ],
        title: homeFooter.studio,
      },
      {
        links: [
          { href: `${prefix}#examples`, label: homeFooter.websiteExamples },
          { href: `${prefix}#features`, label: homeFooter.exploreStudioFeatures },
          { href: `${prefix}#section-library`, label: homeFooter.exploreHowItWorks },
        ],
        title: homeFooter.explore,
      },
      {
        links: [
          { href: `${prefix}#questions`, label: homeFooter.commonQuestions },
          { href: "/auth/privacy", label: legal.privacy.title },
          { href: "/auth/terms", label: legal.terms.title },
          {
            external: true,
            href: "https://github.com/yusufyilmz/mystudio",
            label: homeFooter.sourceOnGitHub,
          },
        ],
        title: homeFooter.resources,
      },
    ],
    footerLabels: {
      createWebsite: homeFooter.createWebsite,
      credit: format(home.homeFooter.credit, { year: new Date().getFullYear() }),
      description: homeFooter.description,
      navigation: getPortfolioCopy(locale).footerNavigation,
    },
    homeHref,
  };
}

export function platformNavigation(locale: Locale, homePage: boolean) {
  const { home } = getMessages(locale);
  const homeHref = platformHomeHref(locale);
  const prefix = homePage ? "" : homeHref;
  const copy = { ...home.homeHeader, ...home.homeLanding.nav, skip: home.homePage.skipToContent };
  return {
    homeHref,
    labels: copy,
    links: [
      { href: `${prefix}#examples`, label: copy.examples },
      { href: `${prefix}#start`, label: copy.start },
      { href: `${prefix}#features`, label: copy.studio },
      { href: `${prefix}#themes`, label: copy.themes },
      { href: `${prefix}#section-library`, label: copy.sections },
      { href: `${prefix}#questions`, label: copy.navQuestions },
    ],
  };
}

export function studioLayoutLabels(locale: Locale, links: { href: string; label: string }[]) {
  const { studio } = getMessages(locale);
  const workspace = { href: "/studio", signedIn: true };
  const layout = platformFooterLabels(locale, workspace);
  const copy = studio.shell;
  return {
    ...layout,
    labels: copy,
    links: [
      { href: workspace.href, label: copy.workspace },
      ...links,
      { href: `${layout.homeHref}#examples`, label: copy.examples },
      { href: `${layout.homeHref}#questions`, label: copy.help },
    ],
  };
}
