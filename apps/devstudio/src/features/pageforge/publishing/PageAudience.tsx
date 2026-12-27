"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

import { format, getMessages, type Locale } from "@internal/config/i18n";
import { Badge } from "@mystudio/ui/badge";
import { Button } from "@mystudio/ui/button";
import { Globe, Lock } from "@mystudio/ui/icons";
import { RouterLink } from "@mystudio/ui/link";
import { StudioPage } from "@mystudio/ui/studio";
import { Tag } from "@mystudio/ui/tag";

import { pagePath, previewPath, releasePath, siteSettingsPath } from "@/lib/pageforge/routes";

type Props = {
  audience: "private" | "public";
  home: boolean;
  inMenu: boolean;
  livePath?: string;
  liveTitle?: string;
  locale: Locale;
  nextPath?: string;
  pageId: string;
  result?: string;
  save: (form: FormData) => Promise<void>;
  siteId: string;
  sourceUnavailable?: boolean;
  title: string;
  token: string;
};

function Save({ label, unchanged }: { label: string; unchanged: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending || unchanged} loading={pending} type="submit">
      {label}
    </Button>
  );
}

export function PageAudience({
  audience,
  home,
  inMenu,
  livePath,
  liveTitle,
  locale,
  nextPath,
  pageId,
  result,
  save,
  siteId,
  sourceUnavailable,
  title,
  token,
}: Props) {
  const copy = getMessages(locale).pages.audience;
  const [choice, setChoice] = useState(audience);
  const available = choice === "public" && !sourceUnavailable;
  const states = [
    { label: copy.live, name: liveTitle, path: livePath, visible: Boolean(livePath) },
    { label: copy.after, name: title, path: nextPath, visible: available },
  ];
  return (
    <StudioPage
      back={{ href: pagePath(siteId, pageId), label: copy.back, native: true }}
      title={format(copy.title, { title })}
    >
      <div aria-live="polite" className="grid gap-md md:grid-cols-2">
        {states.map(({ label, visible, path, name }, index) => {
          const Icon = visible ? Globe : Lock;
          return (
            <section className="grid min-w-0 content-start gap-sm" key={label}>
              <Badge className="w-fit" variant={index === 0 ? "secondary" : "default"}>
                {label} · {visible ? copy.public : copy.private}
              </Badge>
              <div className="grid min-w-0 gap-md rounded-xl border border-border bg-card p-lg">
                <Icon aria-hidden="true" size={24} />
                <h2 className="text-xl font-semibold wrap-anywhere">
                  {visible ? name : copy.unavailable}
                </h2>
                <p className="text-sm wrap-anywhere text-muted-foreground">
                  {visible ? (path ?? copy.address) : copy.hidden}
                </p>
              </div>
            </section>
          );
        })}
      </div>
      <form action={save} className="grid gap-md">
        <input name="token" type="hidden" value={token} />
        <input name="audience" type="hidden" value={choice} />
        <fieldset className="grid gap-sm">
          <legend className="mb-sm text-xl font-semibold">{copy.choose}</legend>
          <div className="flex flex-wrap gap-sm">
            <Tag
              label={copy.privateOption}
              onClick={() => setChoice("private")}
              presentation="chip"
              selected={choice === "private"}
            />
            <Tag
              label={copy.publicOption}
              onClick={() => setChoice("public")}
              presentation="chip"
              selected={choice === "public"}
            />
          </div>
          {available && <p>{inMenu ? copy.listed : copy.unlisted}</p>}
          {choice === "public" && sourceUnavailable && <p>{copy.source}</p>}
          {home && !available && (
            <div>
              <p>{copy.home}</p>
              <Button href={siteSettingsPath(siteId)} linkAs={RouterLink} variant="link">
                {copy.replace}
              </Button>
            </div>
          )}
        </fieldset>
        <p className="text-sm text-muted-foreground">{copy.note}</p>
        {result === "saved" && choice === audience && <p role="status">{copy.saved}</p>}
        {(result === "stale" || result === "paused" || result === "invalid") && (
          <p role="alert">{copy[result]}</p>
        )}
        <div className="flex flex-wrap gap-sm">
          <Save label={copy.save} unchanged={choice === audience} />
          <Button href={previewPath(siteId, pageId)} variant="outline">
            {copy.preview}
          </Button>
          <Button href={releasePath(siteId)} linkAs={RouterLink} variant="link">
            {copy.review}
          </Button>
        </div>
      </form>
    </StudioPage>
  );
}
