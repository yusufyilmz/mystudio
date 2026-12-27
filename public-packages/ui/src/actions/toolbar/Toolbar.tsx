"use client";

import {
  CircleCheck,
  CircleX,
  Eye,
  FilePenLine,
  LoaderCircle,
  Pencil,
  Plus,
  RotateCw,
  Save,
  TriangleAlert,
} from "lucide-react";

import { useUiText } from "../../layout/locale";
import { Separator } from "../../layout/separator";
import { MenuItem } from "../../overlays/menu-item";
import { cn } from "../../styles/cn";
import { Button } from "../button";
import {
  type PreviewChoice,
  previewAppearances,
  previewDevices,
  type ToolbarAction,
  type ToolbarEditorProps,
  type ToolbarItemProps,
  type ToolbarPreviewProps,
  type ToolbarProps,
  type ToolbarRowsProps,
  zoomLevels,
} from "./types";

/** Group custom actions, edit a page, or choose preview settings in ordinary tab order. */
export function Toolbar(props: ToolbarProps) {
  const { variant = "default", layout = "wrap", className, ...group } = toolbarGroup(props);
  return (
    // biome-ignore lint/a11y/useSemanticElements: Toolbar groups navigation, controls and nested form groups.
    <div
      className={cn(
        "flex min-w-0 gap-sm rounded-lg border border-border bg-card bg-linear-to-b from-primary/[3.5%] to-transparent p-sm text-card-foreground shadow-sm",
        layout === "stacked" ? "flex-col items-stretch" : "flex-wrap items-center",
        variant === "preview" && "justify-between p-s",
        className,
      )}
      data-slot="toolbar"
      data-variant={variant}
      role="group"
      {...group}
    />
  );
}

function toolbarGroup(props: ToolbarProps) {
  switch (props.variant) {
    case "editor":
      return {
        children: <EditorControls {...props} />,
        className: props.className,
        "data-size": props.size ?? "auto",
        "data-status": props.status ?? "draft",
        layout: "stacked",
        variant: props.variant,
      };
    case "preview":
      return {
        children: <PreviewControls {...props} />,
        className: props.className,
        layout: "wrap",
        variant: props.variant,
      };
    default: {
      const { actions, children, icon, label, separator, size, tabs, tabsLabel, ...group } = props;
      if (!label && !icon && !actions?.length && !tabs?.length) return { ...group, children };
      return {
        ...group,
        children: (
          <ToolbarRows
            actions={actions}
            icon={icon}
            label={label}
            separator={separator}
            size={size}
            tabs={tabs}
            tabsLabel={tabsLabel}
          >
            {children}
          </ToolbarRows>
        ),
        layout: "stacked",
      };
    }
  }
}

/** A toolbar link, page or selectable control. Use Button for commands. */
export function ToolbarItem({ className, ...props }: ToolbarItemProps) {
  const active = [props["aria-pressed"], props["aria-expanded"]].some(
    (value) => value === true || value === "true",
  );

  return (
    <MenuItem
      {...props}
      className={cn("w-auto max-w-full whitespace-normal wrap-anywhere", className)}
      data-active={active || undefined}
      nav
    />
  );
}

function ToolbarRows({
  actions,
  children,
  icon,
  label,
  separator,
  size,
  tabs,
  tabsLabel,
}: ToolbarRowsProps) {
  const hasActions = Boolean(actions?.length || children);
  const hasHeading = Boolean(label || icon);
  const hasTopRow = hasHeading || hasActions;

  return (
    <>
      {hasTopRow && (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-s">
          {hasHeading && (
            <div
              className={cn(
                "flex min-w-0 flex-1 items-center gap-s [&>svg]:size-4 [&>svg]:shrink-0",
                size === "wide" ? "min-w-40" : label && "basis-28",
              )}
            >
              {label && (
                <span className="min-w-0 text-sm font-semibold wrap-anywhere">{label}</span>
              )}
              {icon}
            </div>
          )}
          {hasActions && (
            <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-s">
              {actions?.map((action) => (
                <Button
                  disabled={action.disabled || !action.onClick}
                  key={action.id}
                  onClick={action.onClick}
                  size={size === "compact" ? "icon-sm" : "icon-md"}
                  tooltip={action.label}
                  type="button"
                  variant={action.variant}
                >
                  {action.icon}
                </Button>
              ))}
              {children}
            </div>
          )}
        </div>
      )}
      {tabs && tabs.length > 0 && (
        <>
          {hasTopRow && separator && <Separator />}
          <nav aria-label={tabsLabel} className="flex flex-wrap justify-center gap-xs">
            {tabs.map((tab) => (
              <ToolbarItem
                aria-current={tab.current ? "page" : undefined}
                disabled={tab.disabled || !tab.onClick}
                key={tab.id}
                onClick={tab.onClick}
              >
                {tab.label}
              </ToolbarItem>
            ))}
          </nav>
        </>
      )}
    </>
  );
}

const saveStatus = {
  draft: { canSave: true, color: "text-muted-foreground", icon: FilePenLine, label: "Draft" },
  failed: { canSave: true, color: "text-destructive-text", icon: CircleX, label: "Save failed" },
  saved: {
    canSave: false,
    color: "text-success-text",
    icon: CircleCheck,
    label: "All changes saved",
  },
  saving: {
    canSave: false,
    color: "text-primary motion-safe:animate-spin",
    icon: LoaderCircle,
    label: "Saving…",
  },
  stale: {
    canSave: false,
    color: "text-destructive-text",
    icon: TriangleAlert,
    label: "Newer revision",
  },
  unsaved: { canSave: true, color: "text-warning-text", icon: Pencil, label: "Unsaved changes" },
};

function EditorControls({
  pageName,
  status = "draft",
  size = "auto",
  showPages = true,
  separator,
  pagesLabel: pagesLabelProp,
  onHome,
  onMenu,
  pages: pagesProp,
  onAddPage,
  onPreview,
  onSave,
}: ToolbarEditorProps) {
  const uiText = useUiText("editorToolbar");
  const pagesLabel = pagesLabelProp === undefined ? uiText("pagesLabel", "Pages") : pagesLabelProp;

  const phase = saveStatus[status];
  const pages = pagesProp ?? [
    { current: true, id: "home", label: uiText("home", "Home"), onClick: onHome },
    { id: "menu", label: uiText("menu", "Menu"), onClick: onMenu },
  ];
  const compact = size === "compact";
  const saving = status === "saving";
  const saveLabel =
    status === "failed"
      ? uiText("saveLabel", "Retry save")
      : compact && saving
        ? uiText("saving", "Saving…")
        : uiText("savePage", "Save page");
  const StatusIcon = phase.icon;
  const SaveIcon = status === "failed" ? RotateCw : Save;
  const actions: ToolbarAction[] = [];
  if (showPages) {
    actions.push({
      icon: <Plus aria-hidden="true" />,
      id: "add",
      label: uiText("addPage", "Add page"),
      onClick: onAddPage,
    });
  }
  actions.push({
    disabled: !phase.canSave,
    icon: <SaveIcon aria-hidden="true" />,
    id: "save",
    label: saveLabel,
    onClick: onSave,
  });
  if (!compact || onPreview) {
    actions.push({
      icon: <Eye aria-hidden="true" />,
      id: "preview",
      label: uiText("preview", "Preview"),
      onClick: onPreview,
    });
  }

  return (
    <ToolbarRows
      actions={actions}
      icon={
        <span className="inline-flex shrink-0" role="status" title={uiText(status, phase.label)}>
          <StatusIcon aria-hidden="true" className={cn("size-4", phase.color)} />
          <span className="sr-only">{uiText(status, phase.label)}</span>
        </span>
      }
      label={pageName}
      separator={separator}
      size={size}
      tabs={showPages ? pages : undefined}
      tabsLabel={pagesLabel}
    />
  );
}

const defaultLabels: Record<PreviewChoice, string> = {
  "75": "75%",
  "100": "100%",
  dark: "Dark",
  desktop: "Desktop",
  fit: "Fit",
  light: "Light",
  phone: "Phone",
};

/** Chooses the device width and the website appearance for the editor preview. */
function PreviewControls({
  appearance,
  device,
  labels,
  onAppearanceChange,
  onDeviceChange,
  zoom,
  onZoomChange,
}: ToolbarPreviewProps) {
  const uiText = useUiText("previewToolbar");

  return (
    <>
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
    </>
  );
}

function PreviewChoices<T extends PreviewChoice>({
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
      {options.map((option) => (
        <ToolbarItem
          aria-pressed={option === selected}
          key={option}
          onClick={() => onChange(option)}
        >
          {labels?.[option] ?? uiText(option, defaultLabels[option])}
        </ToolbarItem>
      ))}
    </fieldset>
  );
}
