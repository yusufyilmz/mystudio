// The canvas supplies data only. Imports, prop names and enum values come from the UI build.
type PropKind = string[] | "boolean" | "number" | "node" | "string";
type ComponentSpec = {
  path: string;
  props: Record<string, PropKind>;
  required: string[];
  ids: string[];
};
export type Library = Record<string, ComponentSpec>;
type Value = string | boolean | number;
export type DesignLayer = {
  id: string;
  name: string;
  type: string;
  master?: string;
  masterId?: string;
  props: Record<string, Value>;
  children: DesignLayer[];
  text?: string;
  slot?: string;
  classes?: string[];
  style?: Record<string, string>;
};

export function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}
function propKey(key: string) {
  return normalize(key.replace(/#\d+:\d+$/, ""));
}
function indexed<T>(values: Record<string, T>, key: string) {
  return Object.keys(values).includes(key) ? values[key] : undefined;
}

// Node IDs are file-local. Require matching family information before using one.
export function matchComponent(node: DesignLayer, library: Library) {
  if (!node.master || !["INSTANCE", "COMPONENT", "COMPONENT_SET"].includes(node.type)) return;
  const parts = node.master.split("/").map(normalize);
  const family = parts[parts.length - 1];
  const matches = Object.keys(library).filter((key) => {
    const spec = library[key];
    return (
      !!spec &&
      node.masterId &&
      spec.ids.includes(node.masterId) &&
      (parts.includes(normalize(key)) || (key === "Input" && family === "multilineinput"))
    );
  });
  if (matches.length === 1) return matches[0];
  const candidates = Object.keys(library).filter((key) => normalize(key) === family);
  return candidates.length === 1 ? candidates[0] : undefined;
}

function literal(kind: PropKind, value: Value): Value | undefined {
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

function attribute(name: string, value: Value) {
  if (value === true) return ` ${name}`;
  if (typeof value === "string" && !/["<>&{}\n\r\\]/.test(value))
    return ` ${name}=${JSON.stringify(value)}`;
  return ` ${name}={${JSON.stringify(value)}}`;
}

function layoutAttributes(layer: DesignLayer) {
  const style = Object.entries(layer.style || {}).map(
    ([field, value]) => `${field}: ${JSON.stringify(value)}`,
  );
  return (
    (layer.classes?.length ? attribute("className", layer.classes.join(" ")) : "") +
    (style.length ? ` style={{ ${style.join(", ")} }}` : "")
  );
}

function designProps(node: DesignLayer, tag: string) {
  const result = new Map<string, Value>();
  for (const [key, value] of Object.entries(node.props)) result.set(propKey(key), value);
  if (tag === "Card") {
    for (const field of ["body", "description", "title"]) {
      if (String(result.get(`show${field}`)) === "false") result.delete(field);
      result.delete(`show${field}`);
    }
  }
  if (tag === "Input") {
    const state = result.get("state");
    const text = result.get("text");
    if (node.masterId === "199:2244" || result.get("type") === "textarea") {
      result.set("textarea", true);
      result.delete("type");
    }
    if (result.get("size") === "portfolio") result.set("size", "lg");
    if (typeof text === "string") {
      result.set(
        ["filled", "focused", "invalid"].includes(String(state)) ? "defaultvalue" : "placeholder",
        text,
      );
      if (!result.get("label")) result.set("arialabel", text);
      result.delete("text");
    }
    if (state === "invalid") result.set("ariainvalid", true);
    if (!result.get("showhelpertext")) result.delete("helpertext");
    if (state === "invalid" && result.get("validationmessage"))
      result.set("error", String(result.get("validationmessage")));
    for (const k of [
      "showhelpertext",
      "validationmessage",
      "chatplaceholder",
      "chatdraft",
      "focusvisible",
      "viewport",
    ])
      result.delete(k);
  }
  const loading = result.get("loading");
  if (tag === "Button" && loading !== true && loading !== "true") result.delete("loadinglabel");
  const effects: Record<string, string> = {
    backgroundeffect: "effect",
    borderaccent: "borderaccent",
    bordereffect: "bordereffect",
    effect: "effect",
    gradient: "gradient",
    hoverspotlight: "hovereffect",
    lighting: "lighting",
    pattern: "pattern",
    surface: "surface",
  };
  for (const child of node.children) {
    const property = normalize(child.slot || child.name);
    const target = indexed(effects, property);
    const value = Object.values(child.props)[0];
    if (typeof value !== "string" || normalize(value) === "none") continue;
    if (property === "decoration" && tag === "Button") {
      if (value === "Glass") result.set("variant", "glass");
      if (value === "Luminous") result.set("bordereffect", "luminous");
      if (value === "Aurora") result.set("effect", "aurora");
    } else if (target) result.set(target, value === "Edge glow" ? "edge" : value);
  }
  return result;
}

function propName(key: string, spec: ComponentSpec) {
  const direct = Object.keys(spec.props).find((name) => normalize(name) === key);
  if (direct) return direct;
  if ((key === "type" || key === "style") && spec.props.variant) return "variant";
  if (key === "variant" && Array.isArray(spec.props.type)) return "type";
  if (["label", "text", "body", "content"].includes(key) && spec.props.children) return "children";
  return undefined;
}

function indent(text: string) {
  return `  ${text.split("\n").join("\n  ")}`;
}

export function generate(nodes: DesignLayer[], library: Library, name: string) {
  if (!/^[A-Z][A-Za-z0-9_]{0,79}$/.test(name))
    throw new Error("Use a PascalCase component name up to 80 characters.");
  const warnings: string[] = [];
  const imports = new Map<string, Set<string>>();
  const inputs: string[] = [];
  const components = new Set<string>();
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
    const tag = matchComponent(node, library);
    const spec = tag && library[tag];
    if (tag && spec) {
      components.add(tag);
      addImport(spec.path, tag);
      return control(node, tag, spec);
    }
    if (node.master) warnings.push(`${node.name} · No unique UI match for ${node.master}.`);
    if (node.type === "TEXT")
      return `<span${layoutAttributes(node)}>{${JSON.stringify(node.text ?? "")}}</span>`;
    if (!node.children.length && !["FRAME", "GROUP", "SECTION", "RECTANGLE"].includes(node.type))
      return hole(node);
    const open = `<div${layoutAttributes(node)}`;
    return node.children.length
      ? `${open}>\n${indent(node.children.map(render).join("\n"))}\n</div>`
      : `${open} />`;
  }
  function control(node: DesignLayer, tag: string, spec: ComponentSpec) {
    const values = designProps(node, tag);
    const attrs = new Map<string, string>();
    let content = "";
    const size = values.get("size");
    const iconOnly =
      tag === "Button" &&
      spec.props.size &&
      size &&
      String(literal(spec.props.size, size)).startsWith("icon-");
    const toggle = tag === "Checkbox" || tag === "Switch";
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
    for (const [key, raw] of values) {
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
      const prop = propName(key, spec);
      const kind = prop && spec.props[prop];
      const value = kind ? literal(kind, raw) : undefined;
      if (
        !prop ||
        value === undefined ||
        /^(on[A-Z]|dangerously|href$|src$|as$|className$|style$)/.test(prop)
      ) {
        warnings.push(`${node.name} · Review ${key}=${String(raw).slice(0, 90)} for ${tag}.`);
        continue;
      }
      if (prop === "children") content = `{${JSON.stringify(value)}}`;
      else attrs.set(prop, attribute(prop, value));
    }
    const nested: string[] = [];
    for (const child of node.children) {
      if (toggle) continue;
      const key = propKey(child.slot || child.name);
      if (
        [
          "decoration",
          "effect",
          "surface",
          "backgroundeffect",
          "lighting",
          "bordereffect",
          "pattern",
          "gradient",
          "borderaccent",
          "hoverspotlight",
        ].includes(key)
      )
        continue;
      if (child.type === "TEXT" && (content || values.has(key))) continue;
      const slot =
        tag === "Button" && key === "icon"
          ? "starticon"
          : tag === "Input" && key === "leadingicon"
            ? "icon"
            : key;
      const prop = propName(slot, spec);
      if (iconOnly && slot === "starticon") {
        content = render(child);
        continue;
      }
      if (prop && prop !== "children" && spec.props[prop] === "node") {
        const body = render(child);
        attrs.set(prop, ` ${prop}=${body.startsWith("{") ? body : `{${body}}`}`);
      } else if (spec.props.children === "node" && (!content || prop === "children"))
        nested.push(render(child));
      else warnings.push(`${node.name} · Review slot ${child.name} in ${tag}.`);
    }
    if (nested.length) content = `\n${indent(nested.join("\n"))}\n`;
    if (iconOnly && !content) content = hole(node);
    for (const key of spec.required) {
      if (key === "children") {
        if (!content) content = hole(node, tag, key);
      } else if (!attrs.has(key)) attrs.set(key, ` ${key}=${hole(node, tag, key)}`);
    }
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
  return { code, components: Array.from(components), name, warnings };
}
