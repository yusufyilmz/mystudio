import type { ComponentProps, ReactNode } from "react";

import type { BackgroundOptions } from "../../effects/background";
import type { LocalForegroundOptions } from "../../effects/foreground";
import type { CardVariants } from "./styles";

export type CardType = NonNullable<CardVariants["type"]>;
export type CardLayout = NonNullable<CardVariants["layout"]>;

export type CardAppearance = "default" | "header" | "muted" | "none" | "subtle";

/** Visual options shared by Card and the components built on it. */
export type CardOptions = BackgroundOptions & {
  /** Pointer ring and confetti confined to this card. */
  foreground?: LocalForegroundOptions;
  /** Surface treatment. Choose glass for a flat blur or liquid-glass for a refractive lens, including on slotted links. */
  type?: CardType;
  /** Figma `appearance`: overrides the surface colour and border. */
  appearance?: CardAppearance;
  /** Opt in to lift and focus styling for actionable cards. The default is static. */
  interaction?: "lift" | "static";
};

export type CardProps = Omit<ComponentProps<"article">, "title"> &
  CardOptions & {
    /** Give the card's surface to one caller-owned element, such as a link. */
    asChild?: boolean;
    /** Let content such as a popover spill past a decorated card. */
    allowOverflow?: boolean;
    fullWidth?: boolean;
    /** Replace the content or slotted child with a static skeleton until the card is ready. */
    loading?: boolean;
    /** Visible, non-interactive heading rendered beside the busy skeleton. Supplies its own announcement. */
    loadingHeading?: ReactNode;
    /** Accessible loading message. Defaults to the localized card loading text. */
    loadingLabel?: string;
    /** Stack is padded. Plain and custom stay flush without a built-in heading. Custom renders children directly. */
    layout?: CardLayout;
    title?: ReactNode;
    description?: ReactNode;
    /** Set false to hide the description (Figma `Show description`). */
    showDescription?: boolean;
    /** Set false to hide the body (Figma `Show body`). */
    showBody?: boolean;
    children?: ReactNode;
  };

export type CardSlotProps = Pick<
  CardProps,
  | "asChild"
  | "children"
  | "description"
  | "layout"
  | "loadingHeading"
  | "loadingLabel"
  | "showBody"
  | "showDescription"
  | "title"
>;
