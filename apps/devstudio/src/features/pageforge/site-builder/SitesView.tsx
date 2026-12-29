import type { ComponentProps } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { FormError, SiteEditor } from "@internal/pageforge/site-builder";
import { StartSite } from "@internal/pageforge/templates/ui";
import type { PageForgeSettings, PageForgeUsage } from "@internal/types";
import { Button } from "@mystudio/ui/button";
import { ArrowRight } from "@mystudio/ui/icons";
import { Input } from "@mystudio/ui/input";
import { Label } from "@mystudio/ui/label";
import { HoverPrefetchLink } from "@mystudio/ui/link";
import { PageState } from "@mystudio/ui/page-state";
import { ViewState } from "@mystudio/ui/view-state";

import {
  audiencePath,
  collectionsPath,
  newPagePath,
  pagePath,
  previewPath,
  releasePath,
  siteAppsPath,
  siteAssistantPath,
  siteImagesPath,
  sitePath,
  siteSettingsPath,
  sitesPath,
} from "@/lib/pageforge/routes";

import { LegacySiteHash } from "./LegacySiteHash";
import { RetrySitesList } from "./RetrySitesList";

type Site = { published?: boolean; id: string; handle: string | null; settings: PageForgeSettings };
const panel = "grid gap-md rounded-xl border border-border bg-card p-lg";

const field = "grid gap-xs";

export function SitesView({
  sites,
  locale = "en",
  usage,
  error,
  createSite,
}: {
  sites: Site[] | null;
  locale?: Locale;
  usage: PageForgeUsage | null;
  error?: string;
  createSite: (form: FormData) => Promise<void>;
}) {
  const { sites: labels, retry } = getMessages(locale).studio;
  return (
    <StartSite hasSites={!!sites?.length} sitesPath={sitesPath}>
      <FormError error={error} locale={locale} />
      <section data-blank="">
        <h2 className="text-xl font-semibold">{labels.blank}</h2>
        <form action={createSite}>
          <Input name="requestId" type="hidden" value={crypto.randomUUID()} />
          <Label className={field}>
            {labels.name}
            <Input maxLength={120} name="title" required />
          </Label>
          <Label className={field}>
            {labels.handle}
            <Input
              aria-describedby="blank-handle-tip"
              autoCapitalize="none"
              maxLength={50}
              minLength={3}
              name="handle"
              pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
            />
          </Label>
          <p className="text-sm text-muted-foreground" id="blank-handle-tip">
            {labels.optional}
          </p>
          <div>
            <Button type="submit">{labels.create}</Button>
          </div>
        </form>
      </section>
      <section id="my-sites">
        <div data-heading="">
          <h2>{labels.yourSites}</h2>{" "}
          {usage && (
            <p>
              {usage.sites.used} of {usage.sites.limit} site slots used ·{" "}
              {usage.plan === "pro" ? "Premium" : "Free"} plan
            </p>
          )}
        </div>
        {sites === null ? (
          <PageState
            actions={<RetrySitesList label={retry} />}
            description={labels.listRetry}
            layout="panel"
            title={labels.listError}
            variant="load-error"
          />
        ) : sites.length > 0 ? (
          <ul aria-label={labels.yourSites} className="grid gap-sm">
            {sites.map(({ id, handle, published, settings }) => (
              <li className={panel} key={id}>
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <div>
                    <h3>
                      <HoverPrefetchLink href={sitePath(id)}>{settings.title}</HoverPrefetchLink>
                    </h3>
                    <p className="text-muted-foreground">
                      {published ? labels.published : labels.privateDraft}
                      {handle && ` · /${handle}`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-sm">
                    <Button
                      aria-label={`${labels.open} · ${settings.title}`}
                      href={sitePath(id)}
                      linkAs={HoverPrefetchLink}
                    >
                      {labels.open} <ArrowRight />
                    </Button>
                    <Button
                      href={siteSettingsPath(id)}
                      linkAs={HoverPrefetchLink}
                      variant="outline"
                    >
                      {labels.settings}
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ViewState layout="stack" title={labels.empty} type="ghost" />
        )}
      </section>
    </StartSite>
  );
}

export function SiteBuilder({
  simpleEditor = false,
  ...props
}: Omit<ComponentProps<typeof SiteEditor>, "links"> & { simpleEditor?: boolean }) {
  const id = props.site.id;
  return (
    <>
      {" "}
      <LegacySiteHash siteId={id} />{" "}
      <SiteEditor
        {...props}
        links={{
          apps: siteAppsPath(id),
          assistant: siteAssistantPath(id),
          audience: (pageId) => audiencePath(id, pageId),
          collections: collectionsPath(id),
          create: simpleEditor ? `${newPagePath(id)}?editor=simple` : newPagePath(id),
          domains: `${sitePath(id)}/domains`,
          export: `/api${sitePath(id)}/export`,
          images: siteImagesPath(id) + (simpleEditor ? "?editor=simple" : ""),
          languages: `${sitePath(id)}/languages`,
          page: (pageId) => pagePath(id, pageId),
          preview: (pageId) => previewPath(id, pageId),
          release: releasePath(id),
          settings: siteSettingsPath(id) + (simpleEditor ? "?editor=simple" : ""),
          sites: sitesPath,
        }}
      />
    </>
  );
}
