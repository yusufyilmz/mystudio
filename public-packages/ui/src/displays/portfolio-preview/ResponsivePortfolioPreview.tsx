"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Toggle } from "../../actions/toggle";
import { ToggleGroup } from "../../actions/toggle-group";
import { useUiText } from "../../layout/locale";
import { preparePreviewFrame } from "./frame";
import { previewDocument, previewSizeLabels, previewSizes, previewWidthStyle } from "./styles";
import type { ResponsivePortfolioPreviewProps } from "./types";

export function ResponsivePortfolioPreview({
  children,
  isMobile = false,
  appearance,
  arrange,
  initiallyOpen = false,
  openRequest,
}: ResponsivePortfolioPreviewProps) {
  const uiText = useUiText("responsivePortfolioPreview");
  const sizeOptions = previewSizeLabels.map((value) => ({
    label: `${uiText(value.toLowerCase(), value)} · ${previewSizes[value]}px`,
    value,
  }));

  const [open, setOpen] = useState(initiallyOpen);

  const [selectedSize, setSize] = useState<keyof typeof previewSizes | null>(null);
  const size = selectedSize ?? (isMobile ? "Mobile" : "Desktop");
  const [doc, setDocument] = useState<Document | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const width = previewSizes[size];
  const scale = availableWidth ? Math.min(1, availableWidth / width) : 1;

  useEffect(() => {
    const container = viewport.current;
    if (!open || !container) return;
    const measure = () => setAvailableWidth(container.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [open]);
  useEffect(() => {
    if (openRequest) setOpen(true);
  }, [openRequest]);
  useEffect(() => {
    const loaded = frame.current?.contentDocument;
    if (open && loaded?.getElementById("portfolio-preview-root")) setDocument(loaded);
  }, [open]);
  useEffect(() => {
    if (!doc) return;
    const sync = () => preparePreviewFrame(doc, appearance);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.head, { childList: true });
    observer.observe(document.documentElement, {
      attributeFilter: ["data-mode"],
      attributes: true,
    });
    return () => observer.disconnect();
  }, [appearance, doc]);
  const target = doc?.getElementById("portfolio-preview-root");
  return (
    <details
      className="my-5 min-w-0 rounded-xl border border-border bg-card p-4 [&_summary]:cursor-pointer [&_summary]:text-sm [&_summary]:font-semibold [&>p]:my-3 [&>p]:text-xs [&>p]:leading-relaxed [&>p]:text-muted-foreground"
      id="portfolio-draft-preview"
      onToggle={(event) => {
        setOpen(event.currentTarget.open);
        if (!event.currentTarget.open) setDocument(null);
      }}
      open={open}
    >
      <summary>{uiText("previewDraft", "Preview your draft")}</summary>
      <p>
        {arrange?.active
          ? uiText(
              "arrangeDescription",
              "Drag section handles in the preview to change your draft. Save your changes before reviewing publication.",
            )
          : uiText(
              "previewDescription",
              "Private layout preview of unsaved changes. External links, downloads and theme controls are disabled. This does not save or publish.",
            )}
      </p>
      {open && (
        <>
          <ToggleGroup
            aria-label={uiText("previewSizes", "Preview sizes")}
            className="my-3 [&_button]:min-h-10"
            onValueChange={(next) => {
              const selected = previewSizeLabels.find((value) => value === next);
              if (selected) setSize(selected);
            }}
            options={sizeOptions}
            presentation="buttons"
            type="required"
            value={size}
          />
          {arrange && (
            <div className="my-3 flex min-w-0 flex-wrap gap-2 [&_button]:min-h-10">
              <Toggle
                disabled={arrange.disabled}
                onPressedChange={arrange.onToggle}
                presentation="label"
                pressed={arrange.active}
                variant="outline"
              >
                {uiText("arrangeSections", "Arrange sections")}
              </Toggle>
              {arrange.active && arrange.saveAction}
            </div>
          )}
          <div
            className="grid max-w-full grid-cols-1 justify-items-center overflow-auto rounded-lg border border-border [&_iframe]:block [&_iframe]:h-[65dvh] [&_iframe]:min-h-[360px] [&_iframe]:border-0 [&_iframe]:bg-background"
            ref={viewport}
          >
            <iframe
              onLoad={() => setDocument(frame.current?.contentDocument ?? null)}
              ref={frame}
              sandbox="allow-same-origin"
              srcDoc={previewDocument}
              style={{ ...previewWidthStyle(width), zoom: scale }}
              title={uiText("privateDraftPreview", "Private draft preview")}
            />
          </div>
          {target &&
            createPortal(
              <div
                onClickCapture={(event) => {
                  const link = (event.target as HTMLElement).closest?.("a");
                  if (!link) return;
                  event.preventDefault();
                  const href = link.getAttribute("href");
                  if (href?.startsWith("#")) doc?.getElementById(href.slice(1))?.scrollIntoView();
                }}
                onSubmitCapture={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                }}
              >
                {children}
              </div>,
              target,
            )}
        </>
      )}
    </details>
  );
}
