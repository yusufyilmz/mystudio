import "./example-view.css";

import type { ReactNode } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import type { PortfolioProfile } from "@internal/types";
import { RouterLink } from "@mystudio/ui/link";
import { ThemePreviewFrame } from "@mystudio/ui/preview-theme";

import { platformHomeHref } from "@/lib/i18n/labels";

export function ExampleView({
  children,
  locale,
  profile,
}: {
  children: ReactNode;
  locale: Locale;
  profile: Pick<PortfolioProfile, "appearance" | "cvUrl" | "portfolioLanguage">;
}) {
  const copy = getMessages(locale).home.homeExamplePage;
  return (
    <>
      <aside
        aria-label={copy.title}
        className="flex flex-wrap justify-between gap-3 border-b border-border bg-card p-[1rem_5%] text-[0.8rem] text-foreground [&_a]:underline [&_a]:underline-offset-4"
      >
        <RouterLink href={`${platformHomeHref(locale)}#examples`}>← {copy.allExamples}</RouterLink>
        <span>{copy.notice}</span>
        {profile.cvUrl && <a href={profile.cvUrl}>{copy.downloadCv}</a>}
        <RouterLink href="/studio">{copy.createPortfolio} ↗</RouterLink>
      </aside>
      <ThemePreviewFrame
        accent={profile.appearance?.accent ?? "cyan"}
        className="platform-portfolio-example relative isolate overflow-visible! rounded-none! border-0!"
        data-example-mode={profile.appearance?.defaultTheme}
        data-keep-skip-link=""
        flat
        lang={profile.portfolioLanguage ?? "en"}
        theme={profile.appearance?.theme ?? "studio"}
      >
        {children}
      </ThemePreviewFrame>
    </>
  );
}
