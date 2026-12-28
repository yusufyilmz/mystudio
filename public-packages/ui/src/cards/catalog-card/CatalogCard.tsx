"use client";

import type { MouseEventHandler, ReactNode } from "react";

import {
  AppWindow,
  ArrowRight,
  Check,
  Eye,
  FileText,
  LayoutTemplate,
  LockKeyhole,
  PanelsTopLeft,
} from "lucide-react";

import { ActionGroup } from "../../actions/action-group";
import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import { defaultUiMessages } from "../../layout/locale/default-messages";
import { cn } from "../../styles/cn";
import { Card, CardContent, type CardContentProps } from "../card";

export type CatalogItemKind = "app" | "content" | "page" | "template";
export type CatalogItemState = "default" | "selected" | "unavailable";

export type CatalogItemAction = {
  /** Visible text or the accessible name and tooltip for an icon. */
  label: string;
  /** Use an icon-only action. The secondary preview defaults to an eye. */
  icon?: ReactNode;
} & (
  | { href: string; onClick?: never }
  | { href?: never; onClick: MouseEventHandler<HTMLButtonElement> }
);

export type CatalogItemCardProps = Pick<CardContentProps, "media" | "hoverMedia" | "zoomMedia"> & {
  /** Figma `kind`: the item type shown as a label. */
  kind: CatalogItemKind;
  /** Figma `state`. Selected adds a gradient edge. Unavailable disables actions. */
  state?: CatalogItemState;
  /** Figma `Title`. */
  title: ReactNode;
  /** Figma `Summary`. */
  summary?: string;
  /** Figma `Metadata`. */
  metadata?: string;
  /** Optional first action (Figma `Primary action`). */
  primaryAction?: CatalogItemAction;
  /** Optional second action (Figma `Preview action`). */
  secondaryAction?: CatalogItemAction;
  kindLabel?: ReactNode;
  statusLabel?: string;
  className?: string;
};

const selectedAppearance = {
  borderEffect: "gradient",
  "data-effect-border-width": "1px",
  lighting: "accent",
} as const;

const kindIcons = {
  app: AppWindow,
  content: FileText,
  page: PanelsTopLeft,
  template: LayoutTemplate,
};

const kindLabels: Record<CatalogItemKind, string> = {
  app: defaultUiMessages.catalogCard.app,
  content: defaultUiMessages.catalogCard.content,
  page: defaultUiMessages.catalogCard.page,
  template: defaultUiMessages.catalogCard.template,
};
const stateLabels: Record<CatalogItemState, string | undefined> = {
  default: undefined,
  selected: defaultUiMessages.catalogCard.selected,
  unavailable: defaultUiMessages.catalogCard.unavailable,
};

/** Show a template, page, app or content item with its kind, state, preview and actions. */
export function CatalogItemCard({
  className,
  kind,
  kindLabel: kindLabelProp,
  hoverMedia,
  media,
  metadata,
  primaryAction,
  secondaryAction,
  state = "default",
  statusLabel: statusLabelProp,
  summary,
  title,
  zoomMedia,
}: CatalogItemCardProps) {
  const uiText = useUiText("catalogCard");
  const selected = state === "selected";
  const actionLabel = typeof title === "string" ? title : uiText(kind, kindLabels[kind]);
  const kindLabel = kindLabelProp === undefined ? uiText(kind, kindLabels[kind]) : kindLabelProp;
  const defaultStatus = stateLabels[state];
  const statusLabel = statusLabelProp ?? (defaultStatus && uiText(state, defaultStatus));
  const unavailable = state === "unavailable";
  const KindIcon = kindIcons[kind];
  return (
    <Card
      {...(selected && selectedAppearance)}
      className={cn(
        "group/content w-full gap-md rounded-xl p-md text-left",
        selected && "border-transparent",
        unavailable && "border-dashed",
        className,
      )}
      data-kind={kind}
      data-slot="catalog-item-card"
      data-state={state}
      gradient={unavailable ? undefined : "accent-glow"}
      layout="custom"
      type={unavailable ? "subtle" : "default"}
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-sm text-sm font-medium wrap-anywhere">
        <span className="inline-flex min-w-0 items-center gap-sm">
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-lg",
              unavailable ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
            )}
          >
            <KindIcon aria-hidden size={16} />
          </span>
          {kindLabel}
        </span>
        {statusLabel ? (
          <span
            className={cn(
              "inline-flex min-w-0 items-center gap-xs rounded-full px-sm py-1 text-xs font-semibold",
              selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
            )}
            data-slot="catalog-item-status"
          >
            {selected && <Check aria-hidden className="shrink-0" size={14} strokeWidth={2.5} />}
            {unavailable && <LockKeyhole aria-hidden className="shrink-0" size={13} />}
            {statusLabel}
          </span>
        ) : null}
      </div>
      <CardContent
        className={cn(
          "wrap-anywhere",
          unavailable &&
            "*:data-[slot=card-content-media]:opacity-70 *:data-[slot=card-content-media]:grayscale",
        )}
        description={summary}
        embedded
        hoverMedia={unavailable ? undefined : hoverMedia}
        media={media}
        metadata={metadata}
        title={title}
        zoomMedia={!unavailable && zoomMedia}
      />
      {primaryAction || secondaryAction ? (
        <ActionGroup
          aria-label={actionLabel}
          className="mt-auto items-center gap-sm border-t border-border/70 pt-md"
          data-slot="catalog-item-actions"
        >
          <CatalogAction action={primaryAction} disabled={unavailable} primary />
          <CatalogAction action={secondaryAction} disabled={unavailable} />
        </ActionGroup>
      ) : null}
    </Card>
  );
}

function CatalogAction({
  action,
  disabled,
  primary = false,
}: {
  action?: CatalogItemAction;
  disabled: boolean;
  primary?: boolean;
}) {
  if (!action) return null;
  const target =
    action.href && !disabled ? { href: action.href } : { disabled, onClick: action.onClick };
  const icon = action.icon ?? (primary ? null : <Eye />);
  return (
    <Button
      {...target}
      className={
        icon
          ? "group/tool"
          : "h-auto min-h-10 min-w-0 max-w-full grow gap-sm py-1 text-center leading-5 whitespace-normal wrap-anywhere"
      }
      {...(icon ? { size: "icon-xl", tooltip: action.label } : { size: "lg" })}
      variant={icon ? undefined : "outline"}
    >
      {icon ? (
        <span
          aria-hidden
          className="motion-safe:transition-transform motion-duration-fast [--tool-lift:calc(-0.5*var(--spacing)*var(--motion-scale,1))] motion-safe:group-focus-visible/tool:translate-y-(--tool-lift) motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover/tool:translate-y-(--tool-lift) [&_svg]:size-4.5"
        >
          {icon}
        </span>
      ) : (
        <>
          {action.label}
          <ArrowRight aria-hidden />
        </>
      )}
    </Button>
  );
}
