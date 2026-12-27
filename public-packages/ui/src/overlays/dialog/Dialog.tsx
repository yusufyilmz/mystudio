"use client";

import { type ComponentProps, createContext, type ReactNode, useContext } from "react";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { TriangleAlert, X } from "lucide-react";
import { AlertDialog as AlertPrimitive } from "radix-ui";

import { useUiText } from "../../layout/locale";
import { cn } from "../../styles/cn";
import {
  modalBackdropClass,
  modalCloseClass,
  modalContentClass,
  modalDescriptionClass,
  modalPanelClass,
  modalTitleClass,
} from "../modal-styles";
import { usePortalScope } from "../usePortalScope";

export type DialogProps = DialogPrimitive.DialogProps & {
  /** Alerts are always modal and ignore outside clicks. Include a DialogCancel for initial focus. */
  variant?: "default" | "alert";
};

const VariantContext = createContext<DialogProps["variant"]>("default");

/** Open a modal for a form or decision. Use variant="alert" for irreversible actions. */
export function Dialog({ variant = "default", ...props }: DialogProps) {
  const Root = variant === "alert" ? AlertPrimitive.Root : DialogPrimitive.Root;
  return (
    <VariantContext.Provider value={variant}>
      <Root {...props} />
    </VariantContext.Provider>
  );
}

export function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  const Trigger =
    useContext(VariantContext) === "alert" ? AlertPrimitive.Trigger : DialogPrimitive.Trigger;
  return <Trigger {...props} />;
}

/** Closes the dialog. Use for the confirming action in an alert. */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  const Close =
    useContext(VariantContext) === "alert" ? AlertPrimitive.Action : DialogPrimitive.Close;
  return <Close {...props} />;
}

/** Closes without confirming and receives initial focus in an alert. */
export function DialogCancel(props: ComponentProps<typeof DialogPrimitive.Close>) {
  const Cancel =
    useContext(VariantContext) === "alert" ? AlertPrimitive.Cancel : DialogPrimitive.Close;
  return <Cancel {...props} />;
}

export function DialogTitle(props: ComponentProps<typeof DialogPrimitive.Title>) {
  const Title =
    useContext(VariantContext) === "alert" ? AlertPrimitive.Title : DialogPrimitive.Title;
  return <Title {...props} />;
}

export function DialogDescription(props: ComponentProps<typeof DialogPrimitive.Description>) {
  const Description =
    useContext(VariantContext) === "alert"
      ? AlertPrimitive.Description
      : DialogPrimitive.Description;
  return <Description {...props} />;
}

const contentVariants = cva([modalContentClass, modalPanelClass, "gap-sm"], {
  defaultVariants: { size: "md" },
  variants: {
    size: {
      lg: "max-w-3xl",
      md: "max-w-lg",
      sm: "max-w-sm",
    },
  },
});

export type DialogContentProps = VariantProps<typeof contentVariants> & {
  /** Override focus restoration when the opener is outside DialogTrigger. */
  onCloseAutoFocus?: DialogPrimitive.DialogContentProps["onCloseAutoFocus"];
  /** Visible title. Also the accessible name of the dialog. */
  title: string;
  /** Explain the consequence of an alert here. */
  description?: string;
  /** Show a warning icon or custom media beside the heading. */
  showMedia?: boolean;
  media?: ReactNode;
  /** Show the description visually. It remains accessible when hidden. */
  showDescription?: boolean;
  /** Show the close button. Defaults to false for alerts and true otherwise. */
  showCloseButton?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Action row rendered below the body. */
  actions?: ReactNode;
  children?: ReactNode;
  /** Optional styling for the body, e.g. independent scrolling. */
  bodyClassName?: string;
  className?: string;
};

/**
 * A modal with a heading, body and actions. Alerts ignore outside clicks and focus DialogCancel.
 * Portal content spreads the theme scope so it keeps the scope of the page that opened it.
 */
export function DialogContent({
  onCloseAutoFocus,
  title,
  description,
  media,
  showMedia = false,
  showDescription = true,
  closeLabel,
  showCloseButton,
  actions,
  bodyClassName,
  children,
  size,
  className,
}: DialogContentProps) {
  const alert = useContext(VariantContext) === "alert";
  const compact = alert && size === "sm";
  const hasClose = showCloseButton ?? !alert;
  const heading = (
    <div
      className={cn(
        "flex min-w-0 flex-col",
        alert ? "gap-md" : "gap-s",
        compact && "items-center text-center",
        hasClose && "pr-10",
      )}
    >
      <DialogTitle
        className={cn(modalTitleClass, "text-xl", alert ? "font-medium" : "font-semibold")}
      >
        {title}
      </DialogTitle>
      {description ? (
        <DialogDescription className={cn(modalDescriptionClass, !showDescription && "sr-only")}>
          {description}
        </DialogDescription>
      ) : null}
    </div>
  );

  return (
    <DialogPanel
      className={className}
      closeLabel={closeLabel}
      onCloseAutoFocus={onCloseAutoFocus}
      showCloseButton={hasClose}
      size={size}
      {...(!description && { "aria-describedby": undefined })}
    >
      {showMedia ? (
        <div className={cn("flex gap-lg", compact ? "flex-col items-center" : "items-start")}>
          <div
            className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted bg-[linear-gradient(145deg,color-mix(in_srgb,var(--primary)_10%,var(--muted)),var(--muted))] text-foreground shadow-xs"
            data-slot="dialog-media"
          >
            {media ?? <TriangleAlert aria-hidden className="size-8" />}
          </div>
          {heading}
        </div>
      ) : (
        heading
      )}
      {children ? (
        <div
          className={cn(
            "rounded-xl bg-muted bg-[linear-gradient(145deg,var(--card),transparent)] p-sm text-sm",
            bodyClassName,
          )}
        >
          {children}
        </div>
      ) : null}
      {actions ? (
        <div
          className={cn("flex flex-wrap gap-s", compact ? "[&>*]:flex-1" : "justify-end")}
          data-slot="dialog-actions"
        >
          {actions}
        </div>
      ) : null}
    </DialogPanel>
  );
}

export type DialogPanelProps = VariantProps<typeof contentVariants> &
  Pick<
    DialogPrimitive.DialogContentProps,
    | "children"
    | "className"
    | "onEscapeKeyDown"
    | "onPointerDownOutside"
    | "onCloseAutoFocus"
    | "aria-describedby"
  > & {
    showCloseButton?: boolean;
    /** Accessible name of the close button. */
    closeLabel?: string;
  };

/** A custom modal layout. Supply DialogTitle and DialogDescription inside the panel. */
export function DialogPanel({
  children,
  className,
  size,
  closeLabel: closeLabelProp,
  showCloseButton,
  ...props
}: DialogPanelProps) {
  const uiText = useUiText("dialog");
  const closeLabel = closeLabelProp === undefined ? uiText("close", "Close") : closeLabelProp;

  const variant = useContext(VariantContext);
  const alert = variant === "alert";
  const { Portal, Overlay, Content } = alert ? AlertPrimitive : DialogPrimitive;
  const scope = usePortalScope();
  return (
    <Portal>
      <Overlay
        className={cn(modalBackdropClass, "motion-modal-scrim", scope.className)}
        {...scope.attributes}
      />
      <Content
        aria-modal={alert || undefined}
        className={cn(
          contentVariants({ size }),
          alert && "gap-md",
          alert && size === "sm" && "max-w-xs",
          className,
          scope.className,
        )}
        data-size={size ?? "md"}
        data-slot="dialog-content"
        data-variant={variant}
        {...props}
        {...scope.attributes}
      >
        {(showCloseButton ?? !alert) ? (
          <DialogClose
            aria-label={closeLabel}
            className={cn(modalCloseClass, "absolute top-(--spacing-md) right-(--spacing-md)")}
          >
            <X aria-hidden className="size-4" />
          </DialogClose>
        ) : null}
        {children}
      </Content>
    </Portal>
  );
}
