"use client";

import "./showcase-block.css";

import { useState } from "react";

import { Button } from "../../actions/button";
import { Card } from "../../cards/card";
import {
  Carousel,
  CarouselAutoplayToggle,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../collections/carousel";
import { useCarousel } from "../../collections/carousel/Carousel";
import { Lightbox } from "../../displays/lightbox";
import { SiteMockup } from "../../displays/site-mockup";
import { cn } from "../../styles/cn";
import { previewMonoClass } from "../../theme/preview/preview-styles";
import type { ShowcaseBlockProps, ShowcaseItem, ShowcaseLabels } from "./types";

const captionMeta =
  "font-[family-name:var(--font-geist-mono,ui-monospace),monospace] text-[10px] leading-[1.6] font-medium tracking-[0.13em] text-muted-foreground uppercase";

/**
 * One large website preview with the next one peeking in. Arrows and dots on desktop, swipe on
 * touch; every slide opens the same lightbox with its destination when one exists.
 */
export function ShowcaseCarousel({
  bleed = false,
  headingId,
  items,
  labels,
}: Pick<ShowcaseBlockProps, "bleed" | "items" | "labels"> & { headingId?: string }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
      <Carousel
        aria-labelledby={headingId}
        autoplay="glide"
        className={cn("gap-5", bleed && "showcase-bleed")}
        opts={{ align: bleed ? "center" : "start" }}
        role={headingId ? "group" : "region"}
      >
        <ShowcaseSlides bleed={bleed} items={items} labels={labels} onPreview={setActive} />
      </Carousel>
      <Lightbox
        className="max-w-6xl"
        index={active}
        items={items.map((item) => ({
          actionLabel: item.actionLabel,
          content: <SiteMockup site={item.site} size="large" />,
          description: `${item.label} · ${item.site.headline}`,
          href: item.href,
          id: item.id,
          title: item.site.name,
        }))}
        layout="preview"
        onIndexChange={setActive}
      />
    </div>
  );
}

function ShowcaseSlides({
  bleed,
  items,
  labels,
  onPreview,
}: Pick<ShowcaseBlockProps, "bleed" | "items" | "labels"> & {
  onPreview: (index: number) => void;
}) {
  const { autoplay, scrollTo, selectedIndex } = useCarousel();

  return (
    <>
      <CarouselContent className={bleed ? "ml-0" : undefined}>
        {items.map((item, index) => (
          <CarouselItem
            aria-label={item.label}
            className="basis-[88%] md:basis-[72%]"
            key={item.id}
          >
            <ShowcaseSlide
              index={index}
              item={item}
              labels={labels}
              onPreview={() => onPreview(index)}
              selected={index === selectedIndex}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="flex items-center justify-center gap-3">
        <CarouselPrevious
          className="size-9 max-[761px]:hidden"
          size="icon-lg"
          tooltip={labels.previous}
        />
        <div className="flex flex-wrap items-center justify-center gap-xs">
          {items.map((item, index) => (
            <Button
              aria-current={index === selectedIndex ? "true" : undefined}
              aria-label={`${labels.showSlide} ${index + 1}: ${item.label}`}
              className="grid min-h-6 min-w-6 cursor-pointer place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
              key={item.id}
              onClick={() => scrollTo(index)}
              type="button"
              unstyled
            >
              <span aria-hidden="true" className="showcase-dot" />
            </Button>
          ))}
        </div>
        <span
          aria-live={autoplay.playing ? "off" : undefined}
          className={cn(
            "min-w-14 text-center text-[11px] font-medium text-muted-foreground",
            previewMonoClass,
            "leading-none",
          )}
          role="status"
        >
          {selectedIndex + 1} / {items.length}
        </span>
        <CarouselNext className="size-9 max-[761px]:hidden" size="icon-lg" tooltip={labels.next} />
        <CarouselAutoplayToggle size="icon-lg" />
      </div>
    </>
  );
}

function ShowcaseSlide({
  index,
  item,
  labels,
  onPreview,
  selected,
}: {
  index: number;
  item: ShowcaseItem;
  labels: ShowcaseLabels;
  onPreview: () => void;
  selected: boolean;
}) {
  return (
    <Card asChild layout="plain">
      <article
        className="showcase-slide flex h-full flex-col opacity-72 data-active:opacity-100"
        data-active={selected || undefined}
      >
        <div className="relative flex flex-1">
          <Button
            aria-label={`${labels.preview}: ${item.label}, ${item.site.name}`}
            className="showcase-link absolute inset-0 z-1 cursor-pointer rounded-(--radius) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            onClick={onPreview}
            type="button"
            unstyled
          />
          <SiteMockup site={item.site} size="featured" />
        </div>
        <div className="flex items-center justify-between gap-3 px-3.5 py-3 text-[13px] max-[761px]:flex-wrap">
          <span className={captionMeta}>
            {item.label} · 0{index + 1}
          </span>
          <strong className="min-w-0 flex-1 truncate text-[13px] font-medium max-[761px]:hidden">
            {item.site.headline}
          </strong>
          {item.href && (
            <Button href={item.href} variant="link">
              {item.actionLabel}{" "}
              <span aria-hidden="true" className={captionMeta}>
                ↗
              </span>
            </Button>
          )}
        </div>
      </article>
    </Card>
  );
}
