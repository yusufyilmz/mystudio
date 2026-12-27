import "./hero-block.css";

import type { ReactNode } from "react";

import { cn } from "../../styles/cn";
import { PageHeading } from "../../typography/page-heading";
import { HeroSurface } from "../hero-surface";
import { OrbitHero } from "./OrbitHero";
import type { HeroBlockProps } from "./types";

/** Introduce a page with a heading, supporting copy, actions and an optional visual. */
export function HeroBlock(props: HeroBlockProps) {
  return props.layout === "hero-orbit" ? <OrbitHero {...props} /> : <FramedHero {...props} />;
}

function FramedHero({
  title,
  headingId,
  headingLevel,
  phrases,
  phraseLabels,
  eyebrow,
  description,
  actions,
  notes,
  visual,
  alignment = "left",
  layout,
  background,
  light: _light,
  className,
  children,
  ...props
}: HeroBlockProps) {
  const cinematic = layout === "hero-cinematic";
  const centered = layout === "hero-centered";
  const cover = layout === "hero-cover";
  const imageCover = cover && Boolean(visual);
  const copy = (
    <HeroCopy
      actions={actions}
      cinematic={cinematic}
      description={description}
      eyebrow={eyebrow}
      headingId={headingId}
      headingLevel={headingLevel}
      imageCover={imageCover}
      notes={notes}
      phraseLabels={phraseLabels}
      phrases={phrases}
      title={title}
    />
  );
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "grid min-w-0 items-center gap-lg md:gap-xl",
        !layout && Boolean(visual) && "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]",
        centered && "justify-items-center text-center",
        "section-hero-block",
        className,
      )}
      data-alignment={centered || cinematic ? "center" : alignment}
      data-section-layout={layout}
      {...props}
    >
      {cinematic ? (
        <HeroSurface {...background} variant="cinematic">
          {copy}
        </HeroSurface>
      ) : (
        <HeroPanel centered={centered} cover={cover} visual={visual}>
          {copy}
        </HeroPanel>
      )}
      {!cover && !cinematic && <HeroVisual centered={centered} visual={visual} />}
      {children}
    </section>
  );
}

const COVER_CLASS_NAME =
  "relative isolate min-h-[20rem] content-end overflow-hidden rounded-xl border border-border/70 bg-linear-to-br from-card to-muted/40 p-lg sm:min-h-[27rem] sm:p-xl";

function HeroPanel({
  centered,
  children,
  cover,
  visual,
}: {
  centered: boolean;
  children: ReactNode;
  cover: boolean;
  visual: ReactNode;
}) {
  const imageCover = cover && Boolean(visual);
  return (
    <div
      className={cn(
        "grid min-w-0 gap-md",
        centered && "justify-items-center",
        cover && COVER_CLASS_NAME,
        imageCover && "text-white",
      )}
    >
      {imageCover && (
        <div className="absolute inset-0 -z-10 [&_.work-media]:h-full [&_img]:h-full [&_img]:w-full [&_img]:rounded-none [&_img]:object-cover">
          {visual}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/90 via-black/45 to-black/15"
          />
        </div>
      )}
      {children}
    </div>
  );
}

function HeroVisual({ centered, visual }: { centered: boolean; visual: ReactNode }) {
  if (!centered || !visual) return visual;
  return (
    <div className="w-full max-w-[65rem]">
      <div className="hero-centered-preview">
        <span aria-hidden="true" className="hero-centered-preview-indicators">
          <span />
          <span />
          <span />
        </span>
        {visual}
      </div>
    </div>
  );
}

function HeroCopy({
  actions,
  cinematic,
  description,
  eyebrow,
  headingId,
  headingLevel,
  imageCover,
  notes,
  phraseLabels,
  phrases,
  title,
}: Pick<
  HeroBlockProps,
  | "actions"
  | "description"
  | "eyebrow"
  | "headingId"
  | "headingLevel"
  | "notes"
  | "phraseLabels"
  | "phrases"
  | "title"
> & {
  cinematic: boolean;
  imageCover: boolean;
}) {
  return (
    <>
      {eyebrow && (
        <p
          className={cn(
            "text-sm font-semibold",
            !cinematic && (imageCover ? "text-white/90" : "text-primary"),
          )}
        >
          {eyebrow}
        </p>
      )}
      <PageHeading
        actions={actions}
        className={cn(
          "hero-block-heading text-inherit",
          (cinematic || imageCover) &&
            "[&>:is(h1,h2)>span]:bg-none [&>:is(h1,h2)>span]:text-inherit",
        )}
        heading={{ level: headingLevel === "h1" ? 1 : 2, title }}
        phraseLabels={phraseLabels}
        phrases={phrases}
        titleId={headingId}
      >
        {description && (
          <p
            className={cn(
              "m-0 max-w-[55ch] wrap-anywhere leading-relaxed",
              cinematic && "max-w-3xl @min-[48rem]:text-lg",
              cinematic || imageCover ? "text-white/90" : "text-muted-foreground",
            )}
          >
            {description}
          </p>
        )}
      </PageHeading>
      {notes && (
        <div
          className={cn(
            "text-sm",
            !cinematic && (imageCover ? "text-white/90" : "text-muted-foreground"),
          )}
        >
          {notes}
        </div>
      )}
    </>
  );
}
