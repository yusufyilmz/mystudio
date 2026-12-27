"use client";

import { cn } from "cn";

import { FAQList } from "../../collections/faq-list";
import { useUiText } from "../../layout/locale";
import { Section } from "../../section/section";
import { landingClass } from "../../section/section/landing-styles";
import { SectionAccordion } from "../../section/section-accordion";
import { SectionHeading } from "../../typography/section-heading";
import type { FAQBlockProps } from "./faq-types";

const faqLayouts = {
  "faq-reversed": {
    intro: "min-w-0 md:col-start-2 md:row-start-1",
    list: "min-w-0 md:col-start-1 md:row-start-1",
    wrapper:
      "grid min-w-0 items-start gap-lg md:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] md:gap-xl",
  },
  "faq-stacked": {
    intro: "mx-auto max-w-prose text-center",
    list: "min-w-0",
    wrapper: "mx-auto grid min-w-0 max-w-3xl gap-lg",
  },
  standard: {
    intro: "min-w-0",
    list: "min-w-0",
    wrapper:
      "grid min-w-0 items-start gap-lg md:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] md:gap-xl",
  },
} as const;

export function FAQBlock(props: FAQBlockProps) {
  return props.variant === "landing" ? <LandingFAQ {...props} /> : <StandardFAQ {...props} />;
}

function LandingFAQ({
  title,
  headingId,
  eyebrow,
  description,
  accent,
  items,
  variant: _variant,
  layout: _layout,
  className,
  ...props
}: FAQBlockProps) {
  return (
    <Section
      aria-labelledby={headingId}
      className={cn(landingClass, className)}
      layout="landing"
      {...props}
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
      <FAQList
        items={items.map(({ id, title: question, content }) => ({
          answer: content,
          id,
          question,
        }))}
      />
    </Section>
  );
}

function StandardFAQ({
  title,
  headingId,
  eyebrow,
  description,
  items,
  accent: _accent,
  variant: _variant,
  layout,
  className,
  ...props
}: FAQBlockProps) {
  const uiText = useUiText("fAQBlock");

  const classes = faqLayouts[layout ?? "standard"];
  return (
    <Section
      aria-labelledby={headingId}
      className={cn(classes.wrapper, className)}
      layout="custom"
      {...props}
    >
      <div className={classes.intro}>
        {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
        <h2
          className="m-0 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl"
          id={headingId}
        >
          {title}
        </h2>
        {description && <p className="mt-s leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {items.length > 0 && (
        <div className={classes.list}>
          <SectionAccordion
            items={items}
            label={
              typeof title === "string" ? title : uiText("commonQuestions", "Common questions")
            }
          />
        </div>
      )}
    </Section>
  );
}
