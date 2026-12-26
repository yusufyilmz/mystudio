"use client";
import NextLink from "next/link";

import type { LinkProps } from "./types";

export type RouterLinkProps = Omit<LinkProps, "variant" | "icon" | "showExternalIcon">;

import { externalDestination } from "./destination";

/** Navigate within the app without adding text styles. */
export function RouterLink({ href, prefetch, replace, scroll, rel, ...props }: RouterLinkProps) {
  const destination = href.trim();
  const blank = props.target?.toLowerCase() === "_blank";
  if (
    blank ||
    externalDestination.test(destination) ||
    destination.startsWith("#") ||
    /^\/api(?:[/?#]|$)/.test(destination) ||
    (props.download != null && props.download !== false)
  ) {
    const safeRel = blank
      ? [...new Set([...(rel?.match(/\S+/g) ?? []), "noopener", "noreferrer"])].join(" ")
      : rel;
    return <a {...props} href={destination} rel={safeRel} />;
  }
  return (
    <NextLink
      {...props}
      href={destination}
      prefetch={prefetch}
      rel={rel}
      replace={replace}
      scroll={scroll}
    />
  );
}
