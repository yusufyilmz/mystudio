import { cva, type VariantProps } from "class-variance-authority";

export const cardVariants = cva(
  "relative flex min-w-0 flex-col rounded-xl border text-card-foreground motion-safe:transition-[background-color,box-shadow,border-color,filter,translate,scale,transform] motion-safe:duration-[calc(var(--transition-fast)*var(--motion-scale,1))]",
  {
    defaultVariants: { layout: "stack", type: "default" },
    variants: {
      layout: {
        custom: "gap-0 p-0",
        plain: "gap-s border-transparent bg-transparent p-0",
        stack: "gap-md p-md",
      },
      type: {
        default: "border-border/75 bg-card shadow-md",
        elevated: "border-border/75 bg-card shadow-lg",
        ghost: "border-transparent bg-transparent shadow-none",
        // Cards use the XL blur at rest. Explicit intensity scopes control the material.
        glass: "shadow-lg [&:not([data-effect-intensity]_*)]:[--effect-glass-blur:var(--blur-xl)]",
        gradient:
          "border-border/75 bg-gradient-to-br from-primary/35 via-card to-accent/40 shadow-md",
        outline: "border-border bg-transparent shadow-md",
        subtle: "border-border/50 bg-muted shadow-md",
      },
    },
  },
);

/** Actionable cards get a visible focus ring and optional elevation. */
export const cardInteractionVariants = cva("", {
  defaultVariants: { interaction: "static" },
  variants: {
    interaction: {
      lift: "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:shadow-lg [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_srgb,var(--primary)_8%,var(--card))] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-lg [@media(hover:none)]:[--effect-allow-motion:0]",
      static: "",
    },
  },
});

export type CardVariants = VariantProps<typeof cardVariants>;

/** Figma `appearance`. Overrides the surface colour and border that `type` sets. */
export const cardAppearanceVariants = cva("", {
  defaultVariants: { appearance: "default" },
  variants: {
    appearance: {
      default: "",
      header: "bg-gradient-to-b from-primary/40 to-card",
      muted: "bg-gradient-to-br from-foreground/15 to-muted",
      none: "border-dashed bg-transparent shadow-none",
      subtle: "bg-gradient-to-br from-accent/55 to-card",
    },
  },
});

/** Figma `pattern`. A faint dot or grid texture behind the content. */
export const cardPatternVariants = cva(
  "pointer-events-none absolute inset-0 -z-10 bg-center bg-[length:20px_20px] opacity-35",
  {
    variants: {
      pattern: {
        dots: "bg-[radial-gradient(circle_at_1px_1px,var(--muted-foreground)_1px,transparent_0)]",
        grid: "bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)]",
      },
    },
  },
);
