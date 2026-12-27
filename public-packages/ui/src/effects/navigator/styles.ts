import type { CSSProperties } from "react";

export const navigatorStyles = {
  link: "navigator-link relative flex h-[min(24px,calc(60dvh/var(--navigator-count)))] w-8 items-center rounded-sm px-1 group-data-[position=left]/rail:[justify-content:left] group-data-[position=right]/rail:[justify-content:right] no-underline focus-visible:outline-2 focus-visible:outline-ring pointer-fine:h-[min(14px,calc(60dvh/var(--navigator-count)))]",
  marker:
    "navigator-marker h-0.5 bg-foreground motion-safe:transition-[width,opacity] motion-safe:duration-150",
  preview:
    "navigator-preview pointer-events-none invisible absolute top-1/2 group-data-[position=left]/rail:left-full group-data-[position=right]/rail:right-full grid grid-cols-1 w-[min(18rem,calc(100vw-64px))] -translate-y-1/2 gap-1 rounded-xl border border-border/70 bg-popover p-2.5 text-start text-popover-foreground shadow-md wrap-anywhere [&>strong]:truncate [&>strong]:text-sm [&>strong]:font-medium [&>span]:line-clamp-3 [&>span]:text-xs [&>span]:leading-relaxed [&>span]:text-muted-foreground",
  root: "navigator group/rail fixed top-1/2 data-[position=left]:left-0.5 data-[position=right]:right-0.5 z-40 flex max-h-[60dvh] -translate-y-1/2 flex-col min-[901px]:data-[position=left]:left-3 min-[901px]:data-[position=right]:right-3",
} as const;

export const navigatorStyle = (count: number) => ({ "--navigator-count": count }) as CSSProperties;
