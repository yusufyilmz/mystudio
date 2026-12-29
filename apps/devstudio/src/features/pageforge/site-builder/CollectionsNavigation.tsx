"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { getMessages, type Locale } from "@internal/config/i18n";
import type { PageForgeCollectionDraft } from "@internal/types";
import { Button } from "@mystudio/ui/button";
import { HoverPrefetchLink } from "@mystudio/ui/link";
import { PageMain } from "@mystudio/ui/page-shell";

import { collectionsPath } from "@/lib/pageforge/routes";

export function CollectionsNavigation({
  collections,
  locale,
  siteId,
}: {
  collections: Pick<PageForgeCollectionDraft, "slug" | "title">[];
  locale: Locale;
  siteId: string;
}) {
  const base = collectionsPath(siteId);
  const pathname = usePathname() ?? base;
  const suffix = useSearchParams().get("editor") === "simple" ? "?editor=simple" : "";
  const labels = getMessages(locale).studio.collections;

  return (
    <PageMain className="pb-0" width="xl">
      <nav aria-label={labels.title} className="flex flex-wrap gap-sm">
        <Button
          aria-current={pathname === base ? "page" : undefined}
          href={base + suffix}
          linkAs={HoverPrefetchLink}
          variant="outline"
        >
          {labels.new}
        </Button>
        {collections.map(({ slug, title }) => {
          const href = collectionsPath(siteId, slug);
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Button
              aria-current={active ? "page" : undefined}
              href={href + suffix}
              key={slug}
              linkAs={HoverPrefetchLink}
              variant="outline"
            >
              {title}
            </Button>
          );
        })}
      </nav>
    </PageMain>
  );
}
