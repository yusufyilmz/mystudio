import "./orbit-hero.css";

import { Orbit } from "../../effects/background";
import { Background } from "../../layout/background";
import { FoldLight } from "../../layout/background/FoldLight";
import { Section } from "../../section/section";
import { cn } from "../../styles/cn";
import { PageHeading } from "../../typography/page-heading";
import type { HeroBlockProps } from "./types";

/** The `hero-orbit` layout: large copy beside rings, filling the first screen. */
export function OrbitHero({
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
  alignment: _alignment,
  background: _background,
  layout,
  light = "aurora",
  className,
  children,
  ...props
}: HeroBlockProps) {
  return (
    <Background
      className={cn(
        "hero-orbit-backdrop @container flex min-h-screen w-full flex-col justify-center [--aurora-accent:var(--primary)]",
        className,
      )}
      effect={light === "aurora" ? "aurora" : "none"}
      gradient="platform"
      radius="none"
    >
      {light === "fold" && (
        <FoldLight className="inset-0 mask-[linear-gradient(to_bottom,black_70%,transparent)]" />
      )}
      <Section
        aria-labelledby={headingId}
        className="grid grid-cols-[minmax(0,1fr)] items-center gap-17.5 pt-22.5 pb-21.25 min-[1450px]:gap-25 max-[1001px]:gap-8.75 max-[1001px]:py-16.25 max-[761px]:gap-10.75 max-[761px]:py-12.5 @min-[67rem]:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]"
        data-section-layout={layout}
        layout="landing"
        {...props}
      >
        <div className="min-w-0">
          <PageHeading
            actions={actions}
            className="hero-orbit-copy"
            heading={{ description, eyebrow, level: headingLevel === "h1" ? 1 : 2, title }}
            phraseLabels={phraseLabels}
            phrases={phrases}
            titleId={headingId}
          />
          {notes && (
            <div className="mt-6.25 flex gap-5.75 text-[10px] text-muted-foreground max-[1001px]:gap-3.25 max-[1001px]:text-[9px] max-[761px]:gap-5 max-[761px]:text-[10px] max-[381px]:gap-3 max-[381px]:text-[9px] [&_i]:mr-1.25 [&_i]:text-primary [&_i]:not-italic">
              {notes}
            </div>
          )}
        </div>
        {visual ?? (
          <Orbit className="relative mx-auto w-[calc(100%-0.5rem)] max-w-100 @min-[67rem]:max-w-127.5" />
        )}
        {children}
      </Section>
    </Background>
  );
}
