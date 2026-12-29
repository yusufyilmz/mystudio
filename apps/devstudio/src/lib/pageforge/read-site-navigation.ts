import { cache } from "react";

import { getPageForgeCollections } from "@internal/lib/services/pageforge-collections";
import { getPageForgeDrafts } from "@internal/lib/services/pageforge-drafts";

/** The header, sidebar and collection list share the owner-filtered lookup for this render. */
export const readSiteForNavigation = cache(async (siteId: string) => {
  const drafts = await getPageForgeDrafts();
  return drafts.readSite(siteId);
});

/** Call after confirming the site belongs to the current workspace. */
export const readSiteCollections = cache(async (siteId: string) => {
  const collections = await getPageForgeCollections();
  return collections.list(siteId);
});
