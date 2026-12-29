import { getMessages } from "@internal/config/i18n";
import { pageForgeIdSchema } from "@internal/types";
import { Brand } from "@mystudio/ui/brand";

import { saveAccountLocaleAction } from "@/actions/account/save-account-locale";
import { ProfileMenu } from "@/components/account-menu";
import { PageLanguage } from "@/components/page-language/PageLanguage";
import { studioFieldClass } from "@/components/styles/studio-field";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { studioLayoutLabels } from "@/lib/i18n/labels";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { readSiteForNavigation } from "@/lib/pageforge/read-site-navigation";
import { sitePath, sitesPath } from "@/lib/pageforge/routes";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

import { StudioHeader } from "./StudioHeader";

/** Loads the Studio header for a URL: the member's links, open site and account tools. */
export async function StudioRouteHeader({ path }: { path: string }) {
  const action = await getHomeAction();
  const locale = await getInterfaceLocale(path);
  const canBuild = action.signedIn && isPageForgeEnabled();
  const id = pageForgeIdSchema.safeParse(path.split("/")[3]);
  const activeSite =
    canBuild && id.success && path.startsWith(`${sitesPath}/`)
      ? await readSiteForNavigation(id.data).catch(() => null)
      : null;
  const links = canBuild
    ? [{ href: sitesPath, label: getMessages(locale).studio.shell.sites }]
    : [];
  const copy = studioLayoutLabels(locale, links);
  return (
    <div className={`contents ${studioFieldClass}`}>
      <StudioHeader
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
          items: copy.links,
          label: copy.labels.navigation,
        }}
        path={path}
        profileMenu={<ProfileMenu action={action} protectDraft={path.endsWith("/edit")} />}
        signedIn={action.signedIn}
        siteLink={
          activeSite
            ? { href: sitePath(activeSite.id), label: activeSite.settings.title }
            : undefined
        }
        theme
      />
    </div>
  );
}
