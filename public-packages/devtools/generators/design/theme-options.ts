import { createRequire } from "node:module";
import { resolve } from "node:path";

import type { readSettings } from "../../shared/settings.ts";
import { code } from "../catalog/table.ts";

interface ThemeOptions {
  appearanceAttributeName: (key: string) => string;
  appearanceOptions: Record<string, string[]>;
  interfaceThemePresets: Record<string, Record<string, string>>;
}

/** Load the same trusted host module as the UI catalog, relative to the selected project. */
export function renderOptions(root: string, settings: ReturnType<typeof readSettings>) {
  const name = settings.hostModules?.themeOptions;
  if (!name) throw new Error("Set hostModules.themeOptions for the theme reference.");
  const manifest = resolve(root, settings.hostManifest ?? "package.json");
  const host = createRequire(manifest);
  const loader = host.resolve("tsx/cjs/api", { paths: [root, import.meta.dirname] });
  const { require: load }: typeof import("tsx/cjs/api") = host(loader);
  const {
    appearanceOptions: options,
    appearanceAttributeName,
    interfaceThemePresets: presets,
  } = load(name, manifest) as ThemeOptions;

  for (const key of [
    "theme",
    "mode",
    "border",
    "shadow",
    "animation",
    "transition",
    "effect-intensity",
  ]) {
    if (!options?.[key]?.length) throw new Error(`Missing appearanceOptions.${key}.`);
  }
  const themes = options.theme ?? [];
  const rows = Object.entries(options).map(([key, choices]) => {
    if (!Array.isArray(choices) || !choices.length) throw new Error(`Invalid choices for ${key}.`);
    return `| ${code(key)} | ${code(appearanceAttributeName(key))} | ${choices.map(code).join(", ")} |`;
  });
  const matrix = themes.map((theme) => {
    const preset = presets[theme];
    if (!preset || !Object.keys(preset).length) throw new Error(`Missing preset for ${theme}.`);
    const values = Object.entries(preset).map(([key, value]) => {
      if (options[key] && !options[key].includes(value))
        throw new Error(`Unsupported ${key} choice in ${theme}: ${value}.`);
      return code(`${key}=${value}`);
    });
    return `| ${code(theme)} | ${values.join(", ")} |`;
  });
  return {
    options,
    reference: [
      "| Setting | Attribute | Saved choices |",
      "| --- | --- | --- |",
      ...rows,
      "",
      "#### Interface theme defaults",
      "",
      "These are the settings each preset supplies before local overrides.",
      "",
      "| Theme | Settings |",
      "| --- | --- |",
      ...matrix,
    ].join("\n"),
    summary: `Choose from ${themes.length} interface themes with \`data-theme\`. Resolve system mode to light or dark before setting \`data-mode\`.`,
  };
}
