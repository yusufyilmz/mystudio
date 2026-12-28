import { cva, type VariantProps } from "class-variance-authority";

import { hoverEffectClass } from "../../effects/ControlLayers";
import { linkUnderline } from "../../styles/accent-line";

export const buttonAuroraLayer =
  "bg-[radial-gradient(60%_50%_at_20%_20%,color-mix(in_oklab,var(--primary)_35%,transparent),transparent),radial-gradient(50%_45%_at_80%_30%,color-mix(in_oklab,var(--accent)_var(--button-aurora-tint,30%),transparent),transparent)]";

/* Every variant shares these heights, so buttons line up side by side. */
const sizeClass = {
  lg: "h-9 gap-1 px-3 text-sm",
  md: "h-8 gap-1 px-3 text-sm",
  sm: "h-7 gap-1 px-2.5 text-[13px]",
  xl: "h-10 gap-1 px-4 text-sm",
} as const;

const landingSize =
  "min-h-[48px] gap-[30px] rounded-[6px] px-[20px] py-[14px] text-sm no-underline transition-[transform,box-shadow,background-color,border-color] duration-200 ease-[ease] motion-reduce:transition-none [&:hover]:[box-shadow:0_7px_24px_color-mix(in_srgb,var(--primary)_15%,transparent)] [&:hover]:[transform:translateY(-2px)] motion-reduce:[&:hover]:[transform:none]";

const mutedDisabled =
  "disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground";

export const buttonVariants = Object.assign(
  cva(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap font-medium rounded-lg border border-transparent select-none cursor-pointer [--motion-press-duration:var(--transition-base)] transition-[color,background-color,border-color,box-shadow,scale,translate] duration-[calc(var(--transition-base)*var(--motion-scale,1))] ease-(--easing-standard) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:cursor-not-allowed aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
      compoundVariants: [
        {
          className:
            "text-inherit hover:bg-primary-lighter disabled:bg-transparent disabled:opacity-60",
          size: ["icon-xs", "icon-sm", "icon-md", "icon-lg", "icon-xl"],
          variant: "ghost",
        },
        // Large marketing-page call to action. Listed last, so it wins over the variant classes.
        {
          className: landingSize,
          size: "landing",
          variant: ["primary", "outline", "secondary", "glass"],
        },
        // A quiet second action beside the filled one.
        { className: "h-8 gap-3 text-sm", size: "landing", variant: "link" },
      ],
      defaultVariants: { size: "md", variant: "primary" },
      variants: {
        size: {
          "icon-lg": "size-9",
          "icon-md": "size-8",
          "icon-sm": "size-7 rounded-md",
          "icon-xl": "size-10",
          "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
          landing: "",
          lg: sizeClass.lg,
          md: sizeClass.md,
          sm: sizeClass.sm,
          xl: sizeClass.xl,
          xs: "h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        },
        variant: {
          destructive: `border-[color:var(--button-danger-fill,var(--destructive))] bg-[color:var(--button-danger-fill,var(--destructive))] text-[color:var(--button-danger-text,var(--destructive-foreground))] hover:bg-[color:var(--button-danger-fill,var(--destructive))]/90 ${mutedDisabled}`,
          ghost: `border-0 bg-transparent text-muted-foreground shadow-none hover:bg-muted hover:text-foreground ${mutedDisabled}`,
          glass: "liquid-glass text-foreground disabled:opacity-60",
          link: `rounded-none border-0 bg-transparent px-0 text-foreground shadow-none hover:text-primary disabled:opacity-60 ${linkUnderline}`,
          outline: `border-primary/30 bg-card/30 text-foreground backdrop-blur-md hover:border-primary hover:bg-primary-lighter ${mutedDisabled}`,
          primary:
            "border-transparent bg-primary bg-linear-to-b from-primary-foreground/15 via-transparent via-35% to-foreground/45 text-primary-foreground hover:bg-primary-hover hover:shadow-md hover:shadow-primary/25 disabled:opacity-60",
          secondary: `bg-secondary text-secondary-foreground hover:bg-secondary-hover ${mutedDisabled}`,
        },
      },
    },
  ),
  { hoverEffectClass },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
