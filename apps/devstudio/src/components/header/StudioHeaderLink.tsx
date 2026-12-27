"use client";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

import { RouterLink } from "@mystudio/ui/link";

import { hasStudioDraft } from "./studio-navigation";

export function StudioHeaderLink(props: ComponentProps<"a"> & { href: string }) {
  const path = usePathname();
  return !hasStudioDraft(path ?? "") && /^\/studio(?:[/?#]|$)/.test(props.href) ? (
    <RouterLink {...props} />
  ) : (
    <a {...props} />
  );
}
