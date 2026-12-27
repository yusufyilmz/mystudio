import type { ComponentProps } from "react";

import { useUiText } from "../../layout/locale";

type ButtonElementProps = ComponentProps<"button"> & {
  loading?: boolean;
  loadingLabel?: string;
};

function LoadingBar({ label }: { label?: string }) {
  const uiText = useUiText("spinner");
  return (
    <span
      aria-label={label ?? uiText("loading", "Loading")}
      className="pointer-events-none absolute inset-0 m-auto h-1 w-3/5 max-w-20 overflow-hidden rounded-full bg-current/20"
      data-slot="button-loading"
      role="status"
    >
      <span
        aria-hidden="true"
        className="motion-button-progress mx-auto block h-full w-2/5 rounded-full bg-current"
      />
    </span>
  );
}

export function ButtonElement({
  children,
  disabled,
  loading = false,
  loadingLabel,
  type = "button",
  ...props
}: ButtonElementProps) {
  return (
    <button aria-busy={loading || undefined} disabled={disabled || loading} type={type} {...props}>
      {loading ? (
        <>
          <span aria-hidden="true" className="invisible inline-flex items-center gap-[inherit]">
            {children}
          </span>
          <LoadingBar label={loadingLabel} />
        </>
      ) : (
        children
      )}
    </button>
  );
}
