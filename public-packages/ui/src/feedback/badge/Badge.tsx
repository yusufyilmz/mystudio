import type { ComponentProps } from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../styles/cn";
import { pillBase, smallPill } from "../pill-styles";

export const badgeVariants = cva(
  [
    pillBase,
    smallPill,
    "shrink-0 justify-center gap-xs overflow-hidden border-transparent [&_svg]:pointer-events-none [&_svg]:size-3",
  ],
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        ghost: "text-foreground",
        link: "text-primary",
        outline: "border-border text-foreground",
        secondary: "bg-muted text-foreground",
      },
    },
  },
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;

export type BadgeProps = ComponentProps<"span"> & BadgeVariants;

/** A short, non-interactive status or count. Use Tag for categories and filters. */
export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      data-slot="badge"
      data-variant={variant}
      {...props}
    />
  );
}
