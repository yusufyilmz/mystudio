"use client";

import { Toolbar } from "../../actions/toolbar";
import { MenuItem } from "../../overlays/menu-item";
import { cn } from "../../styles/cn";
import { useUiText } from "../locale";

export const previewDevices = ["desktop", "phone"] as const;
export const previewAppearances = ["light", "dark"] as const;
const zoomLevels = ["fit", "75", "100"] as const;
export type PreviewZoom = (typeof zoomLevels)[number];
export type PreviewDevice = (typeof previewDevices)[number];
export type PreviewAppearance = (typeof previewAppearances)[number];

type Choice = PreviewDevice | PreviewAppearance | PreviewZoom;
type Label = Choice | "device" | "appearance" | "zoom";
export type PreviewToolbarProps = {
  appearance: PreviewAppearance;
  className?: string;
  device: PreviewDevice;
  /** Visible labels, for translation. Defaults to English. */
  labels?: Partial<Record<Label, string>>;
  /** Omit both zoom props for a host without a scalable canvas. */
  zoom?: PreviewZoom;
  onZoomChange?: (zoom: PreviewZoom) => void;
  onAppearanceChange: (appearance: PreviewAppearance) => void;
  onDeviceChange: (device: PreviewDevice) => void;
};

const defaultLabels: Record<Choice, string> = {
  "75": "75%",
  "100": "100%",
  dark: "Dark",
  desktop: "Desktop",
  fit: "Fit",
  light: "Light",
  phone: "Phone",
};

/** Chooses the device width and the website appearance for the editor preview. */
export function PreviewToolbar({
  appearance,
  className,
  device,
  labels,
  onAppearanceChange,
  onDeviceChange,
  zoom,
  onZoomChange,
}: PreviewToolbarProps) {
  const uiText = useUiText("previewToolbar");

  return (
    <Toolbar className={cn("justify-between p-s", className)} data-slot="preview-toolbar">
      <PreviewChoices
        label={labels?.device ?? uiText("previewDevice", "Preview device")}
        labels={labels}
        onChange={onDeviceChange}
        options={previewDevices}
        selected={device}
      />
      {zoom && onZoomChange && (
        <PreviewChoices
          label={labels?.zoom ?? uiText("canvasZoom", "Canvas zoom")}
          labels={labels}
          onChange={onZoomChange}
          options={zoomLevels}
          selected={zoom}
        />
      )}
      <PreviewChoices
        label={labels?.appearance ?? uiText("websiteAppearance", "Website appearance")}
        labels={labels}
        onChange={onAppearanceChange}
        options={previewAppearances}
        selected={appearance}
      />
    </Toolbar>
  );
}

function PreviewChoices<T extends Choice>({
  label,
  labels,
  onChange,
  options,
  selected,
}: {
  label: string;
  labels?: Partial<Record<T, string>>;
  onChange: (value: T) => void;
  options: readonly T[];
  selected: T;
}) {
  const uiText = useUiText("previewToolbar");
  return (
    <fieldset className="m-0 flex min-w-0 flex-wrap items-center gap-xs border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const isSelected = option === selected;
        return (
          <MenuItem
            aria-pressed={isSelected}
            className="w-auto max-w-full whitespace-normal wrap-anywhere"
            data-active={isSelected || undefined}
            key={option}
            nav
            onClick={() => onChange(option)}
          >
            {labels?.[option] ?? uiText(option, defaultLabels[option])}
          </MenuItem>
        );
      })}
    </fieldset>
  );
}
