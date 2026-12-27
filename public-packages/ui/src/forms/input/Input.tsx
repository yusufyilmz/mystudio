import { type ComponentProps, type ReactElement, type ReactNode, useId } from "react";

import { cn } from "../../styles/cn";
import { Label } from "../label";

type InputPresentationProps = {
  /** `comfortable` is the 44px field; `compact` is the 36px default. */
  density?: "compact" | "comfortable";
  /** Visible label linked to the native control. */
  label?: ReactNode;
  /** Supporting copy shown when there is no error. */
  helperText?: ReactNode;
  /** Replaces helper text, marks the field invalid and announces the error. */
  error?: ReactNode;
  containerClassName?: string;
  labelClassName?: string;
  helperClassName?: string;
  /** Decorative icon. Its position follows the current text direction. */
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  /** `lg` is the 59px field used on public portfolio pages. */
  size?: "md" | "lg";
  unstyled?: boolean;
};

export type InputFieldProps = Omit<ComponentProps<"input">, "size"> &
  InputPresentationProps & {
    /** Native size attribute (visible character width). */
    htmlSize?: number;
    textarea?: false;
  };

export type InputTextareaProps = ComponentProps<"textarea"> &
  InputPresentationProps & {
    /** Renders a native multiline text field. Pass `rows` to set its visible height. */
    textarea: true;
    htmlSize?: never;
    type?: never;
  };

export type InputProps = InputFieldProps | InputTextareaProps;

type TextareaSizing = "content" | "fixed";

const heights = {
  comfortable: { field: "h-11", multiline: "min-h-11" },
  compact: { field: "h-9", multiline: "min-h-9" },
  lg: { field: "h-[59px]", multiline: "min-h-[59px]" },
};

function inputClassName({
  className,
  density,
  invalidField,
  iconPosition,
  large,
  textareaSizing,
}: Pick<InputPresentationProps, "density" | "iconPosition"> & {
  className?: string;
  invalidField: boolean;
  large: boolean;
  textareaSizing?: TextareaSizing;
}) {
  const scale = large ? "lg" : (density ?? "compact");
  const controlSize = textareaSizing ? "multiline" : "field";
  return cn(
    "block w-full min-w-0 rounded-2xl border border-input bg-card px-sm text-sm leading-5 text-foreground shadow-md outline-none placeholder:text-muted-foreground enabled:hover:border-primary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 motion-safe:transition-[border-color,box-shadow] motion-duration-fast",
    textareaSizing && "resize-none py-2",
    textareaSizing === "content" && "field-sizing-content max-h-40",
    heights[scale][controlSize],
    large && "px-(--spacing-md) text-base leading-[25px]",
    iconPosition === "start" &&
      (large ? "ps-[calc(var(--spacing-md)+1.5rem)]" : "ps-[calc(var(--spacing-sm)+1.5rem)]"),
    iconPosition === "end" &&
      (large ? "pe-[calc(var(--spacing-md)+1.5rem)]" : "pe-[calc(var(--spacing-sm)+1.5rem)]"),
    invalidField &&
      "border-destructive enabled:hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
    className,
  );
}

function InputWithIcon({
  children,
  disabled,
  icon,
  position,
  large,
}: {
  children: ReactElement;
  disabled?: boolean;
  icon: ReactNode;
  position: "start" | "end";
  large: boolean;
}) {
  const offset = large ? "md" : "sm";
  const placement = {
    end: { md: "end-(--spacing-md)", sm: "end-(--spacing-sm)" },
    start: { md: "start-(--spacing-md)", sm: "start-(--spacing-sm)" },
  };
  return (
    <div className="relative w-full min-w-0" data-slot="input-with-icon">
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 flex items-center text-foreground [&>svg]:size-4 [&>svg]:shrink-0",
          placement[position][offset],
          disabled && "opacity-60",
        )}
      >
        {icon}
      </span>
    </div>
  );
}

function hasContent(value: ReactNode) {
  return Boolean(value) || value === 0;
}

function fieldFeedback(
  error: ReactNode,
  helperText: ReactNode,
  invalid: InputProps["aria-invalid"],
  describedBy: string | undefined,
  messageId: string,
) {
  const hasError = hasContent(error);
  const message = hasError ? error : helperText;
  const hasMessage = hasContent(message);
  return {
    description: [describedBy, hasMessage && messageId].filter(Boolean).join(" ") || undefined,
    hasError,
    hasMessage,
    invalidField: hasError || (invalid !== undefined && String(invalid) !== "false"),
    message,
  };
}

function multilineSizing(
  props: Pick<InputProps, "textarea"> & { rows?: number },
): TextareaSizing | undefined {
  if (!props.textarea) return undefined;
  return props.rows === undefined ? "content" : "fixed";
}

/** Collect a single line or multiline value with an optional label, hint and error. */
export function Input({
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  className,
  containerClassName,
  density = "compact",
  error,
  helperClassName,
  helperText,
  icon,
  iconPosition = "start",
  id,
  label,
  labelClassName,
  size = "md",
  unstyled = false,
  ...props
}: InputProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const messageId = `${controlId}-message`;
  const { hasError, hasMessage, invalidField, message, description } = fieldFeedback(
    error,
    helperText,
    invalid,
    describedBy,
    messageId,
  );
  const large = size === "lg";
  const controlProps = {
    "aria-describedby": description,
    "aria-invalid": hasError || invalid,
    className: unstyled
      ? className
      : inputClassName({
          className,
          density,
          iconPosition: icon ? iconPosition : undefined,
          invalidField,
          large,
          textareaSizing: multilineSizing(props),
        }),
    "data-density": unstyled ? undefined : density,
    "data-size": unstyled ? undefined : size,
    "data-slot": unstyled ? undefined : "input",
    id: hasContent(label) ? controlId : id,
  };

  let control: ReactElement;
  if (props.textarea) {
    const { textarea: _textarea, rows = 1, ...native } = props;
    control = <textarea rows={rows} {...native} {...controlProps} />;
  } else {
    const { textarea: _textarea, htmlSize, ...native } = props;
    control = <input size={htmlSize} {...native} {...controlProps} />;
  }
  if (!unstyled && icon) {
    control = (
      <InputWithIcon disabled={props.disabled} icon={icon} large={large} position={iconPosition}>
        {control}
      </InputWithIcon>
    );
  }

  // Feedback can change while typing. Keep the control mounted when it does.
  const content = (
    <>
      {hasContent(label) && (
        <Label className={labelClassName} htmlFor={controlId} required={props.required}>
          {label}
        </Label>
      )}
      {control}
      {hasMessage && (
        <p
          className={cn(
            "text-xs leading-4.5",
            invalidField ? "text-destructive-text" : "text-muted-foreground",
            helperClassName,
          )}
          data-slot="input-helper"
          id={messageId}
          role={hasError ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </>
  );
  if (!hasContent(label) && !containerClassName) return content;
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-xs", containerClassName)}>{content}</div>
  );
}
