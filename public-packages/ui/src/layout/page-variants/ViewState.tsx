import "./page-state.css";

import { type ComponentProps, type ReactNode, useId } from "react";

import { Card, type CardOptions, type CardProps } from "../../cards/card";
import { cn } from "../../styles/cn";
import { SectionHeading, type SectionHeadingProps } from "../../typography/section-heading";
import { isLocalLayout, viewStateStyles as styles } from "./styles";

export type ViewStateLayout = keyof typeof styles.layout;

export type ViewStateProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  level?: SectionHeadingProps["level"];
} & Pick<CardProps, "loading"> &
  Omit<CardOptions, "interaction" | "hoverEffect"> &
  Pick<SectionHeadingProps, "textEffect" | "actions" | "accent"> &
  Pick<ComponentProps<"section">, "className" | "id" | "lang" | "style" | "dir"> & {
    layout?: ViewStateLayout;
    /** Title size. Use level for the heading hierarchy. */
    headingSize?: SectionHeadingProps["size"];
    /** Announce only the text. Interactive actions stay outside the live region. */
    announcement?: "alert" | "status" | "off";
    icon?: ReactNode;
    tone?: keyof typeof styles.tone;
    "data-slot"?: string;
    "data-variant"?: string;
  };

/** A custom message with a static Card, a SectionHeading and optional actions. */
export function ViewState({
  accent,
  actions,
  loading = false,
  announcement = loading ? "status" : "off",
  className,
  "data-slot": slot = "view-state",
  "data-variant": variant,
  description,
  dir,
  eyebrow,
  headingSize,
  icon,
  id,
  lang,
  layout = "page",
  level,
  style,
  textEffect,
  title,
  tone = "neutral",
  ...card
}: ViewStateProps) {
  const titleId = useId();
  const inline = layout === "inline";
  const stacked = inline || layout === "stack";
  const local = isLocalLayout(layout);
  const heading = { accent, description, eyebrow, level: level ?? (local ? 3 : 1), title };

  const message = (
    <div
      className={cn("min-w-0", inline ? "@lg:flex-1" : "w-full")}
      role={announcement === "off" ? undefined : announcement}
    >
      <SectionHeading
        {...heading}
        className={cn(!stacked && "[&_p]:mx-auto", local && !headingSize && "gap-xs text-sm")}
        id={titleId}
        layout="responsive"
        size={headingSize ?? (local ? "sm" : "md")}
        textEffect={textEffect}
      />
    </div>
  );

  return (
    <section
      aria-labelledby={titleId}
      className={cn(styles.shell, styles.layout[layout], className)}
      data-page-state={layout}
      data-slot={slot}
      data-variant={variant}
      dir={dir}
      id={id}
      lang={lang}
      style={style}
    >
      <Card
        {...card}
        className={cn(
          styles.card,
          stacked ? styles.stacked : styles.centered,
          inline && styles.inline,
          local ? "p-md" : "px-md py-xl sm:px-xl",
        )}
        fullWidth
        interaction="static"
        layout="custom"
        loading={loading}
        loadingHeading={message}
      >
        {icon && (
          <span
            aria-hidden="true"
            className={cn(styles.icon, styles.tone[tone], layout === "stack" && "shadow-sm")}
          >
            {icon}
          </span>
        )}
        {message}
        {actions && (
          <div
            className={cn(
              styles.actions,
              !stacked && "justify-center",
              inline && "@lg:ms-auto @lg:justify-end",
            )}
          >
            {actions}
          </div>
        )}
      </Card>
    </section>
  );
}
