"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Next retains unmatched slots on soft navigation. A catch-all inside a route
// group also matches sibling groups and makes their pages unreachable.
export function RouteOverlay({ children, path }: { children: ReactNode; path: string }) {
  return usePathname() === path ? children : null;
}
