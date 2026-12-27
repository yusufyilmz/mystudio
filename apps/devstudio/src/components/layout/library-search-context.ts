"use client";

import { createContext, type RefObject } from "react";

/** The library owns its filter, including while its previews are loading. */
export type LibrarySearch = (query: string) => void;
export const LibrarySearchContext = createContext<RefObject<LibrarySearch | null> | null>(null);
