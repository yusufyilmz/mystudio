import type { Root } from "postcss";

import { code, table } from "../catalog/table.ts";

type Values = Map<string, string>;
type Choices = Map<string, Values>;

const settings = {
  animation: ["--anim-speed", "--anim-ease"],
  blur: ["--blur-level"],
  border: ["--border-width"],
  ease: ["--ease-in-out"],
  gradient: ["--gradient"],
  opacity: ["--opacity-level"],
  perspective: ["--perspective"],
  shadow: ["--shadow-level"],
  surface: ["--card", "--card-foreground"],
  transition: ["--transition-duration", "--transition-ease"],
};

function required(values: Values | undefined, name: string, scope: string) {
  const value = values?.get(name);
  if (!value) throw new Error(`Missing ${name} for ${scope} in appearance CSS.`);
  return value;
}

/** Match the authored scope, never a conditional selector such as :not([data-animation="none"]). */
function collect(css: Root) {
  const defaults: Values = new Map();
  const shadows: Values = new Map();
  const attributes = new Map<string, Choices>();
  css.walkDecls(/^--/, ({ parent, prop, value }) => {
    const text = value.trim().replace(/\s+/g, " ").replaceAll("|", "\\|");
    if (parent?.type === "atrule" && parent.name === "theme" && prop.startsWith("--shadow-")) {
      shadows.set(prop, text);
    }
    if (parent?.type !== "rule") return;
    for (const selector of parent.selectors) {
      if (selector === ":root") defaults.set(prop, text);
      const match = /^\[data-([\w-]+)=(["']?)([\w-]+)\2\]$/.exec(selector);
      if (!match?.[1] || !match[3]) continue;
      const name = match[1];
      const choice = match[3];
      const choices = attributes.get(name) ?? new Map<string, Values>();
      const values = choices.get(choice) ?? new Map<string, string>();
      values.set(prop, text);
      choices.set(choice, values);
      attributes.set(name, choices);
    }
  });
  return { attributes, defaults, shadows };
}

function valueRows(values: Values, scope: string) {
  return Array.from(values.keys(), (key) => `| \`${key}\` | \`${required(values, key, scope)}\` |`);
}

export function renderAppearance(css: Root, options: Record<string, string[]> = {}) {
  const { attributes, defaults, shadows } = collect(css);
  if (!shadows.size) throw new Error("Missing @theme shadow recipes in appearance CSS.");
  const timing = new Map(
    [...defaults].filter(([key]) => /^--(?:ease|easing|transition)-/.test(key)),
  );
  const fixed = new Map([...defaults].filter(([key]) => key.startsWith("--drop-shadow-")));
  const fast = required(timing, "--transition-fast", ":root");
  const base = required(timing, "--transition-base", ":root");
  required(timing, "--easing-standard", ":root");

  const rows: string[] = [];
  const widths: string[] = [];
  for (const [name, properties] of Object.entries(settings)) {
    const choices = attributes.get(name);
    if (!choices?.size) throw new Error(`Missing data-${name} presets in appearance CSS.`);
    for (const choice of options[name] ?? []) {
      if (!choices.has(choice)) throw new Error(`Missing CSS for data-${name}="${choice}".`);
    }
    for (const [choice, values] of choices) {
      // Older border selectors only change corner radii.
      if (name === "border" && values.has("--radius-s") && !values.has("--border-width")) continue;
      const assignments = properties.map((key) => {
        const value = required(values, key, `data-${name}="${choice}"`);
        const alias = /^var\((--(?:ease|easing|transition)-[\w-]+)\)$/.exec(value)?.[1];
        if (alias) required(timing, alias, key);
        if (key === "--border-width") widths.push(`${choice} ${value}`);
        return `\`${key}: ${value}\``;
      });
      rows.push(`| \`data-${name}\` | \`${choice}\` | ${assignments.join(", ")} |`);
    }
  }
  if (!widths.length) throw new Error("Missing border widths in appearance CSS.");

  const modes = ["light", "dark"].map((mode) => {
    const values = attributes.get("mode")?.get(mode);
    const tint = required(values, "--elevation-color", mode);
    const contrast = required(values, "--elevation-contrast", mode);
    return [mode, tint, contrast].map(code);
  });
  const level = required(defaults, "--shadow-level", ":root");
  const strengths = Array.from(attributes.get("shadow")?.keys() ?? []);
  return {
    reference: [
      "#### Shadow recipes",
      "",
      `The default \`--shadow-level\` is ${level}. It scales the opacity of theme shadows. Fixed drop shadows keep their own opacity.`,
      "",
      "| Token | CSS recipe |",
      "| --- | --- |",
      ...valueRows(shadows, "@theme"),
      ...valueRows(fixed, ":root"),
      "",
      table(["Mode", "`--elevation-color`", "`--elevation-contrast`"], modes),
      "",
      "#### Appearance settings",
      "",
      "| Attribute | CSS choice | Declarations |",
      "| --- | --- | --- |",
      ...rows,
      "",
      "#### Timing scale",
      "",
      table(
        ["Token", "Default"],
        [...timing].map(([key, value]) => [code(key), code(value)]),
      ),
    ].join("\n"),
    summary: `\`data-shadow\` controls elevation (${strengths.join(", ")}). \`data-border\` sets \`--border-width\` (${widths.join(", ")}). Use \`--transition-fast\` (${fast}) or \`--transition-base\` (${base}).`,
  };
}
