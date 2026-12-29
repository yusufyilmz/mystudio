"use client";

import { useState } from "react";

import { Moon, Palette, ScrollText, Sun } from "lucide-react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { Button } from "@mystudio/ui/button";
import { FloatingPanel, FloatingPanelRadioGroup } from "@mystudio/ui/floating-panel";
import { PageHeader } from "@mystudio/ui/header";
import { LanguageSelector } from "@mystudio/ui/language-selector";
import { RouterLink } from "@mystudio/ui/link";
import { MenuItem } from "@mystudio/ui/menu-item";

import { themeStore } from "@/stores/theme/theme-store";

const languages = [
  { code: "EN", label: "English", value: "en" },
  { code: "TR", label: "Türkçe", value: "tr" },
];
const themes = [
  { en: "Dark", icon: Moon, mode: "dark", theme: "platform", tr: "Koyu" },
  { en: "Light", icon: Sun, mode: "light", theme: "platform", tr: "Açık" },
  { en: "Paper", icon: ScrollText, mode: "light", theme: "paper", tr: "Kâğıt" },
] as const;

function selectTheme({ theme, mode }: (typeof themes)[number]) {
  const { themePreferences } = themeStore.getState();
  themeStore.setState({ activeMode: mode, themePreferences: { ...themePreferences, theme } });
  for (const [key, value] of Object.entries({ mode, theme })) {
    // biome-ignore lint/suspicious/noDocumentCookie: fixed guest preferences must be available to the next server render.
    document.cookie = `mvp-${key}=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }
}

function changeLanguage(locale: string) {
  const url = new URL(window.location.href);
  if (url.pathname === "/" || url.pathname === "/tr") {
    url.pathname = locale === "tr" ? "/tr" : "/";
  }
  if (url.pathname === "/tr") url.searchParams.delete("lang");
  else url.searchParams.set("lang", locale);
  window.location.assign(url.href);
}

export function Navigation({
  locale,
  pathname = locale === "tr" ? "/tr" : "/",
}: {
  locale: Locale;
  pathname?: string;
}) {
  const [selected, setSelected] = useState("");
  const { homeHeader: copy } = getMessages(locale).home;
  const turkish = locale === "tr";
  const home = turkish ? "/tr" : "/";
  const themeLabel = turkish ? "Tema seç" : "Choose theme";
  const onHome = pathname === "/" || pathname === "/tr";
  const showSignIn = pathname !== "/login" && pathname !== "/setup";
  return (
    <PageHeader
      brand={<Brand className="max-[440px]:[&_span]:hidden" href={home} label="mydevportfolio." />}
      language={
        <LanguageSelector
          label={copy.switchLanguage}
          onValueChange={changeLanguage}
          options={languages}
          presentation="compact"
          value={locale}
        />
      }
      navigation={{
        items: [
          {
            href: onHome ? "#examples" : `${home}#examples`,
            label: copy.navExamples,
            linkAs: RouterLink,
          },
        ],
        label: copy.navigation,
        mobile: { label: copy.menu },
      }}
      settings={
        <FloatingPanel
          align="end"
          aria-label={themeLabel}
          mode="menu"
          onOpenChange={(open) => {
            if (open) {
              const { theme, mode } = document.documentElement.dataset;
              setSelected(`${theme}-${mode}`);
            }
          }}
          trigger={
            <Button size="icon-lg" tooltip={themeLabel} variant="ghost">
              <Palette aria-hidden="true" />
            </Button>
          }
        >
          <FloatingPanelRadioGroup value={selected}>
            {themes.map((option) => (
              <MenuItem
                icon={<option.icon aria-hidden="true" />}
                indicator="trailing-check"
                key={option.en}
                kind="radio"
                onSelect={() => selectTheme(option)}
                value={`${option.theme}-${option.mode}`}
              >
                {option[locale]}
              </MenuItem>
            ))}
          </FloatingPanelRadioGroup>
        </FloatingPanel>
      }
      signIn={
        showSignIn
          ? { href: turkish ? "/login?lang=tr" : "/login", label: copy.signIn, linkAs: RouterLink }
          : undefined
      }
    />
  );
}
