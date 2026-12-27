import { getMessages } from "@internal/config/i18n";
import { getPageForgeDrafts } from "@internal/lib/services/pageforge-drafts";
import { pageForgeIdSchema } from "@internal/types";
import { Brand } from "@mystudio/ui/brand";
import { PageHeader } from "@mystudio/ui/header";

import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { ProfileMenu } from "@/components/account-menu";
import { PageLanguage } from "@/components/page-language/PageLanguage";
import { studioFieldClass } from "@/components/styles/studio-field";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { studioLayoutLabels } from "@/lib/i18n/labels";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { sitePath, sitesPath } from "@/lib/pageforge/routes";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

import { StudioHeaderLink } from "./StudioHeaderLink";

/** Loads the Studio header for a URL: the member's links, open site and account tools. */
export async function StudioRouteHeader({ path }: { path: string }) {
  const action = await getHomeAction();
  const locale = await getInterfaceLocale(path);
  const canBuild = action.signedIn && isPageForgeEnabled();
  const id = pageForgeIdSchema.safeParse(path.split("/")[3]);
  const activeSite =
    canBuild && id.success && path.startsWith(`${sitesPath}/`)
      ? await getPageForgeDrafts()
          .then((drafts) => drafts.readSite(id.data))
          .catch(() => null)
      : null;
  const links = canBuild
    ? [{ href: sitesPath, label: getMessages(locale).studio.shell.sites }]
    : [];
  if (activeSite) links.push({ href: sitePath(activeSite.id), label: activeSite.settings.title });
  const copy = studioLayoutLabels(locale, links);
  return (
    <div className={`contents ${studioFieldClass}`}>
      <PageHeader
        brand={
          <Brand aria-label="MyStudio" className="max-lg:[&>span]:hidden" href={copy.homeHref} />
        }
        context="studio"
        language={
          action.signedIn ? (
            <PageLanguage compact locale={locale} saveLocaleAction={saveAccountLocaleAction} />
          ) : undefined
        }
        navigation={{
          items: copy.links.map((link) => ({ ...link, linkAs: StudioHeaderLink })),
          label: copy.labels.navigation,
        }}
        profileMenu={<ProfileMenu action={action} protectDraft={path.endsWith("/edit")} />}
        signedIn={action.signedIn}
        theme
      />
    </div>
  );
}
