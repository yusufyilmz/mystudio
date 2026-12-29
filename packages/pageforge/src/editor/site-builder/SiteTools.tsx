"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useMessages } from "@internal/config/i18n/react";
import type { PageForgeSectionTheme } from "@internal/types/page";
import { Button } from "@mystudio/ui/button";
import { Check, FileText, SlidersHorizontal } from "@mystudio/ui/icons";
import { RouterLink, type RouterLinkProps } from "@mystudio/ui/link";

import { BuilderDock } from "../shared/BuilderDock";
import {
  appearanceTools,
  type Category,
  isCategory,
  SpacingPicker,
  StylePicker,
} from "../shared/DesignFields";
import { type SiteLookActions, SiteLookAssistant, type SiteLookBrand } from "./SiteLookAssistant";
import { type SaveSiteTheme, SiteThemeComparison } from "./SiteThemeComparison";

const titles = {
  add: "Add a page",
  more: "More tools",
  pages: "Page options",
};
type Panel = keyof typeof titles | Category;
const SiteThemeContext = createContext<{
  theme: PageForgeSectionTheme;
} | null>(null);
const PageOptionsContext = createContext<((id: string) => void) | null>(null);

function withBrand(
  { brand: _replaced, ...theme }: PageForgeSectionTheme,
  brand: SiteLookBrand | null,
) {
  return brand ? { ...theme, brand } : theme;
}

export function PageOptionsButton({ id, title }: { id: string; title: string }) {
  const show = useContext(PageOptionsContext);
  return (
    <Button
      aria-label={`Page options for ${title}`}
      disabled={!show}
      onClick={() => show?.(id)}
      size="icon-lg"
      tooltip="Page options"
      variant="ghost"
    >
      <SlidersHorizontal />
    </Button>
  );
}

export function PublicationReviewLink(props: RouterLinkProps) {
  return <RouterLink {...props} prefetch={false} />;
}

export function SiteTools({
  initial,
  saveTheme,
  lookAssistant,
  children,
  add,
  pages,
  archived,
  more,
}: {
  initial: PageForgeSectionTheme;
  saveTheme?: SaveSiteTheme;
  lookAssistant?: SiteLookActions;
  children: ReactNode;
  add: ReactNode;
  pages: { id: string; title: string; options: ReactNode }[];
  archived: ReactNode;
  more: ReactNode;
}) {
  const [draft, setDraft] = useState<PageForgeSectionTheme>();
  // A comparison saves without navigation. A refreshed settings response supplies
  // the next comparison baseline, independently of any local changes in the dock.
  const [applied, setApplied] = useState<{
    source: PageForgeSectionTheme;
    theme: PageForgeSectionTheme;
  }>();
  const savedTheme = applied?.source === initial ? applied.theme : initial;
  const theme = draft ?? savedTheme;
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [selected, setSelected] = useState<string>();
  const current = pages.find((page) => page.id === selected) ?? pages[0];
  const actions: Panel[] = ["add", "pages", "more", ...appearanceTools];
  const text = useMessages().studio.siteThemes;
  const [status, setStatus] = useState<"failed" | "saved" | "stale" | "saving">();
  function write(value: Parameters<typeof setDraft>[0]) {
    setDraft(value);
    setStatus((current) => (current === "saving" ? current : undefined));
  }
  async function applyTheme() {
    if (!saveTheme || status === "saving") return;
    setStatus("saving");
    try {
      const result = await saveTheme(savedTheme, theme);
      if (result === "saved") {
        setApplied({ source: initial, theme });
        setDraft((current) => (current === theme ? undefined : current));
      }
      setStatus(result);
    } catch {
      setStatus("failed");
    }
  }
  useEffect(() => {
    setReady(true);
  }, []);
  function select(next: Panel | null) {
    setPanel(next);
  }
  return (
    <SiteThemeContext.Provider value={{ theme }}>
      <PageOptionsContext.Provider
        value={
          ready
            ? (id) => {
                setSelected(id);
                select("pages");
              }
            : null
        }
      >
        {children}
        <BuilderDock
          actions={actions}
          disabled={!ready}
          footer={
            isCategory(panel) &&
            saveTheme && (
              <>
                <Button disabled={status === "saving"} onClick={applyTheme} type="button">
                  {text.apply}
                </Button>
                {status && status !== "saving" && (
                  <p role={status === "saved" ? "status" : "alert"}>{text[status]}</p>
                )}
              </>
            )
          }
          keepMounted
          label="Site tools"
          panel={panel}
          select={select}
          title={isCategory(panel) ? `Site ${panel}` : titles[panel ?? "more"]}
        >
          {panel === "Theme" && saveTheme && (
            <SiteThemeComparison
              initial={savedTheme}
              save={saveTheme}
              theme={theme}
              write={(next) => {
                write(undefined);
                setApplied({ source: initial, theme: next });
              }}
            />
          )}
          {panel === "Theme" && lookAssistant && (
            <SiteLookAssistant
              actions={lookAssistant}
              onSaved={(brand) => {
                // Unsaved dock changes stay. Only the colour moves.
                setApplied({ source: initial, theme: withBrand(savedTheme, brand) });
                write((current) => current && withBrand(current, brand));
              }}
              theme={savedTheme}
            />
          )}
          {isCategory(panel) && (
            <StylePicker
              category={panel}
              key={panel}
              layout={
                <SpacingPicker name="Site spacing" scope="site" theme={theme} write={write} />
              }
              scope="site"
              select={select}
              theme={theme}
              write={write}
            />
          )}
          <div hidden={panel !== "add"}>{add}</div>
          <div hidden={panel !== "pages"}>
            {current ? (
              <>
                <fieldset className="grid gap-xs">
                  <legend>Page</legend>
                  {pages.map((page) => (
                    <Button
                      aria-pressed={page.id === current.id}
                      data-menu-row=""
                      key={page.id}
                      onClick={() => setSelected(page.id)}
                      variant="outline"
                    >
                      <FileText />
                      <span className="min-w-0 flex-1 truncate text-left">{page.title}</span>
                      {page.id === current.id && <Check />}
                    </Button>
                  ))}
                </fieldset>
                <div key={current.id}>{current.options}</div>
              </>
            ) : (
              <p>Create a page to manage its options.</p>
            )}
            {archived}
          </div>

          <div hidden={panel !== "more"}>{more}</div>
        </BuilderDock>
      </PageOptionsContext.Provider>
    </SiteThemeContext.Provider>
  );
}

export function SitePreview({ src, title }: { src: string; title: string }) {
  const context = useContext(SiteThemeContext);
  const frame = useRef<HTMLIFrameElement>(null);
  const [channel, setChannel] = useState<MessagePort>();
  const appearance = useMemo(
    () => ({ ...context?.theme, mode: context?.theme.mode ?? "system" }),
    [context?.theme],
  );
  useEffect(() => {
    // Sandboxed previews have an opaque origin. Accept a port only from this frame.
    function connect(event: MessageEvent) {
      if (!frame.current || event.source !== frame.current.contentWindow || event.origin !== "null")
        return;
      if (new URL(frame.current.src).origin !== window.location.origin) return;
      if (event.data === "pageforge:thumbnail" && event.ports[0]) setChannel(event.ports[0]);
    }
    window.addEventListener("message", connect);
    return () => window.removeEventListener("message", connect);
  }, []);
  useEffect(() => () => channel?.close(), [channel]);
  useEffect(() => {
    channel?.postMessage(appearance);
  }, [appearance, channel]);
  return (
    <iframe
      data-site-appearance={JSON.stringify(appearance)}
      loading="lazy"
      ref={frame}
      sandbox="allow-scripts"
      src={src}
      tabIndex={-1}
      title={`Saved draft of ${title}`}
    />
  );
}
