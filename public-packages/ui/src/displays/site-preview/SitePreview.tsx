"use client";

import { useRef } from "react";

import { useUiText } from "../../layout/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../navigation/tabs";
import { cn } from "../../styles/cn";
import type { SitePreviewProps, SitePreviewView } from "./types";

const views = ["portfolio", "cv"] as const;

/** Switch between portfolio and CV content in a browser frame. */
export function SitePreview({
  address,
  portfolio,
  cv,
  caption,
  footer,
  viewport = "wide",
  defaultView = "portfolio",
  view,
  onViewChange,
  id,
  className,
  frameProps,
  classNames,
}: SitePreviewProps) {
  const uiText = useUiText("sitePreview");

  const cvTab = useRef<HTMLButtonElement>(null);
  const pendingView = useRef<SitePreviewView | undefined>(undefined);
  const panels = {
    cv,
    portfolio:
      typeof portfolio === "function" ? portfolio(() => cvTab.current?.focus()) : portfolio,
  };

  function requestView(value: string) {
    if ((value !== "portfolio" && value !== "cv") || pendingView.current === value) return;
    // Radix can request the same selection from focus and mouse-down in one pointer event.
    pendingView.current = value;
    queueMicrotask(() => {
      pendingView.current = undefined;
    });
    onViewChange?.(value);
  }

  return (
    <Tabs
      className={cn("block w-full", viewport === "compact" && "mx-auto max-w-81.25", className)}
      data-preview-viewport={viewport}
      data-slot="site-preview"
      defaultValue={defaultView}
      id={id}
      onValueChange={onViewChange ? requestView : undefined}
      value={view}
    >
      <div className={classNames?.toolbar ?? "mb-sm flex items-center justify-between gap-xs"}>
        <TabsList
          aria-label={uiText("exampleViews")}
          className={
            classNames?.tabs ??
            "gap-1 rounded-lg border border-border p-1 group-data-[orientation=horizontal]/tabs:h-10.5"
          }
        >
          {views.map((value) => (
            <TabsTrigger
              className={
                classNames?.tab ??
                "h-8 px-sm py-0 first:min-w-19 last:min-w-10.5 data-[state=active]:text-primary"
              }
              key={value}
              ref={value === "cv" ? cvTab : undefined}
              value={value}
            >
              {uiText(value)}
            </TabsTrigger>
          ))}
        </TabsList>
        {caption && (
          <span
            className={
              classNames?.caption ??
              cn(
                "hidden text-right font-mono text-xs text-muted-foreground",
                viewport === "wide" && "sm:inline",
              )
            }
          >
            {caption}
          </span>
        )}
      </div>
      <div
        {...frameProps}
        className={cn(
          "overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-lg",
          frameProps?.className,
        )}
        data-slot="site-preview-frame"
      >
        <div
          className={
            classNames?.chrome ??
            "flex min-h-10.25 min-w-0 items-center justify-between gap-sm border-b border-border bg-muted px-md py-xs font-mono text-xs text-muted-foreground"
          }
        >
          <span aria-hidden="true" className={classNames?.indicators ?? "flex shrink-0 gap-1"}>
            <i className="size-1.25 rounded-full bg-current" />
            <i className="size-1.25 rounded-full bg-current" />
            <i className="size-1.25 rounded-full bg-current" />
          </span>
          <span
            className={classNames?.address ?? "min-w-0 flex-1 truncate text-center"}
            title={address}
          >
            {address}
          </span>
          <span aria-hidden="true">↗</span>
        </div>
        {views.map((value) => (
          <TabsContent className={classNames?.panel} key={value} value={value}>
            {panels[value]}
          </TabsContent>
        ))}
      </div>
      {footer}
    </Tabs>
  );
}
