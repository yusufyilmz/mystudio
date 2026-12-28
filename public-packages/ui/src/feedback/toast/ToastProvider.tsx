"use client";

import { type ReactNode, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { useThemeScope } from "../../theme/providers/theme-scope/theme-scope-context";
import { ToastViewport } from "./ToastViewport";
import { ToastContext, type ToastContextProps, type ToastType } from "./toast-context";

/**
 * Shows notifications in the document body. Set `viewport={false}` to place
 * your own `ToastViewport` inside the provider.
 */
export function ToastProvider({
  children,
  viewport = true,
}: {
  children: ReactNode;
  viewport?: boolean;
}) {
  const scope = useThemeScope();
  const [toast, setToast] = useState<ToastContextProps["toast"]>({
    message: "",
    open: false,
    severity: "success",
  });

  // The actions must keep their identity across notification changes: request hooks list
  // them as effect dependencies, so a new callback per notification loops forever.
  const actions = useMemo(() => {
    const show = (severity: ToastType) => (message: string) =>
      setToast({ message, open: true, severity });
    return {
      close: () => setToast((prev) => ({ ...prev, open: false })),
      showError: show("error"),
      showInfo: show("info"),
      showSuccess: show("success"),
      showWarning: show("warning"),
    };
  }, []);

  const value = useMemo<ToastContextProps>(() => ({ ...actions, toast: toast }), [actions, toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* The provider can wrap the entire HTML document. */}
      {viewport && toast.open && createPortal(<ToastViewport {...scope} />, document.body)}
    </ToastContext.Provider>
  );
}
