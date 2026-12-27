// @vitest-environment jsdom
import { type ReactNode, useContext } from "react";

import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CompanionLayoutContext,
  useCompanionLayout,
} from "../../chat/agent-companion/layout-storage";
import { Mail } from "../../icons";
import { createThemeStore } from "../../theme/providers/theme-provider/theme-store";
import { LocaleProvider, useLocale, useLocaleMessages } from "../locale";
import { PageProviders, type PageProvidersProps } from "./PageProviders";

const store = createThemeStore({ storageKey: "page-providers:test", version: 1 });

function CompanionPosition() {
  const { layout } = useCompanionLayout("studio");
  return <p>{layout ? `${layout.x},${layout.y}` : "Default position"}</p>;
}

function Language() {
  const locale = useLocale();
  const messages = useLocaleMessages();
  return (
    <p>
      {locale} / {messages.appearance?.search ?? "Search"}
    </p>
  );
}

const mount = (children: ReactNode, options: Partial<PageProvidersProps> = {}) =>
  render(
    <PageProviders defaultMode="light" store={store} {...options}>
      {children}
    </PageProviders>,
  );

describe("PageProviders", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: () => {},
      matches: false,
      removeEventListener: () => {},
    }));
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    for (const { name } of [...document.documentElement.attributes])
      document.documentElement.removeAttribute(name);
    vi.unstubAllGlobals();
  });

  it("applies the page's theme to the document", () => {
    mount("Page", { accent: "violet", defaultTheme: "paper" });

    expect(document.documentElement.dataset.theme).toBe("paper");
    expect(document.documentElement.dataset.accent).toBe("violet");
  });

  it("shares the page language and the whole catalog with descendants", () => {
    const messages = { appearance: { search: "Ara" }, navigation: { home: "Ana sayfa" } };
    const { result } = renderHook(() => ({ locale: useLocale(), messages: useLocaleMessages() }), {
      wrapper: ({ children }) => (
        <PageProviders defaultMode="light" locale="tr" messages={messages} store={store}>
          {children}
        </PageProviders>
      ),
    });
    expect(result.current.locale).toBe("tr");
    expect(result.current.messages).toBe(messages);
  });

  it("inherits the host catalog until the page changes language", () => {
    const page = (locale?: string) => (
      <LocaleProvider locale="tr" messages={{ appearance: { search: "Ara" } }}>
        <PageProviders defaultMode="light" locale={locale} store={store}>
          <Language />
        </PageProviders>
      </LocaleProvider>
    );
    const { rerender } = render(page());
    expect(screen.getByText("tr / Ara")).toBeTruthy();
    rerender(page("en"));
    expect(screen.getByText("en / Search")).toBeTruthy();
  });

  it("keeps the host's companion storage when omitted", () => {
    const storage = {
      readLayout: () => ({ x: 12, y: 24 }),
      subscribe: () => () => {},
      writeLayout: () => {},
    };
    const { result } = renderHook(() => useContext(CompanionLayoutContext), {
      wrapper: ({ children }) => (
        <CompanionLayoutContext.Provider value={storage}>
          <PageProviders defaultMode="light" store={store}>
            {children}
          </PageProviders>
        </CompanionLayoutContext.Provider>
      ),
    });

    expect(result.current).toBe(storage);
  });

  it("draws icons with the host's defaults, which an icon can still override", () => {
    const { container } = mount(
      <>
        <Mail />
        <Mail size={16} />
      </>,
      { icons: { nonScalingStroke: true, size: 32, strokeWidth: 1.5 } },
    );

    const [normal, sized] = container.querySelectorAll("svg");
    expect(normal?.getAttribute("width")).toBe("32");
    expect(normal?.getAttribute("stroke-width")).toBe("1.5");
    expect(normal?.firstElementChild?.getAttribute("vector-effect")).toBe("non-scaling-stroke");
    expect(sized?.getAttribute("width")).toBe("16");
  });

  it("places the companion where the host's storage remembers it", () => {
    mount(<CompanionPosition />, {
      companionLayout: {
        readLayout: () => ({ x: 4, y: 8 }),
        subscribe: () => () => {},
        writeLayout: () => {},
      },
    });

    expect(screen.getByText("4,8")).toBeTruthy();
  });
});
