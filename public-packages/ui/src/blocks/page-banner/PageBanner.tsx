import { cloneElement, isValidElement, type ReactNode, useId } from "react";

import { Card, type CardProps } from "../../cards/card";
import { Section } from "../../section/section";
import { cn } from "../../styles/cn";
import { PageHeading } from "../../typography/page-heading";
import type { PageBannerProps } from "./types";

const highlightCard = {
  borderEffect: "beam",
  effect: "fold",
  lighting: "accent",
  surface: "frosted",
} satisfies CardProps;

const workspaceClass =
  "mb-[var(--studio-heading-gap,clamp(1.25rem,4vw,2rem))] border-border bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--primary)_11%,transparent),transparent_62%),var(--card)] before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-[linear-gradient(120deg,var(--primary),var(--secondary),var(--accent))]";

const highlightClass =
  "isolate grid content-start gap-6 rounded-2xl p-6 shadow-none [&>[data-background-effect=fold]]:[mask-image:linear-gradient(to_bottom,black_70%,transparent)]";

function bannerBody({ asChild, children }: CardProps, content: ReactNode, label?: string) {
  if (asChild && isValidElement<{ children?: ReactNode }>(children)) {
    return cloneElement(children, {}, content, children.props.children);
  }
  const body = (
    <>
      {content}
      {children}
    </>
  );
  return asChild ? (
    <Section aria-labelledby={label} layout="custom">
      {body}
    </Section>
  ) : (
    body
  );
}

/** Open a workspace page with an eyebrow, title, description and actions in an accented card. */
export function PageBanner({
  actions,
  cardProps = {},
  children,
  description,
  eyebrow,
  headerProps = {},
  media,
  sticky = false,
  title,
  variant = "workspace",
}: PageBannerProps) {
  const highlight = variant === "highlight";
  const generatedId = useId();
  const heading = headerProps.heading ?? (title ? { description, eyebrow, title } : undefined);
  const titleId = headerProps.titleId ?? generatedId;
  const header = (
    <PageHeading
      {...headerProps}
      actions={headerProps.actions ?? actions}
      className={cn(
        highlight ? "content-start" : "p-[clamp(1.125rem,4vw,2.25rem)]",
        sticky && !highlight && "p-md",
        sticky
          ? "gap-xs max-[761px]:gap-xs [&>:is(h1,h2,h3)]:text-[length:clamp(1.375rem,3vw,2rem)] [&>:is(h1,h2,h3)]:tracking-tight [&>p]:max-w-none [&>p]:leading-normal"
          : "@max-[18rem]:[&>:is(h1,h2,h3)]:text-[length:max(1.75rem,20cqi)]",
        media && "flex-1 basis-80",
        headerProps.className,
      )}
      heading={heading && { ...heading, level: heading.level ?? (highlight ? 2 : 1) }}
      titleId={titleId}
    />
  );
  const content = (
    <>
      {media ? (
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-6">
          {header}
          {media}
        </div>
      ) : (
        header
      )}
      {children}
    </>
  );

  return (
    <Card
      layout="custom"
      {...(highlight && highlightCard)}
      {...cardProps}
      className={cn(
        !cardProps.allowOverflow && "overflow-hidden",
        highlight ? highlightClass : workspaceClass,
        sticky && "sticky top-[var(--page-banner-top,0px)] z-20 w-full shrink-0 self-start",
        sticky && !cardProps.allowOverflow && "max-h-[50svh] overflow-y-auto",
        cardProps.className,
      )}
    >
      {bannerBody(cardProps, content, heading ? titleId : undefined)}
    </Card>
  );
}
