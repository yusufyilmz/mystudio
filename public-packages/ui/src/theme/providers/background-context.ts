"use client";

import { createContext } from "react";

import type { ThemeBackground } from "../variables";

export const BackgroundContext = createContext<ThemeBackground>({});
