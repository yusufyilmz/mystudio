import type { Declaration, Root } from "postcss";

const attributes = [
  "material",
  "border-effect",
  "effect-border",
  "elevation",
  "lighting",
  "fill",
  "mask",
  "background-effect",
  "background-image",
  "background-animation",
  "text-effect",
  "hover",
  "hover-effect",
  "interaction",
  "pointer",
  "reveal",
  "transition-effect",
  "sheen",
];

function code(text: string) {
  return `\`${text.replace(/\s+/g, " ").replaceAll("|", "\\|")}\``;
}

function choices(values: Set<string>) {
  return [...values].sort().map(code).join(", ");
}

function recipes(css: Root) {
  const values = new Map<string, Set<string>>();
  css.walkRules((rule) => {
    for (const [, attribute, option] of rule.selector.matchAll(
      /\[data-([\w-]+)\s*=\s*["']?([\w-]+)["']?\]/g,
    )) {
      if (!attribute || !option || !attributes.includes(attribute)) continue;
      const options = values.get(attribute) ?? new Set<string>();
      options.add(option);
      values.set(attribute, options);
    }
  });
  const hover = values.get("hover");
  if (!hover?.size) throw new Error("Missing CSS interaction recipes for data-hover.");
  return {
    hover: choices(hover),
    rows: attributes.flatMap((attribute) => {
      const options = values.get(attribute);
      return options ? [`| ${code(`data-${attribute}`)} | ${choices(options)} |`] : [];
    }),
  };
}

/** Retain nesting and media conditions, so a pause or exit override keeps its trigger. */
function context(declaration: Declaration) {
  const parts: string[] = [];
  let node = declaration.parent;
  while (node && node.type !== "root") {
    if (node.type === "rule") parts.unshift(node.selector);
    if (node.type === "atrule") parts.unshift(`@${node.name} ${node.params}`);
    node = node.parent;
  }
  return parts.join(" ");
}

function playback(css: Root) {
  const rules = new Map<string, string[]>();
  let reduced = false;
  let animated = false;
  css.walkDecls(
    /^(?:animation(?:-[\w-]+)?|--motion-(?:scale|decor|loading|loop)|scale|translate|rotate)$/,
    (decl) => {
      const scope = context(decl);
      if (scope.includes("@keyframes ")) return;
      if (
        ["scale", "translate", "rotate"].includes(decl.prop) &&
        !/data-(?:hover|pointer|interaction)=|@utility motion-(?:press|lift)/.test(scope)
      )
        return;
      if (/prefers-reduced-motion:\s*reduce/.test(scope)) reduced = true;
      if (["animation", "animation-name"].includes(decl.prop) && decl.value !== "none")
        animated = true;
      const values = rules.get(scope) ?? [];
      values.push(`${decl.prop}: ${decl.value}${decl.important ? " !important" : ""}`);
      rules.set(scope, values);
    },
  );
  if (!animated) throw new Error("Missing CSS animation playback rules.");
  if (!reduced) throw new Error("Missing CSS reduced motion overrides.");
  return [...rules].map(
    ([scope, declarations]) => `| ${code(scope)} | ${code(declarations.join("; "))} |`,
  );
}

export function renderAnimations(css: Root) {
  const { hover, rows } = recipes(css);
  const frames: string[] = [];
  css.walkAtRules("keyframes", (rule) => {
    const steps: string[] = [];
    rule.walkRules((step) => {
      const values: string[] = [];
      step.walkDecls(({ prop, value }) => {
        values.push(`${prop}: ${value}`);
      });
      if (values.length) steps.push(code(`${step.selector} { ${values.join("; ")} }`));
    });
    if (!steps.length) throw new Error(`Empty @keyframes ${rule.params}.`);
    frames.push(`| ${code(rule.params)} | ${steps.join(" ")} |`);
  });
  if (!frames.length) throw new Error("Missing CSS @keyframes.");
  return {
    reference: [
      "These values appear in CSS selectors. Check the component API before passing a value as a prop.",
      "",
      "| Recipe attribute | Values |",
      "| --- | --- |",
      ...rows,
      "",
      "#### Shared animations",
      "",
      "| Keyframes | Animation steps |",
      "| --- | --- |",
      ...frames.sort(),
      "",
      "#### Playback and interaction states",
      "",
      "Read nested selectors from left to right. Each `&` refers to its parent selector or utility.",
      "",
      "| Scope and trigger | CSS declarations |",
      "| --- | --- |",
      ...playback(css),
    ].join("\n"),
    summary: `Reserve \`data-hover\` (${hover}) for actionable surfaces. The reference lists ${frames.length} shared keyframe definitions. Respect reduced motion and provide a pause control for loops.`,
  };
}
