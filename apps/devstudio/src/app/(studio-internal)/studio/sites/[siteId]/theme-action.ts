"use server";

import { PageForgePersistenceError } from "@internal/lib/services/pageforge-drafts";
import { pageForgeIdSchema, pageForgeSectionThemeSchema } from "@internal/types/page";

import { requirePageForgeBuilder } from "@/lib/pageforge/access/builder-access";

export async function saveSiteTheme(siteId: string, expected: unknown, proposed: unknown) {
  const drafts = await requirePageForgeBuilder();
  try {
    const id = pageForgeIdSchema.parse(siteId);
    const previous = pageForgeSectionThemeSchema.parse(expected);
    const next = pageForgeSectionThemeSchema.parse(proposed);
    const site = await drafts.readSite(id);
    if (!site) return "failed" as const;
    const serialize = (value: typeof next) =>
      JSON.stringify(pageForgeSectionThemeSchema.parse({ ...value, mode: value.mode ?? "system" }));
    const current = serialize({ ...site.settings.appearance, mode: site.settings.theme });
    if (current === serialize(next)) return "saved" as const;
    if (current !== serialize(previous)) return "stale" as const;
    const { mode = "system", ...appearance } = next;
    await drafts.updateSiteSettings(
      id,
      {
        ...site.settings,
        appearance: Object.keys(appearance).length ? appearance : undefined,
        theme: mode,
      },
      site.settings,
    );
    return "saved" as const;
  } catch (error) {
    if (error instanceof PageForgePersistenceError && error.code === "40001")
      return "stale" as const;
    return "failed" as const;
  }
}
