import {
  type ComponentSpec,
  type DesignLayer,
  type DesignValue,
  familyName,
  type Library,
  mappedIds,
  normalize,
  type PropertyKind,
  propertyKey,
  publicProp,
  readDesignProps,
  rulesFor,
  visualProperty,
} from "./component-mapping.ts";

type MatchReason = "code-connect" | "icon-allowlist" | "unique-family-name";

function componentMatch(node: DesignLayer, library: Library) {
  if (!node.master || !["INSTANCE", "COMPONENT", "COMPONENT_SET"].includes(node.type)) return;
  const parts = node.master.split("/").map(normalize);
  const family = familyName(node.master);
  const exact = Object.entries(library).filter(([, spec]) => mappedIds(node, spec).length);
  const result = (tag: string | undefined, reason: MatchReason) =>
    tag ? { reason, tag } : undefined;
  if (exact.length) return exact.length === 1 ? result(exact[0]?.[0], "code-connect") : undefined;
  if (parts.includes("icon") || parts.includes("icons")) {
    const icons = Object.keys(library).filter(
      (key) =>
        library[key]?.path === "@mystudio/ui/icons" &&
        (normalize(key) === family || normalize(key) === `${family}icon`),
    );
    return icons.length === 1 ? result(icons[0], "icon-allowlist") : undefined;
  }
  const candidates = Object.keys(library).filter(
    (key) =>
      library[key]?.path !== "@mystudio/ui/icons" &&
      (normalize(key) === family || Object.hasOwn(rulesFor(key)?.families ?? {}, family)),
  );
  return candidates.length === 1 ? result(candidates[0], "unique-family-name") : undefined;
}

export function matchComponent(node: DesignLayer, library: Library) {
  return componentMatch(node, library)?.tag;
}

function literal(kind: PropertyKind, value: DesignValue): DesignValue | undefined {
  if (Array.isArray(kind)) {
    if (typeof value === "string" && kind.includes(value)) return value;
    const matches = kind.filter((v) => normalize(v) === normalize(String(value)));
    return matches.length === 1 ? matches[0] : undefined;
  }
  if (kind === "boolean") {
    if (typeof value === "boolean") return value;
    if (/^(true|false)$/i.test(String(value))) return String(value).toLowerCase() === "true";
    return;
  }
  if (kind === "number") {
    return /^-?\d+(?:\.\d+)?$/.test(String(value)) && Number.isFinite(Number(value))
      ? Number(value)
      : undefined;
  }
  return typeof value === "string" ? value : undefined;
}

function attribute(name: string, value: DesignValue) {
  if (value === true) return ` ${name}`;
  if (typeof value === "string" && !/["<>&{}\n\r\\]/.test(value))
    return ` ${name}=${JSON.stringify(value)}`;
  return ` ${name}={${JSON.stringify(value)}}`;
}

function layoutAttributes(layer: DesignLayer) {
  const style = Object.entries(layer.style || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([field, value]) => `${field}: ${JSON.stringify(value)}`);
  return (
    (layer.classes?.length ? attribute("className", layer.classes.join(" ")) : "") +
    (style.length ? ` style={{ ${style.join(", ")} }}` : "")
  );
}

function indent(text: string) {
  return `  ${text.split("\n").join("\n  ")}`;
}

export type TsxDecision = {
  id: string;
  sourceComponent?: string;
  masterId?: string;
  component?: string;
  importPath?: string;
  reason: MatchReason | "review-component" | "generic-layer";
  acceptedProps: string[];
  variants: Record<string, DesignValue>;
  slots: { id: string; prop: string }[];
  requiredInputs: { slot: string; prop?: string }[];
  tokenRoles: string[];
  review: string[];
};

export function generate(
  nodes: DesignLayer[],
  library: Library,
  requestedName: string,
  reportDecision?: (decision: TsxDecision) => void,
) {
  let name = requestedName;
  if (!/^[A-Z][A-Za-z0-9_]{0,79}$/.test(name))
    throw new Error("Use a PascalCase component name up to 80 characters.");
  const warnings: string[] = [];
  const imports = new Map<string, Set<string>>();
  const inputs: string[] = [];
  const components = new Set<string>();
  const decisions = new Map<string, TsxDecision>();
  function addImport(path: string, tag: string) {
    const names = imports.get(path) || new Set<string>();
    names.add(tag);
    imports.set(path, names);
  }
  function hole(node: DesignLayer, tag?: string, prop?: string) {
    const key = `slot${inputs.length + 1}`;
    const typed = tag && prop;
    addImport("react", typed ? "ComponentProps" : "ReactNode");
    const type = typed ? `ComponentProps<typeof ${tag}>[${JSON.stringify(prop)}]` : "ReactNode";
    inputs.push(`  ${key}: ${prop === "aria-label" ? `NonNullable<${type}>` : type};`);
    decisions.get(node.id)?.requiredInputs.push({ prop, slot: key });
    warnings.push(
      node.name +
        " · Supply " +
        (typed ? `${tag}.${prop}` : node.master || node.type) +
        " as " +
        key +
        ".",
    );
    return `{props.${key}}`;
  }
  function render(node: DesignLayer): string {
    const match = componentMatch(node, library);
    const tag = match?.tag;
    const spec = tag ? library[tag] : undefined;
    if (reportDecision) {
      decisions.set(node.id, {
        acceptedProps: [],
        component: tag,
        id: node.id,
        importPath: spec?.path,
        masterId: node.masterId,
        reason: match?.reason ?? (node.master ? "review-component" : "generic-layer"),
        requiredInputs: [],
        review: [],
        slots: [],
        sourceComponent: node.master,
        tokenRoles: node.tokenRoles ?? Object.values(node.style ?? {}),
        variants: {},
      });
    }
    if (tag && spec) {
      components.add(tag);
      addImport(spec.path, tag);
      if (spec.path === "@mystudio/ui/icons" && tag.endsWith("Icon") && !spec.required.length)
        return node.slot ? `<${tag} aria-hidden="true" />` : `<${tag} />`;
      return control(node, tag, spec);
    }
    if (node.master) warnings.push(`${node.name} · No unique UI match for ${node.master}.`);
    if (node.slot && /icon/i.test(node.slot)) return hole(node);
    if (node.type === "TEXT") {
      const content = node.text === undefined ? hole(node) : `{${JSON.stringify(node.text)}}`;
      return `<span${layoutAttributes(node)}>${content}</span>`;
    }
    if (!node.children.length && !["FRAME", "GROUP", "SECTION", "RECTANGLE"].includes(node.type))
      return hole(node);
    const open = `<div${layoutAttributes(node)}`;
    return node.children.length
      ? `${open}>\n${indent(node.children.map(render).join("\n"))}\n</div>`
      : `${open} />`;
  }
  function control(node: DesignLayer, tag: string, spec: ComponentSpec) {
    const decision = decisions.get(node.id);
    const rules = rulesFor(tag);
    const effects = library.Card?.recipe?.effects;
    const values = readDesignProps(node, spec, rules, effects, (property, reason) => {
      warnings.push(`${node.name} · Review ${property} for ${tag}: ${reason}.`);
      decision?.review.push(property);
    });
    const attrs = new Map<string, string>();
    let content = "";
    const size = values.get("size");
    const iconOnly =
      rules?.transform === "button" &&
      spec.props.size &&
      size &&
      String(literal(spec.props.size, size)).startsWith("icon-");
    const toggle = rules?.transform === "toggle";
    if (toggle) {
      const state = normalize(String(values.get("state")));
      if (["checked", "unchecked", "on", "off"].includes(state)) {
        values.set("defaultchecked", state === "checked" || state === "on");
        values.delete("state");
      } else if (tag === "Checkbox" && state === "indeterminate") {
        attrs.set("checked", attribute("checked", "indeterminate"));
        values.delete("state");
      }
    }
    if (iconOnly || toggle) {
      const label = values.get("arialabel") || values.get("label") || values.get("tooltip");
      attrs.set(
        "aria-label",
        label ? attribute("aria-label", label) : ` aria-label=${hole(node, tag, "aria-label")}`,
      );
      values.delete("label");
      values.delete("arialabel");
    }
    for (const [key, raw] of [...values].sort(([a], [b]) => a.localeCompare(b))) {
      if (key === "example" || /^show(start|end|leading|trailing)?icon$/.test(key)) continue;
      if (key === "state" && !spec.props.state) {
        const state = normalize(String(raw));
        if (
          ["default", "normal", "enabled", "filled", "rest"].includes(state) ||
          (tag === "Input" && state === "invalid")
        )
          continue;
        if (
          ["disabled", "loading", "checked", "selected"].includes(state) &&
          spec.props[state] === "boolean"
        ) {
          attrs.set(state, attribute(state, true));
          continue;
        }
      }
      const prop = publicProp(key, spec);
      const kind = prop && spec.props[prop];
      const value = kind ? literal(kind, raw) : undefined;
      if (
        !prop ||
        value === undefined ||
        /^(on[A-Z]|dangerously|href$|src$|as$|className$|style$)/.test(prop)
      ) {
        const choice = Array.isArray(kind) ? `=${String(raw).slice(0, 90)}` : "";
        warnings.push(`${node.name} · Review ${key}${choice} for ${tag}.`);
        decision?.review.push(key);
        continue;
      }
      if (prop === "children") content = `{${JSON.stringify(value)}}`;
      else attrs.set(prop, attribute(prop, value));
      if (decision && Array.isArray(kind)) decision.variants[prop] = value;
    }
    const nested: string[] = [];
    for (const child of node.children) {
      if (toggle) continue;
      const key = propertyKey(child.slot || child.name);
      if (visualProperty(spec, child.slot, child.name, effects)) continue;
      if (child.type === "TEXT" && (content || values.has(key))) continue;
      const slot = rules?.slots?.[key] ?? key;
      const prop = publicProp(slot, spec);
      if (iconOnly && slot === "starticon") {
        content = render(child);
        decision?.slots.push({ id: child.id, prop: "children" });
        continue;
      }
      if (prop && prop !== "children" && spec.props[prop] === "node") {
        if (attrs.has(prop)) {
          warnings.push(`${node.name} · Review the extra ${prop} in ${tag}.`);
          continue;
        }
        if (tag === "Input" && key === "trailingicon" && spec.props.iconPosition)
          attrs.set("iconPosition", attribute("iconPosition", "end"));
        const body = render(child);
        attrs.set(prop, ` ${prop}=${body.startsWith("{") ? body : `{${body}}`}`);
        decision?.slots.push({ id: child.id, prop });
      } else if (
        spec.props.children === "node" &&
        (!content || prop === "children" || tag === "Card")
      ) {
        nested.push(render(child));
        decision?.slots.push({ id: child.id, prop: "children" });
      } else {
        warnings.push(`${node.name} · Review slot ${child.name} in ${tag}.`);
        decision?.review.push(child.slot || child.name);
      }
    }
    if (nested.length) content = `\n${indent([content, ...nested].filter(Boolean).join("\n"))}\n`;
    if (iconOnly && !content) content = hole(node);
    for (const key of spec.required) {
      if (key === "children") {
        if (!content) content = hole(node, tag, key);
      } else if (!attrs.has(key)) attrs.set(key, ` ${key}=${hole(node, tag, key)}`);
    }
    if (decision)
      decision.acceptedProps = [...attrs.keys(), ...(content ? ["children"] : [])].sort();
    const open = `<${tag}${[...attrs.values()].join("")}`;
    return content ? `${open}>${content}</${tag}>` : `${open} />`;
  }
  const lines = nodes.map(render);
  const body =
    lines.length === 1 && lines[0]?.startsWith("<")
      ? lines[0]
      : `<>\n${indent(lines.join("\n"))}\n</>`;
  while (components.has(name) || ["ReactNode", "ComponentProps", "NonNullable"].includes(name))
    name += "View";
  const header = Array.from(imports)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([path, names]) =>
        "import " +
        (path === "react" ? "type " : "") +
        "{ " +
        Array.from(names).sort().join(", ") +
        " } from " +
        JSON.stringify(path) +
        ";\n",
    )
    .join("");
  const signature = inputs.length ? `props: {\n${inputs.join("\n")}\n}` : "";
  const code =
    (header ? `${header}\n` : "") +
    "export function " +
    name +
    "(" +
    signature +
    ") {\n  return (\n" +
    indent(indent(body)) +
    "\n  );\n}\n";
  if (reportDecision) for (const decision of decisions.values()) reportDecision(decision);
  return {
    code,
    components: Array.from(components),
    imports: Array.from(imports, ([path, names]) => ({ names: [...names].sort(), path })),
    name,
    warnings,
  };
}
