import "./feature-block.css";

import { Button } from "../../actions/button";
import { RevealCard } from "../../cards/reveal-card";
import { Masonry } from "../../collections/masonry";
import { Section } from "../../section/section";
import { cn } from "../../styles/cn";
import { Eyebrow } from "../../typography/eyebrow";
import { landingEyebrowClass } from "../../typography/heading-styles";
import { SectionHeading } from "../../typography/section-heading";
import { featureCardClass } from "./styles";
import type { FeatureBlockProps } from "./types";

/** Introduce a set of features as numbered cards whose details open on demand. */
export function FeatureBlock({ cards, ...props }: FeatureBlockProps) {
  const content = (
    <Masonry columns={3}>
      {cards.map((card, index) => (
        <RevealCard
          brief={card.brief}
          className={featureCardClass}
          details={
            <>
              <p>{card.details}</p>
              {card.link && (
                <Button href={card.link.href} size="sm" variant="link">
                  {card.link.label} <span aria-hidden="true">→</span>
                </Button>
              )}
            </>
          }
          gradient="accent-glow"
          heading={card.title}
          id={card.id}
          interaction="static"
          intro={
            <>
              <Eyebrow
                className={cn(landingEyebrowClass, "max-w-[390px] text-[12px] leading-[1.85]")}
              >
                0{index + 1} / {card.label}
              </Eyebrow>
              {card.visual}
            </>
          }
          key={card.id}
          shimmer={false}
          subject={card.title}
        />
      ))}
    </Masonry>
  );
  if (props.headingId === undefined) return content;

  const { title, headingId, eyebrow, accent, description, className, ...section } = props;
  return (
    <Section
      aria-labelledby={headingId}
      className={cn("gap-xl pt-[105px] max-[761px]:pt-[65px]", className)}
      layout="landing"
      {...section}
    >
      <SectionHeading
        accent={accent}
        description={description}
        eyebrow={eyebrow}
        id={headingId}
        level={2}
        size="lg"
        title={title}
      />
      {content}
    </Section>
  );
}
