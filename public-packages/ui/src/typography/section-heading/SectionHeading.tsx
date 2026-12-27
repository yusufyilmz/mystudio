import { cn } from "../../styles/cn";
import { Eyebrow } from "../eyebrow";
import {
  gradientAccentClass,
  headingTextEffect,
  landingEyebrowClass,
  textEffectClass,
} from "../heading-styles";
import { Typography } from "../typography";
import { responsiveSectionHeadingSizes, sectionHeadingSizes } from "./styles";
import type { SectionHeadingLevel, SectionHeadingProps } from "./types";

const headingTags: Record<SectionHeadingLevel, "h1" | "h2" | "h3"> = { 1: "h1", 2: "h2", 3: "h3" };

/** Give a section a semantic heading with optional supporting content. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  level,
  size = "md",
  layout = "standalone",
  sticky = false,
  accent,
  actions,
  actionLayout = "stacked",
  stat,
  textEffect = "none",
  className,
}: SectionHeadingProps) {
  const Heading = headingTags[level];
  const responsive = layout !== "standalone";
  const sizes = responsive ? responsiveSectionHeadingSizes : sectionHeadingSizes;
  const painted = headingTextEffect(textEffect);
  const titleEffect = accent ? undefined : painted;
  const inline = Boolean(actions) && actionLayout === "inline";

  return (
    <div
      className={cn(
        "section-frame-heading @container min-w-0",
        sticky &&
          "md:sticky md:top-(--section-sticky-top,var(--page-banner-top,0px)) md:self-start",
        inline ? "flex flex-wrap items-center gap-lg" : "grid gap-s",
        className,
      )}
      data-heading-layout={layout}
    >
      <div
        className={cn(
          "grid min-w-0 gap-lg",
          inline && "flex-[1_1_24rem]",
          responsive &&
            stat &&
            "@min-[701px]:grid-cols-[minmax(0,15fr)_minmax(0,7fr)] @min-[701px]:items-center @min-[701px]:gap-2xl",
        )}
      >
        <div
          className={cn(
            "grid min-w-0 gap-sm",
            layout === "split" &&
              description &&
              "@min-[48rem]:grid-cols-[3fr_2fr] @min-[48rem]:items-end @min-[48rem]:gap-md",
          )}
        >
          <div className="grid min-w-0 gap-s">
            {eyebrow && (
              <Eyebrow className={cn(landingEyebrowClass, "wrap-anywhere")}>{eyebrow}</Eyebrow>
            )}
            <Heading
              className={cn(
                "m-0 text-balance font-semibold leading-[1.15] tracking-tight wrap-anywhere",
                sizes[size],
                titleEffect && textEffectClass,
              )}
              {...titleEffect}
              data-heading-size={size}
              id={id}
            >
              {title}
              {accent && (
                <>
                  {" "}
                  <span
                    className={cn("block", painted ? textEffectClass : gradientAccentClass)}
                    {...painted}
                  >
                    {accent}
                  </span>
                </>
              )}
            </Heading>
          </div>
          {description && (
            <Typography
              as="p"
              className="m-0 max-w-prose text-pretty text-muted-foreground wrap-anywhere"
              variant="inherit"
            >
              {description}
            </Typography>
          )}
        </div>
        {stat && <HeadingStat responsive={responsive} stat={stat} />}
      </div>
      {actions && (
        <div
          className={cn(
            "flex min-w-0 max-w-full gap-s [&>*]:max-w-full",
            actionLayout === "compact" ? "w-full flex-col [&>*]:w-full" : "flex-wrap items-center",
          )}
          data-action-layout={actionLayout}
        >
          {actions}
        </div>
      )}
    </div>
  );
}

function HeadingStat({
  stat,
  responsive,
}: {
  stat: NonNullable<SectionHeadingProps["stat"]>;
  responsive: boolean;
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 border-primary wrap-anywhere",
        responsive
          ? "border-s ps-[calc(1.25rem-1px)] @min-[701px]:ps-[calc(var(--spacing-xl)-1px)]"
          : "gap-xs border-s-2 ps-[var(--spacing-md)]",
      )}
    >
      <div className="flex flex-wrap items-baseline gap-x-[var(--spacing-md)] gap-y-1">
        <Typography
          as="p"
          className={cn(
            "m-0 text-[4rem] leading-none tabular-nums text-primary",
            responsive
              ? "font-medium tracking-[-0.07em] @min-[48rem]:text-7xl @min-[72rem]:text-8xl"
              : "font-semibold tracking-tight",
          )}
          variant="inherit"
        >
          {stat.value}
        </Typography>
        <Typography
          as="p"
          className={cn("m-0 text-sm leading-normal", responsive && "font-medium")}
          variant="inherit"
        >
          {stat.label}
        </Typography>
      </div>
      {stat.description && (
        <Typography
          as="p"
          className={cn(
            "m-0 text-sm text-muted-foreground",
            responsive &&
              "max-w-[15.3125rem] py-[0.625rem] text-[15px] leading-[1.6] text-foreground @min-[48rem]:pt-md @min-[48rem]:pb-lg @min-[48rem]:text-lg @min-[48rem]:leading-[1.6]",
          )}
          variant="inherit"
        >
          {stat.description}
        </Typography>
      )}
      {stat.caption && (
        <Typography
          as="p"
          className={cn(
            "m-0 font-mono text-[10px] tracking-wide text-muted-foreground uppercase",
            responsive && "text-[9px] leading-normal tracking-[0.12em]",
          )}
          variant="inherit"
        >
          {stat.caption}
        </Typography>
      )}
    </div>
  );
}
