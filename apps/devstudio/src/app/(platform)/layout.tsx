"use client";

import { type ReactNode, useRef } from "react";

import {
  type LibrarySearch,
  LibrarySearchContext,
} from "@/components/layout/library-search-context";
import { RouteOverlay } from "@/components/layout/RouteOverlay";

export default function PlatformRoute({
  children,
  auth,
}: {
  children: ReactNode;
  auth: ReactNode;
}) {
  const searchLibrary = useRef<LibrarySearch>(null);
  return (
    // Keep the sticky header and floating assistant beneath dialogs portaled to the body.
    <div className="isolate">
      <LibrarySearchContext.Provider value={searchLibrary}>
        {children}
      </LibrarySearchContext.Provider>
      <RouteOverlay path="/login">{auth}</RouteOverlay>
    </div>
  );
}
