"use client";

import { type ComponentProps, useState } from "react";

import { ArrowUpRight, MapPin } from "lucide-react";

import { Button, buttonVariants } from "../../actions/button";
import { Spinner } from "../../feedback/spinner";
import { useUiText } from "../../layout/locale";
import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";

export type LocationMapProps = Omit<ComponentProps<"div">, "title"> & {
  latitude: number;
  longitude: number;
  /** Place name shown before the map loads and used as the iframe title. */
  title: string;
  loadingLabel?: string;
  loadLabel?: string;
  viewLabel?: string;
};

type MapStatus = "idle" | "loading" | "ready";

/**
 * An OpenStreetMap embed that loads only after the visitor asks, so no third-party
 * request is made on page view. Invalid coordinates render nothing.
 */
export function LocationMap({
  latitude,
  longitude,
  title,
  loadingLabel,
  loadLabel,
  viewLabel,
  className,
  ...props
}: LocationMapProps) {
  if (
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90 ||
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180
  ) {
    return null;
  }

  return (
    <MapPreview
      className={className}
      key={`${latitude}:${longitude}`}
      latitude={latitude}
      loadingLabel={loadingLabel}
      loadLabel={loadLabel}
      longitude={longitude}
      title={title}
      viewLabel={viewLabel}
      {...props}
    />
  );
}

function MapPreview({
  latitude,
  longitude,
  title,
  loadingLabel,
  loadLabel,
  viewLabel,
  className,
  ...props
}: LocationMapProps) {
  const uiText = useUiText("locationMap");

  const [status, setStatus] = useState<MapStatus>("idle");
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${Math.max(-180, longitude - 0.01)},${Math.max(-90, latitude - 0.01)},${Math.min(180, longitude + 0.01)},${Math.min(90, latitude + 0.01)}&layer=mapnik&marker=${latitude},${longitude}`;
  const viewUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;

  return (
    <LocationMapSurface
      className={className}
      loadingLabel={loadingLabel ?? uiText("loadingMap", "Loading map…")}
      loadLabel={loadLabel ?? uiText("loadLocationMap", "Load location map")}
      onLoadMap={() => setStatus("loading")}
      status={status}
      title={title}
      viewLabel={viewLabel ?? uiText("viewLocationOpenstreetmap", "View location on OpenStreetMap")}
      viewUrl={viewUrl}
      {...props}
    >
      {status !== "idle" && (
        <iframe
          aria-hidden={status === "loading"}
          className={cn(
            "absolute inset-0 size-full border-0 transition-opacity motion-duration-fast",
            status === "ready" ? "opacity-100 motion-fade" : "opacity-0",
          )}
          loading="lazy"
          onLoad={() => setStatus("ready")}
          referrerPolicy="no-referrer"
          src={embedUrl}
          title={title}
        />
      )}
    </LocationMapSurface>
  );
}

export function LocationMapSurface({
  children,
  className,
  loadLabel,
  loadingLabel,
  onLoadMap,
  status,
  title,
  viewLabel,
  viewUrl,
  ...props
}: Omit<ComponentProps<"div">, "title"> & {
  loadLabel: string;
  loadingLabel: string;
  onLoadMap: () => void;
  status: MapStatus;
  title: string;
  viewLabel: string;
  viewUrl: string;
}) {
  return (
    <div
      className={cn("grid min-w-0", className)}
      data-slot="location-map"
      data-state={status}
      {...props}
    >
      <div
        className={cn(
          "grid min-h-44 min-w-0 grid-cols-1 grid-rows-[1fr_auto] overflow-hidden rounded-xl border border-border bg-muted shadow-sm",
          // Reserve the map ratio across both rows while allowing long labels to increase the height.
          "before:pointer-events-none before:col-start-1 before:row-span-2 before:row-start-1 before:aspect-[44/23] before:w-full",
        )}
        data-slot="location-map-frame"
      >
        <div className="relative col-start-1 row-start-1 min-w-0">
          {children}
          {status !== "ready" && (
            <div className="grid h-full content-center justify-items-center gap-sm px-md py-sm text-center">
              <MapPin aria-hidden="true" className="size-7 text-primary" />
              <Typography
                as="p"
                className="font-normal wrap-anywhere text-foreground"
                variant="inherit"
              >
                {title}
              </Typography>
              {status === "idle" && (
                <Button
                  className="h-auto min-h-10 min-w-0 max-w-full font-normal whitespace-normal"
                  onClick={onLoadMap}
                  size="sm"
                  startIcon={<MapPin />}
                  type="button"
                  variant="primary"
                >
                  {loadLabel}
                </Button>
              )}
              <div
                className={cn(
                  "flex items-center gap-xs text-sm text-muted-foreground",
                  status !== "loading" && "sr-only",
                )}
                role="status"
              >
                {status === "loading" && (
                  <>
                    <span aria-hidden="true">
                      <Spinner />
                    </span>
                    {loadingLabel}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        <a
          className={cn(
            buttonVariants({ size: "sm", variant: "ghost" }),
            "col-start-1 row-start-2 h-auto min-h-10 min-w-0 max-w-full justify-self-end text-right text-xs font-normal wrap-anywhere whitespace-normal focus-visible:-outline-offset-2",
          )}
          href={viewUrl}
        >
          {viewLabel}
          <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
