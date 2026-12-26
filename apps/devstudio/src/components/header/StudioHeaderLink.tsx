"use client";
import type { ComponentProps } from "react";

import { RouterLink } from "@mystudio/ui/link";

export function StudioHeaderLink(props: ComponentProps<"a"> & { href: string }) {
  return /^\/studio(?:[/?#]|$)/.test(props.href) ? <RouterLink {...props} /> : <a {...props} />;
}
