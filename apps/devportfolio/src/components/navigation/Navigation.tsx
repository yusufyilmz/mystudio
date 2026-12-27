"use client";

import { useState } from "react";

import { Moon, Palette, ScrollText, Sun } from "lucide-react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { Button } from "@mystudio/ui/button";
import { FloatingPanel, FloatingPanelRadioGroup } from "@mystudio/ui/floating-panel";
import { Header } from "@mystudio/ui/header";
import { LanguageSelector } from "@mystudio/ui/language-selector";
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

export function Navigation({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState("");
  const { homeHeader: copy } = getMessages(locale).home;
  const turkish = locale === "tr";
  const home = turkish ? "/tr" : "/";
  const themeLabel = turkish ? "Tema seç" : "Choose theme";
  return (
    <div className="relative z-10 mx-auto w-full max-w-[80rem] px-4 pt-4 sm:px-6 lg:px-10">
      <Header
        actions={
          <>
            <Button className="hidden sm:inline-flex" href="#examples" variant="ghost">
              {copy.navExamples}
            </Button>
            <Button href={turkish ? "/login?lang=tr" : "/login"} size="sm" variant="outline">
              {copy.signIn}
            </Button>
          </>
        }
        className="gap-xs max-sm:px-xs"
        leading={
          <Brand className="max-[440px]:[&_span]:hidden" href={home} label="mydevportfolio." />
        }
        settings={
          <>
            <LanguageSelector
              label={copy.switchLanguage}
              onValueChange={(lang) => window.location.assign(lang === "tr" ? "/tr" : "/?lang=en")}
              options={languages}
              presentation="compact"
              value={locale}
            />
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
                <Button size="icon-lg" tooltip={themeLabel} variant="neutral">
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
          </>
        }
      />
    </div>
  );
}
