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
      effect={light === "aurora" ? "aurora" : undefined}
      gradient="platform"
      radius="none"
    >
      {light === "fold" && (
        <FoldLight className="inset-0 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />
      )}
      <Section
        aria-labelledby={headingId}
        className="grid grid-cols-[minmax(0,1fr)] items-center gap-[70px] pt-[90px] pb-[85px] min-[1450px]:gap-[100px] max-[1001px]:gap-[35px] max-[1001px]:py-[65px] max-[761px]:gap-[43px] max-[761px]:py-[50px] @min-[67rem]:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]"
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
            <div className="mt-[25px] flex gap-[23px] text-[10px] text-muted-foreground max-[1001px]:gap-[13px] max-[1001px]:text-[9px] max-[761px]:gap-[20px] max-[761px]:text-[10px] max-[381px]:gap-[12px] max-[381px]:text-[9px] [&_i]:mr-[5px] [&_i]:text-primary [&_i]:not-italic">
              {notes}
            </div>
          )}
        </div>
        {visual ?? (
          <Orbit className="relative mx-auto w-[calc(100%-0.5rem)] max-w-[400px] @min-[67rem]:max-w-[510px]" />
        )}
        {children}
      </Section>
    </Background>
  );
}
