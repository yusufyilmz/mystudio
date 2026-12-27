import { cn } from "../../styles/cn";
import { Eyebrow } from "../eyebrow";
import {
  gradientAccentClass,
  headingTextEffect,
  landingEyebrowClass,
  textEffectClass,
} from "../heading-styles";
import { Typography } from "../typography";
import type { PageHeadingProps } from "./types";

export function PageHeadingLayout({
  heading,
  titleId,
  breadcrumb,
  actions,
  children,
  className,
  textEffect = "none",
}: PageHeadingProps) {
  const Heading = `h${heading?.level ?? 2}` as const;
  const painted = headingTextEffect(textEffect);
  const titleEffect = heading?.accent ? undefined : painted;

  return (
    <header
      className={cn(
        "@container grid w-full min-w-0 gap-[25px] text-foreground max-[761px]:gap-[20px]",
        className,
      )}
      data-page-heading="landing"
    >
      {breadcrumb && (
        <div className="min-w-0 text-sm leading-normal text-muted-foreground wrap-anywhere">
          {breadcrumb}
        </div>
      )}
      {heading?.eyebrow && (
        <Eyebrow className={cn("text-muted-foreground wrap-anywhere", landingEyebrowClass)}>
          <span
            aria-hidden="true"
            className="size-[5px] shrink-0 rounded-full bg-current [box-shadow:0_0_12px_color-mix(in_srgb,var(--primary)_50%,transparent)]"
          />
          {heading.eyebrow}
        </Eyebrow>
      )}
      {heading && (
        <Heading
          className={cn(
            "wrap-anywhere text-[length:clamp(65px,6.2vw,90px)] leading-[1.02] font-[550] tracking-[-0.065em] max-[1001px]:text-[65px] max-[761px]:text-[length:clamp(62px,12vw,80px)] max-[381px]:text-[59px]",
            titleEffect && textEffectClass,
          )}
          id={titleId}
          {...titleEffect}
        >
          {heading.title}
          {heading.accent && (
            <span
              className={cn("block", gradientAccentClass, painted && textEffectClass)}
              {...painted}
            >
              {heading.accent}
            </span>
          )}
        </Heading>
      )}
      {heading?.description && (
        <Typography
          as="p"
          className="max-w-[420px] text-[15px] leading-[1.9] text-muted-foreground wrap-anywhere max-[761px]:max-w-[500px] max-[761px]:text-[14px]"
          variant="inherit"
        >
          {heading.description}
        </Typography>
      )}
      {children}
      {actions && (
        <div className="mt-[7px] flex min-w-0 flex-wrap items-center gap-[26px] max-[761px]:gap-[23px]">
          {actions}
        </div>
      )}
    </header>
  );
}
