"use client";
import { useEffect } from "react";

import { siteImagesPath, siteSettingsPath } from "@/lib/pageforge/routes";

export function legacySiteDestination(
  siteId: string,
  { hash, search }: Pick<Location, "hash" | "search">,
) {
  if (hash === "#images") return siteImagesPath(siteId) + search;
  if (hash === "#settings" || hash === "#public-handle")
    return siteSettingsPath(siteId) + search + hash;
  return null;
}
export function LegacySiteHash({ siteId }: { siteId: string }) {
  useEffect(() => {
    function follow() {
      const href = legacySiteDestination(siteId, window.location);
      if (href) window.location.replace(href);
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [siteId]);
  return null;
}
