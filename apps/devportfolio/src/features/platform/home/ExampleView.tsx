import type { ReactNode } from "react";

import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";

import type { Locale } from "@internal/config/i18n";
import type { PortfolioProfile } from "@internal/types";
import { Button } from "@mystudio/ui/button";
import { RouterLink } from "@mystudio/ui/link";

import { homeCopy } from "@/config/home/copy";

import { ExampleAppearance } from "./ExampleAppearance";

export function ExampleView({
  appearance,
  examplesHref,
  locale,
  pdfHref,
  preview,
  startHref,
}: {
  appearance: PortfolioProfile["appearance"];
  examplesHref: string;
  locale: Locale;
  pdfHref: string;
  preview: ReactNode;
  startHref: string;
}) {
  const copy = homeCopy[locale];
  return (
    <>
      <aside className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card p-3 text-card-foreground sm:px-8">
        <Button className="px-0" href={examplesHref} linkAs={RouterLink} size="sm" variant="link">
          <ArrowLeft aria-hidden="true" />
          {copy.back}
        </Button>
        <span className="max-sm:order-last max-sm:w-full text-sm text-muted-foreground">
          {copy.sample}
        </span>
        <div className="flex flex-wrap gap-sm">
          <Button href={pdfHref} size="sm" variant="outline">
            <Download aria-hidden="true" />
            {copy.download}
          </Button>
          <Button href={startHref} linkAs={RouterLink} size="sm">
            {copy.start}
            <ArrowUpRight aria-hidden="true" />
          </Button>
        </div>
      </aside>
      <section aria-label={copy.sample} className="relative [contain:paint]" data-keep-skip-link="">
        <ExampleAppearance appearance={appearance}>{preview}</ExampleAppearance>
      </section>
    </>
  );
}
