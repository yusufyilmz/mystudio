import type { ReactNode } from "react";

import type { Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { PageHeader } from "@mystudio/ui/header";
import { ThemeSettingsToggle } from "@mystudio/ui/theme/controls";

import { studioFieldClass } from "@/components/styles/studio-field";
import { studioLayoutLabels } from "@/lib/i18n/labels";

import { StudioHeaderLink } from "./StudioHeaderLink";

export type StudioHeaderProps = {
  /** Links to the workspace pages this member may open, after "Workspace". */
  links: { href: string; label: string }[];
  locale: Locale;
  native?: boolean;
  /** Account and workspace controls at the end of the header. */
  tools?: ReactNode;
};

/** The header of the signed-in workspace. */
export function StudioHeader({ links, locale, tools, native }: StudioHeaderProps) {
  const copy = studioLayoutLabels(locale, links);
  return (
    // `contents` keeps the header sticky against the page rather than this wrapper.
    <div className={`contents ${studioFieldClass}`}>
      <PageHeader
        actions={tools}
        brand={
          <Brand aria-label="MyStudio" className="max-lg:[&>span]:hidden" href={copy.homeHref} />
        }
        context="studio"
        linkAs={native ? undefined : StudioHeaderLink}
        links={copy.links}
        menuLabel={copy.labels.navigation}
        navigationLabel={copy.labels.navigation}
        settings={
          <ThemeSettingsToggle
            companionLabels={copy.companionLabels}
            labels={{ dark: copy.labels.switchToDark, light: copy.labels.switchToLight }}
          />
        }
      />
    </div>
  );
}
