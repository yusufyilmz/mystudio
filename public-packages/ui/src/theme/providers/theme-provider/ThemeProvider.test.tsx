// @vitest-environment jsdom
import { useContext } from "react";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Background } from "../../../layout/background";
import { themeBootstrapScript } from "../../apply/page";
import { ThemeScopeProvider } from "../theme-scope";
import { ThemeProvider, type ThemeProviderProps } from "./ThemeProvider";
import { ThemeContext } from "./theme-context";
import { createThemeStore } from "./theme-store";

let systemDark = false;
const systemListeners = new Set<() => void>();

function Controls() {
  const theme = useContext(ThemeContext);
  return (
    <>
      <button onClick={theme?.toggle} type="button">
        {theme?.mode}
      </button>
      <button onClick={theme?.preferences?.reset} type="button">
        reset
      </button>
    </>
  );
}

const hostKey = { storageKey: "first:theme", version: 2 };
let store = createThemeStore(hostKey);

const mount = (options: Partial<ThemeProviderProps> = {}) =>
  render(
    <ThemeProvider accent="cyan" defaultMode="light" store={store} {...options}>
      <Controls />
    </ThemeProvider>,
  );

const root = () => document.documentElement;
const choose = (themePreferences: Record<string, string>) =>
  act(() => store.setState({ themePreferences }));
const saved = (themePreferences: Record<string, string>, activeMode: string | null = null) =>
  localStorage.setItem(
    hostKey.storageKey,
    JSON.stringify({ state: { activeMode, themePreferences }, version: hostKey.version }),
  );

describe("ThemeProvider", () => {
  beforeEach(() => {
    systemDark = false;
    store = createThemeStore(hostKey);
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: (_: string, listener: () => void) => systemListeners.add(listener),
      get matches() {
        return systemDark;
      },
      removeEventListener: (_: string, listener: () => void) => systemListeners.delete(listener),
    }));
  });

  afterEach(() => {
    cleanup();
    systemListeners.clear();
    localStorage.clear();
    for (const { name } of [...root().attributes]) root().removeAttribute(name);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("applies background defaults to descendants and lets a scope override only its own choices", () => {
    render(
      <ThemeProvider
        background={{ effect: "aurora", fill: "card" }}
        defaultMode="light"
        store={store}
      >
        <Background data-testid="page" />
        <ThemeScopeProvider background={{ effect: "mesh" }}>
          <Background data-testid="preview" />
          <Background data-testid="plain" effect="none" fill="muted" />
        </ThemeScopeProvider>
        <ThemeScopeProvider isolated>
          <Background data-testid="isolated" />
        </ThemeScopeProvider>
      </ThemeProvider>,
    );
    expect(screen.getByTestId("page").dataset).toMatchObject({ effect: "aurora", fill: "card" });
    expect(screen.getByTestId("preview").dataset).toMatchObject({ effect: "mesh", fill: "card" });
    expect(screen.getByTestId("plain").dataset.fill).toBe("muted");
    expect(screen.getByTestId("plain").querySelector('[data-layer="effect"]')).toBeNull();
    expect(screen.getByTestId("isolated").dataset.fill).toBe("default");
    expect(screen.getByTestId("isolated").dataset.effect).toBeUndefined();
    expect(store.getState().themePreferences).toEqual({});
  });

  it("keeps background choices separate from theme controls and restores defaults on reset", () => {
    saved({ animation: "none", "bg-animation": "float", effect: "mesh", gradient: "subtle" });
    const { rerender } = render(
      <ThemeProvider
        background={{ effect: "aurora", gradient: "ocean" }}
        defaultMode="light"
        store={store}
      >
        <Controls />
        <Background data-testid="page" />
      </ThemeProvider>,
    );
    const page = screen.getByTestId("page");
    expect(root().dataset).toMatchObject({
      animation: "none",
      bgAnimation: "float",
      bgGradient: "ocean",
      effect: "mesh",
      gradient: "subtle",
    });
    expect(page.dataset.effect).toBe("mesh");
    expect(page.querySelector('[data-layer="animation"]')).toBeTruthy();
    choose({ "bg-gradient": "sky", effect: "invalid" });
    expect(root().dataset.effect).toBe("aurora");
    expect(root().dataset.bgGradient).toBe("sky");
    expect(page.dataset.effect).toBe("aurora");
    fireEvent.click(screen.getByText("reset"));
    expect(root().dataset.bgGradient).toBe("ocean");
    expect(root().dataset.bgAnimation).toBeUndefined();
    expect(page.querySelector('[data-layer="animation"]')).toBeNull();
    rerender(
      <ThemeProvider defaultMode="light" store={store}>
        <Background />
      </ThemeProvider>,
    );
    expect(root().dataset.effect).toBeUndefined();
    expect(root().dataset.bgGradient).toBeUndefined();
  });

  it("writes saved choices, aliases, scale and companion color to the root", () => {
    mount();

    choose({ companion: "aqua", radius: "none", scale: "110", spacing: "cozy" });

    expect(root().dataset.spacing).toBe("spacious");
    expect(root().dataset.radius).toBe("square");
    expect(root().style.getPropertyValue("--scale-factor")).toBe("1.1");
    expect(root().dataset.companion).toBe("aqua");
    expect(root().style.getPropertyValue("--companion-accent")).toBe("var(--clr-aqua-600)");
    choose({ companion: "white" });
    expect(root().style.getPropertyValue("--companion-accent")).toBe("var(--clr-white)");
  });

  it("restores what the page had when choices are reset", () => {
    root().setAttribute("data-radius", "base");
    root().setAttribute("data-companion", "cyan");
    mount();
    choose({ brand: "aqua", companion: "aqua", radius: "pill", scale: "90", spacing: "compact" });

    choose({});

    expect(root().dataset.radius).toBe("base");
    expect(root().dataset.companion).toBe("cyan");
    expect(root().dataset.spacing).toBeUndefined();
    expect(root().dataset.accent).toBe("cyan");
    expect(root().dataset.iconColor).toBe("inherit");
    expect(root().style.getPropertyValue("--scale-factor")).toBe("");
    expect(root().style.getPropertyValue("--companion-accent")).toBe("");
  });

  it("restores the original background attributes when the provider unmounts", () => {
    root().dataset.effect = "orbs";
    const { unmount } = mount({ background: { effect: "mesh", image: "rings" } });
    expect(root().dataset.effect).toBe("mesh");
    unmount();
    expect(root().dataset.effect).toBe("orbs");
    expect(root().dataset.image).toBeUndefined();
  });

  it("restores a server value recorded by the bootstrap script", () => {
    root().setAttribute("data-radius", "pill");
    root().dataset.appearanceDefaults = JSON.stringify({ radius: "base" });
    mount();

    expect(root().dataset.radius).toBe("base");
  });

  it("keeps the bootstrapped choices through mount and restores document defaults on reset", () => {
    root().dataset.theme = "platform";
    root().dataset.accent = "cyan";
    root().dataset.radius = "base";
    saved({
      brand: "copper",
      "effect-glow-blur": "8px",
      radius: "none",
      scale: "110",
      theme: "winter",
    });
    const snapshot = () => ({
      accent: root().dataset.accent,
      blur: root().style.getPropertyValue("--effect-glow-blur"),
      brand: root().dataset.brand,
      radius: root().dataset.radius,
      scale: root().style.getPropertyValue("--scale-factor"),
      theme: root().dataset.theme,
    });

    new Function(themeBootstrapScript({ ...hostKey, fallbackMode: "light" }))();
    const boot = snapshot();
    expect(boot).toEqual({
      accent: "copper",
      blur: "8px",
      brand: "copper",
      radius: "square",
      scale: "1.1",
      theme: "winter",
    });
    mount({ accent: undefined });
    expect(snapshot()).toEqual(boot);

    fireEvent.click(screen.getByText("reset"));
    expect(snapshot()).toEqual({
      accent: "cyan",
      blur: "",
      brand: undefined,
      radius: "base",
      scale: "",
      theme: "platform",
    });
  });

  it("uses the same account overrides before and after the provider mounts", () => {
    const accountTheme = {
      activeMode: "light",
      themePreferences: { brand: null, radius: "pill" },
    } as const;
    root().dataset.theme = "platform";
    saved({ brand: "copper", radius: "none", spacing: "cozy" }, "dark");
    const guestRecord = localStorage.getItem(hostKey.storageKey);

    new Function(themeBootstrapScript({ ...hostKey, accountTheme, fallbackMode: "dark" }))();
    const expected = { mode: "light", radius: "pill", spacing: "spacious", theme: "platform" };
    expect(root().dataset).toMatchObject(expected);
    expect(root().dataset.brand).toBeUndefined();

    const account = store.connectAccount({ save: async () => {}, values: accountTheme });
    mount({ defaultMode: "dark" });
    expect(root().dataset).toMatchObject(expected);
    expect(root().dataset.brand).toBeUndefined();
    expect(localStorage.getItem(hostKey.storageKey)).toBe(guestRecord);

    act(account.disconnect);
    expect(root().dataset).toMatchObject({ brand: "copper", mode: "dark", radius: "square" });
  });

  it("applies a chosen interface theme with its preset over the page theme", () => {
    mount({ defaultTheme: "platform" });
    expect(root().dataset.theme).toBe("platform");

    choose({ theme: "winter" });

    expect(root().dataset.theme).toBe("winter");
    const winter = document.documentElement.getAttributeNames().sort();
    choose({});
    expect(root().dataset.theme).toBe("platform");
    expect(winter.length).toBeGreaterThan(root().getAttributeNames().length);
  });

  it("removes, keeps or overrides the page theme as the route asks", () => {
    root().dataset.theme = "server";
    mount().unmount();
    expect(root().dataset.theme).toBe("server");

    mount({ defaultTheme: null });
    expect(root().dataset.theme).toBeUndefined();
    choose({ theme: "winter" });
    expect(root().dataset.theme).toBeUndefined();
  });

  it("uses a chosen brand as accent, and as brand only on a themed page", () => {
    mount().unmount();
    const page = mount();
    choose({ brand: "aqua" });
    expect(root().dataset.accent).toBe("aqua");
    expect(root().dataset.brand).toBeUndefined();
    page.unmount();

    mount({ defaultTheme: "platform" });
    expect(root().dataset.brand).toBe("aqua");
  });

  it("applies the route's portfolio theme until the visitor picks one", () => {
    const page = mount({ portfolioTheme: "paper" });
    expect(root().dataset.portfolioTheme).toBe("paper");

    choose({ "portfolio-theme": "graphite" });
    expect(root().dataset.portfolioTheme).toBe("graphite");
    // A value that is not in the lists is ignored, so the route's theme stays.
    choose({ "portfolio-theme": "unknown-theme" });
    expect(root().dataset.portfolioTheme).toBe("paper");
    choose({});
    expect(root().dataset.portfolioTheme).toBe("paper");

    page.rerender(
      <ThemeProvider accent="cyan" defaultMode="light" store={store}>
        <Controls />
      </ThemeProvider>,
    );
    expect(root().dataset.portfolioTheme).toBeUndefined();
  });

  it("returns to the latest route portfolio default after clearing a previously saved choice", () => {
    saved({ "portfolio-theme": "graphite" });
    const { rerender } = mount({ portfolioTheme: "paper" });
    expect(root().dataset.portfolioTheme).toBe("graphite");
    rerender(
      <ThemeProvider defaultMode="light" portfolioTheme="gloom" store={store}>
        <Controls />
      </ThemeProvider>,
    );
    expect(root().dataset.portfolioTheme).toBe("graphite");
    choose({});
    expect(root().dataset.portfolioTheme).toBe("gloom");
  });

  it("releases a route's pointer restriction when the host changes its default", () => {
    const { rerender } = mount({ defaultPointerEffects: false });
    expect(root().dataset.effectAllowPointerEffects).toBe("0");
    rerender(
      <ThemeProvider defaultMode="light" defaultPointerEffects store={store}>
        <Controls />
      </ThemeProvider>,
    );
    expect(root().dataset.effectAllowPointerEffects).toBeUndefined();
  });

  it.each([
    { brand: "blue", fallbackMode: "light", mode: "dark" },
    { brand: undefined, fallbackMode: "dark", mode: "light" },
  ] as const)(
    "keeps Studio in system $mode from first paint through mount and reset",
    ({ brand, fallbackMode, mode }) => {
      systemDark = mode === "dark";
      root().dataset.theme = "studio";
      root().dataset.mode = fallbackMode;
      root().classList.toggle("dark", fallbackMode === "dark");
      saved(brand ? { brand } : {}, "system");
      const readColors = () => ({
        brand: root().dataset.brand,
        dark: root().classList.contains("dark"),
        mode: root().dataset.mode,
        theme: root().dataset.theme,
      });

      new Function(themeBootstrapScript({ ...hostKey, fallbackMode }))();
      const firstPaint = readColors();
      expect(firstPaint).toEqual({ brand, dark: systemDark, mode, theme: "studio" });
      mount({ defaultMode: fallbackMode, defaultTheme: "studio" });
      expect(readColors()).toEqual(firstPaint);
      expect(store.getState().activeMode).toBe("system");

      fireEvent.click(screen.getByRole("button", { name: "reset" }));
      expect(readColors()).toEqual({ ...firstPaint, brand: undefined });
    },
  );

  it("follows the device in system mode and lets the toggle override it", () => {
    mount({ defaultMode: "system" });
    expect(root().dataset.mode).toBe("light");

    systemDark = true;
    act(() => {
      for (const listener of [...systemListeners]) listener();
    });
    expect(root().dataset.mode).toBe("dark");
    expect(root().classList.contains("dark")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "dark" }));
    expect(store.getState().activeMode).toBe("light");
    expect(root().classList.contains("dark")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "reset" }));
    expect(store.getState().activeMode).toBe("system");
    expect(root().dataset.mode).toBe("dark");
  });

  it("restores saved choices after mount and picks up another tab's change", () => {
    saved({ spacing: "spacious" }, "dark");
    mount();
    expect(root().dataset.spacing).toBe("spacious");
    expect(root().dataset.mode).toBe("dark");

    saved({ spacing: "compact" }, "light");
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: hostKey.storageKey }));
    });
    expect(root().dataset.spacing).toBe("compact");
    expect(root().dataset.mode).toBe("light");
  });

  it("ignores another tab's storage while account settings are active", () => {
    mount();
    store.connectAccount({ save: async () => {}, values: { themePreferences: {} } });
    saved({ spacing: "compact" });

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: hostKey.storageKey }));
    });

    expect(root().dataset.spacing).toBeUndefined();
  });

  describe.each([
    { defaultMode: "light", glow: true, host: "a studio", resetMode: "system" },
    { defaultMode: "dark", glow: false, host: "a marketplace", resetMode: "dark" },
  ] as const)("for $host", ({ defaultMode, glow, resetMode }) => {
    const options = { defaultMode, defaultPointerEffects: glow, resetMode };
    const pointer = () => root().getAttribute("data-effect-allow-pointer-effects");

    it("starts from the host's defaults and returns to them on reset", () => {
      mount(options);
      expect(root().dataset.mode).toBe(defaultMode);
      expect(pointer()).toBe(glow ? null : "0");

      choose({ "effect-allow-pointer-effects": glow ? "0" : "1" });
      expect(pointer()).toBe(glow ? "0" : "1");

      fireEvent.click(screen.getByRole("button", { name: "reset" }));
      expect(store.getState()).toEqual({ activeMode: resetMode, themePreferences: {} });
      expect(pointer()).toBe(glow ? null : "0");
    });
  });

  it("swaps the default theme for a brand and back again on reset", () => {
    mount({ accent: undefined, brandReplacesTheme: true, defaultTheme: "royal-indigo" });

    choose({ brand: "copper" });
    expect(root().dataset.brand).toBe("copper");
    expect(root().dataset.theme).toBeUndefined();
    expect(root().dataset.accent).toBeUndefined();

    fireEvent.click(screen.getByRole("button", { name: "reset" }));
    expect(root().dataset.theme).toBe("royal-indigo");
    expect(root().dataset.brand).toBeUndefined();
  });

  it("restores a new page default after a brand replaced the first one", () => {
    root().dataset.appearanceDefaults = JSON.stringify({ theme: "royal-indigo" });
    saved({});

    mount({ brandReplacesTheme: true, defaultTheme: "winter" });

    expect(root().dataset.theme).toBe("winter");
  });
});
