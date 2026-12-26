"use client";
import { useState } from "react";

import { RouterLink, type RouterLinkProps } from "./RouterLink";

/** Wait for pointer or keyboard interest before loading the destination. */
export function HoverPrefetchLink({
  onPointerEnter,
  onFocus,
  ...props
}: Omit<RouterLinkProps, "prefetch">) {
  const [requested, setRequested] = useState<string>();
  return (
    <RouterLink
      {...props}
      onFocus={(event) => {
        setRequested(props.href);
        onFocus?.(event);
      }}
      onPointerEnter={(event) => {
        setRequested(props.href);
        onPointerEnter?.(event);
      }}
      prefetch={requested === props.href}
    />
  );
}
