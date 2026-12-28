import type { ResolvedTheme } from "../../providers/theme-provider/theme-context";
import {
  type AppearanceMode,
  type AppearanceValues,
  appearanceAttributeName,
  appearanceOptions,
  backgroundOptions,
  cleanThemePreferences,
  companionAccent,
  effectStyleKeys,
  interfaceThemePresets,
  isAppearanceKey,
  isAppearanceValue,
  type SavedAppearance,
} from "../../variables";

/** The values a page had before saved choices replaced them, keyed by appearance name. */
export type AppearanceRestore = Record<string, string | null>;

export type DocumentTheme = {
  /** A chosen brand without a chosen theme removes `data-theme`, so the brand colors apply. */
  brandReplacesTheme?: boolean;
  /** The viewer's saved choices. */
  preferences: SavedAppearance;
  /** Light or dark. Omit when the host manages the mode itself. */
  mode?: ResolvedTheme;
  /** The page's own accent, used unless the viewer chose a brand. */
  accent?: string;
  /** The page's own icon color. */
  iconColor?: string;
  /** `false` blocks pointer effects until the viewer allows them. */
  pointerEffects?: boolean;
  /** The page's theme. `null` removes it; `undefined` keeps what the page has. */
  theme?: string | null;
};

const accentThemes = new Set<string>(appearanceOptions.brand);

/** `system` follows the device setting. */
export function resolveAppearanceMode(mode: AppearanceMode): ResolvedTheme {
  return mode === "system"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
    : mode;
}

/** Reads the values the bootstrap script replaced before the first paint. */
export function readAppearanceRestore(root: HTMLElement): AppearanceRestore {
  try {
    const saved: unknown = JSON.parse(root.dataset.appearanceDefaults ?? "{}");
    if (!saved || typeof saved !== "object") return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([key, value]) => isAppearanceKey(key) && (typeof value === "string" || value === null),
      ),
    );
  } catch {
    return {};
  }
}

function applyPreference(
  root: HTMLElement,
  key: string,
  value: string,
  restore: AppearanceRestore,
) {
  const name = appearanceAttributeName(key);
  if (!(key in restore)) restore[key] = root.getAttribute(name);
  root.setAttribute(name, value);
  if (key === "companion") root.style.setProperty("--companion-accent", companionAccent(value));
}

function restoreValue(root: HTMLElement, key: string, value: string | null) {
  const name = appearanceAttributeName(key);
  if (value === null) root.removeAttribute(name);
  else root.setAttribute(name, value);
  if (key === "companion") root.style.removeProperty("--companion-accent");
}

/** A provider may be replaced while the document stays mounted. */
export function restoreBackgroundAttributes(root: HTMLElement, restore: AppearanceRestore) {
  for (const [key, value] of Object.entries(restore)) {
    if (Object.hasOwn(backgroundOptions, key)) restoreValue(root, key, value);
  }
}

function applyBrand(
  root: HTMLElement,
  { brand, theme }: AppearanceValues,
  restore: AppearanceRestore,
  brandReplacesTheme: boolean,
) {
  if (!brand || !accentThemes.has(brand)) return;
  if (brandReplacesTheme && !isAppearanceValue("theme", theme)) {
    delete root.dataset.theme;
    root.dataset.brand = brand;
    return;
  }
  if (!("accent" in restore)) restore.accent = root.getAttribute("data-accent");
  root.dataset.accent = brand;
  if (root.dataset.theme) root.dataset.brand = brand;
}

/** Browsers without typed `attr()` read these from variables, so mirror what was written. */
function syncStyles(root: HTMLElement, scale: string | undefined) {
  const percent = Number(scale);
  if (Number.isFinite(percent)) root.style.setProperty("--scale-factor", String(percent / 100));
  else root.style.removeProperty("--scale-factor");
  for (const key of effectStyleKeys) {
    const value = root.getAttribute(appearanceAttributeName(key));
    if (value) root.style.setProperty(`--${key}`, value);
    else root.style.removeProperty(`--${key}`);
  }
}

function applyPreferences(
  root: HTMLElement,
  saved: AppearanceValues,
  restore: AppearanceRestore,
  brandReplacesTheme: boolean,
) {
  const preset =
    root.dataset.theme && isAppearanceValue("theme", saved.theme)
      ? interfaceThemePresets[saved.theme]
      : {};
  const preferences = cleanThemePreferences({ ...preset, ...saved });
  for (const [key, value] of Object.entries(preferences)) {
    if (key === "mode" || key === "theme" || key === "brand") continue;
    applyPreference(root, key, value, restore);
  }
  for (const [key, value] of Object.entries(restore)) {
    if (key !== "theme" && !(key in preferences)) restoreValue(root, key, value);
  }
  applyBrand(root, preferences, restore, brandReplacesTheme);
  syncStyles(root, preferences.scale);
}

/**
 * Applies the page's theme and the viewer's choices to `root`. Keep one `restore` object for the
 * life of the page so that removing a choice brings back what the page had.
 */
export function applyDocumentTheme(
  root: HTMLElement,
  {
    accent,
    brandReplacesTheme = false,
    iconColor,
    mode,
    pointerEffects,
    preferences,
    theme,
  }: DocumentTheme,
  restore: AppearanceRestore,
) {
  if (accent !== undefined) restore.accent = accent;
  if (iconColor !== undefined) restore["icon-color"] = iconColor;
  const choices: AppearanceValues = {
    ...(pointerEffects === false && { "effect-allow-pointer-effects": "0" }),
    ...cleanThemePreferences(preferences),
  };
  if (mode) {
    root.dataset.mode = mode;
    root.classList.toggle("dark", mode === "dark");
  }
  // Reapply the page's own values before overlaying the viewer's choices.
  // An explicit route default takes precedence over the original document value.
  if (theme !== undefined) restore.theme = theme;
  else if (!("theme" in restore)) restore.theme = root.getAttribute("data-theme");
  restoreValue(root, "theme", restore.theme ? (choices.theme ?? restore.theme) : null);
  // A brand the page came with returns when the viewer stops choosing one.
  if (!("brand" in restore)) restore.brand = root.getAttribute("data-brand");
  delete root.dataset.brand;
  if (accent !== undefined) root.dataset.accent = accent;
  applyPreferences(root, choices, restore, brandReplacesTheme);
}

/** Sets the page's portfolio theme unless the viewer chose one. */
export function applyRoutePortfolioTheme(
  root: HTMLElement,
  portfolioTheme: string | undefined,
  preferences: SavedAppearance,
) {
  if (preferences["portfolio-theme"]) return;
  if (portfolioTheme) root.dataset.portfolioTheme = portfolioTheme;
  else delete root.dataset.portfolioTheme;
}
