"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAppLocale, useMessages } from "@internal/config/i18n/react";
import { Dialog, DialogPanel, DialogTitle } from "@mystudio/ui/dialog";

import type { LoginOptions } from "@/lib/auth/get-login-options";

import { LoginScreen } from "./LoginScreen";

export function LoginDialog(options: LoginOptions) {
  const router = useRouter();
  // The page behind the dialog already chose a language, including explicit / and /tr routes.
  const locale = useAppLocale();
  const messages = useMessages();
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : document.activeElement,
  );

  return (
    <Dialog onOpenChange={(open) => !open && router.back()} open>
      <DialogPanel
        aria-describedby={undefined}
        className="max-h-[calc(100dvh-2rem)] max-w-2xl overflow-hidden p-0 min-[900px]:max-w-6xl [&>button]:z-10"
        closeLabel={messages.appearance.close}
        onCloseAutoFocus={(event) => {
          if (opener instanceof HTMLElement && opener.isConnected) {
            event.preventDefault();
            opener.focus({ preventScroll: true });
          }
        }}
      >
        <DialogTitle className="sr-only">{messages.legal.signIn}</DialogTitle>
        <div className="overflow-y-auto overscroll-contain pt-6 sm:px-lg sm:pb-sm">
          <LoginScreen {...options} layout="dialog" locale={locale} />
        </div>
      </DialogPanel>
    </Dialog>
  );
}
