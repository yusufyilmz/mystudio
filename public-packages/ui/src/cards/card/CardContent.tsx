import type { ComponentProps, ReactNode } from "react";

import { Avatar } from "../../feedback/avatar";
import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";

export type CardContentLayout = "overlay" | "split" | "stacked";
type ContentPlacement = CardContentLayout | "embedded";
export type CardContentSize = "sm" | "md" | "lg" | "xl";
export type CardContentTone = "semantic" | "media";
export type CardContentTreatment =
  | "default-empty"
  | "default-media"
  | "solid"
  | "gradient"
  | "minimal";
export type CardContentOverlay = "none" | "light" | "medium" | "heavy" | "gradient";

export type CardContentProps = Omit<ComponentProps<"article">, "title"> & {
  /** Let the parent card arrange stacked media and copy without another surface. */
  embedded?: boolean;
  /** Place copy over, beside or below the media. */
  layout?: CardContentLayout;
  /** Figma `size`: padding and title scale. */
  size?: CardContentSize;
  /** Figma `tone`: `media` sets the copy for use over an image. */
  tone?: CardContentTone;
  /** Figma `treatment`: the surface behind the content. */
  treatment?: CardContentTreatment;
  /** Figma `overlay` (Media scrim): a readable wash over the media. Only used with `layout="overlay"`. */
  overlay?: CardContentOverlay;
  /** Figma `Media` slot. */
  media?: ReactNode;
  /** Alternate decorative media shown on fine-pointer hover or keyboard focus. */
  hoverMedia?: ReactNode;
  /** Zoom a single image. Enabled by default for linked overlay cards. */
  zoomMedia?: boolean;
  title?: ReactNode;
  /** Figma `Description`. */
  description?: ReactNode;
  /** Figma `Show description`. */
  showDescription?: boolean;
  /** Figma `Author name` and `Author subtitle`. */
  author?: { avatar?: string; name: string; subtitle?: ReactNode };
  /** Figma `Show author`. */
  showAuthor?: boolean;
  /** Figma `Metadata`, such as a reading time. */
  metadata?: ReactNode;
  /** Figma `Show metadata`. */
  showMetadata?: boolean;
  /** Makes the whole card a link. */
  href?: string;
};

const sizeClasses = {
  lg: { height: "min-h-96", padding: "p-lg", title: "text-2xl leading-7.75" },
  md: { height: "min-h-80", padding: "p-md", title: "text-xl leading-6.5" },
  sm: { height: "min-h-64", padding: "p-sm", title: "text-lg leading-5.75" },
  xl: { height: "min-h-112", padding: "p-xl", title: "text-2xl leading-7.75" },
};

const treatmentClasses: Record<CardContentTreatment, string> = {
  "default-empty": "border-border bg-card shadow-md",
  "default-media": "border-border bg-card shadow-md",
  gradient: "border-border bg-gradient-to-br from-card to-muted shadow-md",
  minimal: "border-transparent bg-transparent",
  solid: "border-transparent bg-primary text-primary-foreground shadow-md",
};

// Photo scrims are black in both modes, because the copy over them is always white.
const scrimClasses: Record<Exclude<CardContentOverlay, "none">, string> = {
  gradient: "bg-linear-to-t from-(--clr-black)/80 via-(--clr-black)/20 to-transparent",
  heavy: "bg-(--clr-black)/60",
  light: "bg-(--clr-black)/20",
  medium: "bg-(--clr-black)/40",
};

function CardContentMedia({
  hoverMedia,
  zoomMedia,
  layout,
  media,
  overlay,
}: {
  hoverMedia?: ReactNode;
  zoomMedia: boolean;
  layout: ContentPlacement;
  media: ReactNode;
  overlay: CardContentOverlay;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden",
        layout === "overlay" ? "absolute inset-0" : "relative",
        layout === "split" && "w-2/5 shrink-0",
        layout === "stacked" && "aspect-video w-full",
        layout === "embedded" && "min-w-0 rounded-lg",
      )}
      data-slot="card-content-media"
    >
      {zoomMedia && !hoverMedia ? (
        <div
          className={cn(
            layout === "overlay" && "absolute inset-0",
            "motion-safe:transition-transform motion-safe:duration-[calc(var(--transition-medium)*var(--motion-scale,1))] motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover/content:[scale:calc(1_+_0.03*var(--motion-scale,1))] motion-safe:group-has-focus-visible/content:[scale:calc(1_+_0.03*var(--motion-scale,1))]",
          )}
        >
          {media}
        </div>
      ) : (
        media
      )}
      {hoverMedia ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 motion-safe:transition-opacity motion-safe:duration-[calc(var(--transition-medium)*var(--motion-scale,1))] [@media(hover:hover)_and_(pointer:fine)]:group-hover/content:opacity-100 group-has-focus-visible/content:opacity-100"
          data-slot="card-content-hover-media"
          inert
        >
          {hoverMedia}
        </div>
      ) : null}
      {layout === "overlay" && overlay !== "none" ? (
        <span
          aria-hidden
          className={cn("absolute inset-0", scrimClasses[overlay])}
          data-slot="card-content-scrim"
        />
      ) : null}
    </div>
  );
}

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
}

/** Text colours for the surface the copy sits on. */
function copyTone(overMedia: boolean, treatment: CardContentTreatment) {
  if (overMedia)
    return { muted: "text-(color:--clr-white)/85", strong: "text-(color:--clr-white)" };
  if (treatment === "solid") {
    return { muted: "text-primary-foreground", strong: "text-primary-foreground" };
  }
  return { muted: "text-muted-foreground", strong: "text-foreground" };
}

function CardContentByline({
  author,
  metadata,
  tone,
}: {
  author?: CardContentProps["author"];
  metadata?: ReactNode;
  tone: { muted: string; strong: string };
}) {
  if (!author && !metadata) return null;
  return (
    <footer className={cn("flex flex-wrap items-center justify-between gap-s text-xs", tone.muted)}>
      {author ? (
        <span className="flex items-center gap-s">
          <Avatar aria-hidden="true" initials={initialsOf(author.name)} src={author.avatar} />
          <span className="flex flex-col gap-0.5">
            <span className={cn("text-sm font-semibold leading-4.5", tone.strong)}>
              {author.name}
            </span>
            {author.subtitle ? <span>{author.subtitle}</span> : null}
          </span>
        </span>
      ) : null}
      {metadata ? <span>{metadata}</span> : null}
    </footer>
  );
}

function CardContentCopy({
  children,
  description,
  layout,
  muted,
  size,
  title,
}: Pick<CardContentProps, "children" | "description" | "title"> & {
  layout: ContentPlacement;
  muted: string;
  size: CardContentSize;
}) {
  return (
    <div className={cn("flex flex-col gap-s", layout === "overlay" && "mt-auto")}>
      {title ? (
        <Typography
          as="h3"
          className={cn("font-semibold tracking-tight", sizeClasses[size].title)}
          variant="inherit"
        >
          {title}
        </Typography>
      ) : null}
      {description ? (
        <Typography
          as="p"
          className={cn(
            size === "sm" ? "text-xs leading-4" : "text-sm leading-4.5",
            layout === "embedded" && "leading-relaxed",
            muted,
          )}
          variant="inherit"
        >
          {description}
        </Typography>
      ) : null}
      {children}
    </div>
  );
}

function contentClasses(
  layout: ContentPlacement,
  size: CardContentSize,
  treatment: CardContentTreatment,
) {
  if (layout === "embedded") return "contents";
  return cn(
    "group relative flex min-w-0 overflow-hidden rounded-xl border text-card-foreground",
    layout === "split" ? "flex-row" : "flex-col",
    layout === "overlay" && sizeClasses[size].height,
    treatmentClasses[treatment],
  );
}

/**
 * Media-led content card. `layout` decides whether the copy sits over the media, beside it or
 * below it. The scrim keeps overlay copy readable, and the copy is always in the DOM, so no
 * reader loses information.
 */
export function CardContent({
  author,
  className,
  description,
  embedded = false,
  href,
  hoverMedia,
  layout = "stacked",
  media,
  metadata,
  overlay = "none",
  showAuthor = true,
  showDescription = true,
  showMetadata = true,
  size = "md",
  tone = "semantic",
  title,
  treatment = "default-empty",
  zoomMedia = Boolean(href) && layout === "overlay",
  children,
  ...props
}: CardContentProps) {
  const placement = embedded && layout === "stacked" ? "embedded" : layout;
  const Root = placement === "embedded" ? "section" : "article";
  const bylineLast = placement === "split" || placement === "embedded";
  const sizing = sizeClasses[size];
  const overMedia = layout === "overlay" && overlay !== "none" && Boolean(media);
  const colors = copyTone(overMedia, treatment);

  const byline = (
    <CardContentByline
      author={showAuthor ? author : undefined}
      metadata={showMetadata ? metadata : undefined}
      tone={colors}
    />
  );

  const text = (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col",
        placement !== "embedded" && sizing.padding,
        placement === "stacked" ? "gap-md" : "gap-s",
        layout === "overlay" && "relative",
        tone === "media" && !overMedia ? "text-foreground" : colors.strong,
      )}
      data-slot="card-content-text"
    >
      {bylineLast ? null : byline}
      <CardContentCopy
        description={showDescription ? description : undefined}
        layout={placement}
        muted={colors.muted}
        size={size}
        title={title}
      >
        {children}
      </CardContentCopy>
      {bylineLast ? byline : null}
    </div>
  );

  return (
    <Root
      className={cn("group/content", contentClasses(placement, size, treatment), className)}
      data-embedded={placement === "embedded" || undefined}
      data-layout={layout}
      data-overlay={overlay}
      data-size={size}
      data-slot="card-content"
      data-tone={tone}
      data-treatment={treatment}
      {...props}
    >
      {media ? (
        <CardContentMedia
          hoverMedia={hoverMedia}
          layout={placement}
          media={media}
          overlay={overlay}
          zoomMedia={zoomMedia}
        />
      ) : null}
      {text}
      {href ? (
        <a
          className="absolute inset-0 z-10 rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          href={href}
        >
          <span className="sr-only">{title}</span>
        </a>
      ) : null}
    </Root>
  );
}
