"use client";

import { useState, useTransition } from "react";

import {
  getMessages,
  isLocale,
  type Locale,
  localeCookieName,
  localeNames,
  locales,
} from "@internal/config/i18n";
import { LanguageSelector } from "@mystudio/ui/language-selector";

import type { LocaleSaveState } from "@/actions/account/save-account-locale";

type PageLanguageProps = {
  compact?: boolean;
  locale: Locale;
  saveLocaleAction?: (locale: Locale) => Promise<LocaleSaveState>;
};

export function PageLanguage({ compact, locale, saveLocaleAction }: PageLanguageProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<LocaleSaveState["error"]>();
  const { home, studio } = getMessages(locale);
  const change = (next: string) => {
    if (!isLocale(next) || next === locale) return;
    startTransition(async () => {
      setError(undefined);
      if (saveLocaleAction) {
        try {
          const result = await saveLocaleAction(next);
          if (result.error) {
            setError(result.error);
            return;
          }
        } catch {
          setError("save");
          return;
        }
      } else {
        // biome-ignore lint/suspicious/noDocumentCookie: guests need a server-readable interface preference
        document.cookie = `${localeCookieName}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
      }
      const current = new URL(window.location.href);
      if (current.pathname === "/" || current.pathname === "/tr") {
        current.pathname = next === "tr" ? "/tr" : "/";
        window.location.assign(current);
      } else if (!saveLocaleAction) {
        window.location.reload();
      }
    });
  };
  return (
    <>
      <LanguageSelector
        className={compact ? undefined : "w-44 max-[360px]:w-36 max-[360px]:px-s"}
        disabled={pending}
        label={compact ? home.homeHeader.switchLanguage : studio.account.language}
        onValueChange={change}
        options={locales.map((value) => ({
          code: compact ? value.toUpperCase() : undefined,
          label: localeNames[value],
          value,
        }))}
        presentation={compact ? "compact" : "field"}
        value={locale}
        variant="ghost"
      />
      {error && (
        <span className="text-sm text-destructive" role="alert">
          {studio.account.errors[error]}
        </span>
      )}
    </>
  );
}
