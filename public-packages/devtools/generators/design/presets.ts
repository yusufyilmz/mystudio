import type { Root } from "postcss";

import { table as alignedTable, code } from "../catalog/table.ts";

// Match the repository Markdown formatter, which only pads tables that fit on one line.
function markdownTable(columns: string[], rows: string[][]) {
  const aligned = alignedTable(columns, rows);
  if (aligned.indexOf("\n") <= 100) return aligned;
  return [columns, columns.map(() => "---"), ...rows]
    .map((row) => `| ${row.map((cell) => cell.replaceAll("|", "\\|")).join(" | ")} |`)
    .join("\n");
}

type Values = Map<string, string>;

const controls = [
  "allow-motion",
  "allow-parallax",
  "allow-pointer-effects",
  "allow-continuous",
  "duration-multiplier",
  "distance-multiplier",
];
const groups = [
  ["Glow", /^glow-/],
  ["Ambient shadow", /^ambient-shadow-/],
  ["Materials", /^(glass|frosted|translucent)-/],
  ["Gradient, border and pattern", /^(gradient|border|beam|shine|pattern|mask)-/],
  ["Motion settings", /^(motion|parallax|reveal|spring)-/],
] as const;

function required(values: Values, name: string, context: string) {
  const value = values.get(name);
  if (!value) throw new Error(`Missing --effect-${name} for ${context}.`);
  return value;
}

function addPresetValues(
  presets: Map<string, Values>,
  selectors: string[],
  name: string,
  value: string,
) {
  for (const selector of selectors) {
    const preset = /^\[data-effect-intensity=["']?([\w-]+)["']?\]$/.exec(selector)?.[1];
    if (!preset) continue;
    if (!presets.has(preset)) presets.set(preset, new Map());
    presets.get(preset)?.set(name, value.replace(/\s+/g, " "));
  }
}

function collect(css: Root) {
  const presets = new Map<string, Values>();
  for (const name of ["none", "subtle", "balanced", "expressive"]) presets.set(name, new Map());
  const shared: Values = new Map();
  const attributes = new Set<string>();
  const full: Values = new Map();
  const reduced: Values = new Map();
  const touch: Values = new Map();

  css.walkDecls(/^--effect-/, ({ parent, prop, value }) => {
    if (parent?.type !== "rule") return;
    const name = prop.slice("--effect-".length);
    if (/attr\(\s*data-effect-([\w-]+)\s/.exec(value)?.[1] === name) attributes.add(name);
    const root = parent.selectors.includes(":root");
    const scope = parent.parent;
    if (scope?.type === "atrule" && scope.name === "media" && root) {
      if (/prefers-reduced-motion:\s*reduce\b/.test(scope.params)) reduced.set(name, value);
      if (/hover:\s*none|pointer:\s*coarse/.test(scope.params)) touch.set(name, value);
      return;
    }
    if (scope?.type !== "root") return;
    if (root && controls.includes(name)) full.set(name, value);
    // Palette aliases are rebound on theme boundaries and inherited by each intensity.
    if (root && parent.selectors.includes("[data-brand]")) shared.set(name, value);
    addPresetValues(presets, parent.selectors, name, value);
  });
  return { attributes, full, presets, reduced, shared, touch };
}

/** Read the authored intensity scale independently of the current browser's media settings. */
export function renderPresets(css: Root) {
  const { presets, shared, attributes, full, reduced, touch } = collect(css);
  const names = [...presets.keys()];
  const fields = new Set([...presets.values()].flatMap((values) => [...values.keys()]));
  const balanced = presets.get("balanced") ?? new Map<string, string>();
  for (const field of [
    "glow-blur",
    "ambient-shadow-opacity",
    "glass-blur",
    "gradient-opacity",
    "border-width",
    "pattern-size",
    "motion-duration",
    "motion-easing",
    "motion-delay",
    "motion-stagger",
  ]) {
    required(balanced, field, "balanced");
    if (!attributes.has(field)) throw new Error(`Missing data-effect-${field} override.`);
  }

  const headings = names.map((name) => name.charAt(0).toUpperCase() + name.slice(1));
  const table = (title: string, column: string, keys: string[]) => {
    const rows = keys.map((key) => {
      const values = [...presets].map(
        ([name, preset]) => preset.get(key) || required(shared, key, name),
      );
      const label = attributes.has(key) ? `data-effect-${key}` : `--effect-${key}`;
      return [label, ...values].map(code);
    });
    return `#### ${title}\n\n${markdownTable([column, ...headings], rows)}`;
  };

  const sections = groups.map(([title, pattern]) => {
    const keys = [...fields].filter((key) => attributes.has(key) && pattern.test(key));
    for (const key of keys) fields.delete(key);
    const body = table(title, "Attribute", keys);
    return title === "Ambient shadow"
      ? `${body}\n\nThe color is \`--foreground\` mixed with transparent at the shadow opacity.`
      : body;
  });

  required(touch, "allow-pointer-effects", "touch");
  sections.push(
    [
      "#### Motion accessibility\n",
      markdownTable(
        ["Attribute", "Full motion", "Reduced motion", "Touch"],
        controls.map((name) => {
          const normal = required(full, name, "full motion");
          return [
            `data-effect-${name}`,
            normal,
            required(reduced, name, "reduced motion"),
            touch.get(name) ?? normal,
          ].map(code);
        }),
      ),
      "",
      'Reduced motion, `data-transition="none"` or `data-animation="none"` stops motion, including nested opt-ins. Continuous effects need `data-effect-allow-continuous="1"` and a pause control.',
    ].join("\n"),
  );
  sections.push(table("Shared recipe values", "CSS variable or attribute", [...fields]));
  return {
    reference: sections.join("\n\n"),
    summary: `\`data-effect-intensity\` supports ${names.join(", ")}. Balanced uses \`${balanced.get("glow-blur")}\` glow blur, \`${balanced.get("glass-blur")}\` glass blur and \`${balanced.get("motion-duration")}\` motion duration.`,
  };
}
