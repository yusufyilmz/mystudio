import "./home-library-section.css";

import type { ReactNode } from "react";

import { format, getMessages, type Locale } from "@internal/config/i18n";
import { authorableSectionTypes, type PageAction } from "@internal/types";
import { Button } from "@mystudio/ui/button";
import { Card } from "@mystudio/ui/card";
import { Section } from "@mystudio/ui/section";
import { SectionHeading } from "@mystudio/ui/section-heading";

import { LibraryPreviewSlot } from "../LibraryPreviewSlot";

const cardClass = "flex flex-col items-start gap-md rounded-[14px] p-[clamp(20px,3vw,32px)]";
const eyebrowClass =
  "text-xs tracking-[0.1em] text-muted-foreground font-[family-name:var(--font-geist-mono,ui-monospace),monospace] leading-[normal]";
const titleClass = "text-balance text-2xl font-medium tracking-tight";

type HomeLibrarySectionProps = {
  action: PageAction;
  children?: ReactNode;
  count?: number;
  initialQuery?: string;
  locale?: Locale;
};

export function HomeLibrarySection({
  action,
  children,
  count = authorableSectionTypes.length,
  initialQuery,
  locale = "en",
}: HomeLibrarySectionProps) {
  const {
    homeLibrarySection: copy,
    homePricingSection: { buttons },
  } = getMessages(locale).home;
  const { cvImport, templates } = copy.cards;
  return (
    <Section
      aria-labelledby="library-title"
      className="home-library-section py-22.5 max-[701px]:py-13.75"
      id="section-library"
      layout="landing"
    >
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.7fr)] items-center gap-12 max-[701px]:grid-cols-[1fr] max-[701px]:gap-6">
        <SectionHeading
          accent={copy.title2}
          description={format(copy.description, { count })}
          eyebrow={copy.eyebrow}
          id="library-title"
          level={2}
          size="lg"
          title={copy.title1}
        />
        <div className="border-l border-[color-mix(in_srgb,var(--primary)_40%,transparent)] pl-8 max-[701px]:pl-5">
          <strong className="flex items-baseline gap-4 text-[clamp(64px,7vw,96px)] leading-none font-medium tracking-[-0.07em] text-primary">
            {count}
            <span className="text-[14px] tracking-normal text-foreground">{copy.sectionTypes}</span>
          </strong>
          <p className="mt-4 mb-6 max-w-[24ch] text-[18px] leading-[1.6] max-[701px]:my-2.5 max-[701px]:max-w-none max-[701px]:text-[15px]">
            {copy.sectionTypesNote}
          </p>
          <span className="text-[9px] tracking-[0.12em] text-muted-foreground">
            {copy.sectionTypesSteps}
          </span>
        </div>
      </div>
      {children === undefined ? (
        <LibraryPreviewSlot initialQuery={initialQuery} key={initialQuery} locale={locale} />
      ) : (
        children
      )}
      <div className="mt-10 grid grid-cols-2 gap-6 max-[701px]:grid-cols-1">
        <Card className={cardClass} composition="premium-beam" layout="custom">
          <span className={eyebrowClass}>{cvImport.eyebrow}</span>
          <h3 className={titleClass}>{cvImport.title}</h3>
          <p className="leading-relaxed">{cvImport.description}</p>
          <div className="mt-sm flex flex-col items-start gap-sm">
            <Button href={action.href} size="landing">
              {buttons.startCv} <span aria-hidden="true">↗</span>
            </Button>
            <p className="text-xs leading-relaxed text-muted-foreground">{cvImport.note}</p>
          </div>
        </Card>
        <Card className={cardClass} composition="iridescent-accent" layout="custom">
          <span className={eyebrowClass}>{templates.eyebrow}</span>
          <h3 className={titleClass}>{templates.title}</h3>
          <p className="leading-relaxed">{templates.description}</p>
          <Button className="mt-sm" href={action.href} variant="link">
            {buttons.explore}
          </Button>
        </Card>
      </div>
    </Section>
  );
}
