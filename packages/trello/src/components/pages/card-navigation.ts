import { createContext, type RefObject } from "react";
export const CardOrigin = createContext<RefObject<HTMLAnchorElement | null> | null>(null);
