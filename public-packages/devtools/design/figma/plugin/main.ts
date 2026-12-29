import "./code.js";
import type { EditorHost, KnownMappings } from "./live-capture.ts";
import { installReviews } from "./review-controller.ts";

declare const figma: EditorHost;
declare const __MYSTUDIO_FIGMA_CODE_MAPPINGS__: KnownMappings | undefined;

installReviews(
  figma,
  typeof __MYSTUDIO_FIGMA_CODE_MAPPINGS__ === "undefined"
    ? undefined
    : __MYSTUDIO_FIGMA_CODE_MAPPINGS__,
);
