import type { ComponentProps, ReactElement, ReactNode } from "react";

import type { ButtonVariant } from "../button";

export type ToolbarLayout = "wrap" | "stacked";

export type ToolbarAction = {
  id: string;
  /** Used for the tooltip and accessible name of the icon button. */
  label: string;
  icon: ReactElement;
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: () => void;
};

export type ToolbarTab = {
  id: string;
  label: string;
  current?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

export type ToolbarRowsProps = {
  /** Text on the left, followed by the optional icon. */
  label?: string;
  icon?: ReactNode;
  /** Icon buttons on the right, in display order. */
  actions?: readonly ToolbarAction[];
  size?: ToolbarEditorSize;
  /** Centered page navigation below the actions. */
  tabs?: readonly ToolbarTab[];
  tabsLabel?: string;
  /** Draw a horizontal rule between the two rows. */
  separator?: boolean;
  children?: ReactNode;
};

export type ToolbarDefaultProps = ComponentProps<"div"> &
  ToolbarRowsProps & {
    variant?: "default";
    /** Wrap related controls onto another row, or stack them in a column. */
    layout?: ToolbarLayout;
  };

export const editorSaveStatuses = [
  "draft",
  "unsaved",
  "saving",
  "saved",
  "failed",
  "stale",
] as const;
export type EditorSaveStatus = (typeof editorSaveStatuses)[number];
export type ToolbarEditorSize = "auto" | "compact" | "wide";

export type ToolbarEditorProps = {
  variant: "editor";
  className?: string;
  /** Name of the document being edited. Long names wrap. */
  pageName: string;
  /** Save state. Default: `draft`. Failed and stale states show as danger. */
  status?: EditorSaveStatus;
  /** `compact` uses smaller controls. */
  size?: ToolbarEditorSize;
  /** Shows the page navigation row. Default: true. */
  showPages?: boolean;
  /** Distinguishes the navigation when several toolbars share a page. */
  pagesLabel?: string;
  /** Custom page buttons. Defaults to Home and Menu. */
  pages?: readonly ToolbarTab[];
  /** Draw a horizontal rule above the page navigation. */
  separator?: boolean;
  onHome?: () => void;
  onMenu?: () => void;
  onAddPage?: () => void;
  /** In compact toolbars the icon is shown only when this handler is supplied. */
  onPreview?: () => void;
  onSave?: () => void;
};

export const previewDevices = ["desktop", "phone"] as const;
export const previewAppearances = ["light", "dark"] as const;
export const zoomLevels = ["fit", "75", "100"] as const;
export type PreviewZoom = (typeof zoomLevels)[number];
export type PreviewDevice = (typeof previewDevices)[number];
export type PreviewAppearance = (typeof previewAppearances)[number];

export type PreviewChoice = PreviewDevice | PreviewAppearance | PreviewZoom;
type Label = PreviewChoice | "device" | "appearance" | "zoom";
export type ToolbarPreviewProps = {
  variant: "preview";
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

export type ToolbarProps = ToolbarDefaultProps | ToolbarEditorProps | ToolbarPreviewProps;

export type ToolbarItemProps =
  | (Omit<ComponentProps<"button">, "onSelect"> & { href?: never })
  | (Omit<ComponentProps<"a">, "onSelect"> & { href: string });
