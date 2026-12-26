"use client";
import { RouterLink, type RouterLinkProps } from "./RouterLink";

/** Load a likely destination when the link enters the viewport. */
export function PreloadLink(props: Omit<RouterLinkProps, "prefetch">) {
  return <RouterLink {...props} prefetch />;
}
