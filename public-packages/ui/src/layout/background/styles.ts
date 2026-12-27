import { cva } from "class-variance-authority";

import { backgroundInk } from "../../effects/background/appearance";

/** z-0 makes the root the stacking context without becoming a backdrop root, so the blur layer still sees the page behind. */
export const backgroundRoot = cva(`${backgroundInk} relative z-0 overflow-hidden`, {
  defaultVariants: { radius: "lg", shadow: "none" },
  variants: {
    radius: {
      "2xl": "rounded-2xl",
      full: "rounded-full",
      lg: "rounded-lg",
      md: "rounded-md",
      none: "rounded-none",
      sm: "rounded-sm",
      xl: "rounded-xl",
    },
    shadow: {
      lg: "shadow-lg",
      md: "shadow-md",
      none: "shadow-none",
      sm: "shadow-sm",
      xs: "shadow-xs",
    },
  },
});
