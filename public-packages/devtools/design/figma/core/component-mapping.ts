export type DesignValue = string | boolean | number;

export type PropertyKind = string[] | "boolean" | "number" | "node" | "string";
export type EffectSelector = {
  layer: string;
  layerAliases?: string[];
  property: string;
  aliases?: string[];
  values: Record<string, string>;
};
export type ComponentRecipe = {
  effects?: Record<string, EffectSelector>;
  decoration?: EffectSelector & { props: Record<string, Record<string, DesignValue>> };
  surfaceByType?: Record<string, string>;
};
export type ComponentSpec = {
  path: string;
  props: Record<string, PropertyKind>;
  required: string[];
  /** Display-only IDs. Component identity always uses the file-scoped mappings. */
  ids: string[];
  mappings?: Record<string, string[]>;
  defaults?: Record<string, Record<string, Record<string, DesignValue>>>;
  recipe?: ComponentRecipe;
};
export type Library = Record<string, ComponentSpec>;

export type DesignLayer = {
  id: string;
  name: string;
  type: string;
  master?: string;
  masterId?: string;
  masterVariantId?: string;
  masterFileKey?: string;
  props: Record<string, DesignValue>;
  children: DesignLayer[];
  text?: string;
  slot?: string;
  classes?: string[];
  style?: Record<string, string>;
  tokenRoles?: string[];
};

export function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function propertyKey(key: string) {
  return normalize(key.replace(/#\d+:\d+$/, ""));
}

type ComponentIdentity = {
  masterId?: string;
  masterVariantId?: string;
  masterFileKey?: string;
};

export function mappedIds(identity: ComponentIdentity, spec: ComponentSpec) {
  const { masterFileKey, masterId, masterVariantId } = identity;
  if (!masterFileKey || !Object.hasOwn(spec.mappings ?? {}, masterFileKey)) return [];
  const ids = spec.mappings?.[masterFileKey];
  return [...new Set([masterId, masterVariantId])].filter(
    (id): id is string => id !== undefined && ids?.includes(id) === true,
  );
}

// These names describe canvas conventions. Exact identities and the public API are
// supplied by the catalog, and Figma-specific effect selectors come from Code Connect.
type FamilyRules = {
  families?: Record<string, Record<string, DesignValue>>;
  slots?: Record<string, string>;
  transform?: "button" | "card" | "input" | "toggle";
};
const familyRules: Record<string, FamilyRules> = {
  Button: { slots: { icon: "starticon" }, transform: "button" },
  Card: { slots: { content: "children" }, transform: "card" },
  Checkbox: { transform: "toggle" },
  Input: {
    families: {
      labelledinput: {},
      multilineinput: { textarea: true },
      textarea: { textarea: true },
    },
    slots: { leadingicon: "icon", trailingicon: "icon" },
    transform: "input",
  },
  Switch: { transform: "toggle" },
};

export function rulesFor(tag: string) {
  return Object.hasOwn(familyRules, tag) ? familyRules[tag] : undefined;
}

export function familyName(master: string | undefined) {
  return normalize(master?.split("/").at(-1) ?? "");
}

export function publicProp(key: string, spec: ComponentSpec) {
  const direct = Object.keys(spec.props).find((name) => normalize(name) === key);
  if (direct) return direct;
  if ((key === "type" || key === "style") && spec.props.variant) return "variant";
  if (key === "variant" && Array.isArray(spec.props.type)) return "type";
  if (["label", "text", "body", "content"].includes(key) && spec.props.children) return "children";
  return undefined;
}

function layerMatches(selector: EffectSelector, key: string) {
  return (
    propertyKey(selector.layer) === key ||
    selector.layerAliases?.some((label) => propertyKey(label) === key)
  );
}

export function visualProperty(
  spec: ComponentSpec,
  slot: string | undefined,
  name: string,
  common?: ComponentRecipe["effects"],
) {
  const decorations = Object.entries({ ...common, ...spec.recipe?.effects });
  for (const label of slot ? [slot, name] : [name]) {
    const key = propertyKey(label);
    if (spec.recipe?.decoration && layerMatches(spec.recipe.decoration, key)) {
      return { decoration: true as const, selector: spec.recipe.decoration };
    }
    for (const [prop, selector] of decorations) {
      if (layerMatches(selector, key)) return { decoration: false as const, prop, selector };
    }
  }
  return undefined;
}

export function namedEffectValue(selector: EffectSelector, props: Record<string, DesignValue>) {
  const names = [selector.property, ...(selector.aliases ?? [])].map(propertyKey);
  const fields = Object.entries(props);
  for (const name of names) {
    const matches = fields.filter(([key]) => propertyKey(key) === name);
    if (!matches.length) continue;
    const values = [...new Set(matches.map(([, value]) => value))];
    if (values.length > 1) return { reason: `conflicting ${selector.property} values` };
    const [value] = values;
    if (typeof value !== "string") return { reason: `invalid ${selector.property} value` };
    const spelling = normalize(value);
    if (spelling === "none") return {};
    const alias = Object.entries(selector.values).find(([key]) => normalize(key) === spelling);
    return { value: alias?.[1] ?? value };
  }
  return { reason: `missing ${selector.property} property` };
}

function transformInput(result: Map<string, DesignValue>) {
  const state = normalize(String(result.get("state")));
  const text = result.get("text");
  if (normalize(String(result.get("type"))) === "textarea") {
    result.set("textarea", true);
    result.delete("type");
  }
  if (normalize(String(result.get("size"))) === "portfolio") result.set("size", "lg");
  if (typeof text === "string") {
    result.set(
      ["filled", "focused", "invalid"].includes(state) ? "defaultvalue" : "placeholder",
      text,
    );
    if (!result.get("label")) result.set("arialabel", text);
    result.delete("text");
  }
  if (state === "invalid") result.set("ariainvalid", true);
  if (!isEnabled(result.get("showhelpertext"))) result.delete("helpertext");
  if (state === "invalid" && result.get("validationmessage"))
    result.set("error", String(result.get("validationmessage")));
  for (const key of [
    "showhelpertext",
    "validationmessage",
    "chatplaceholder",
    "chatdraft",
    "focusvisible",
    "viewport",
  ]) {
    result.delete(key);
  }
}

function isEnabled(value: DesignValue | undefined) {
  return value === true || (typeof value === "string" && value.toLowerCase() === "true");
}

export function readDesignProps(
  node: DesignLayer,
  spec: ComponentSpec,
  rules: FamilyRules | undefined,
  effects: ComponentRecipe["effects"],
  review: (property: string, reason: string) => void,
) {
  const result = new Map<string, DesignValue>();
  const family = familyName(node.master);
  if (Object.hasOwn(rules?.families ?? {}, family)) {
    for (const [key, value] of Object.entries(rules?.families?.[family] ?? {})) {
      result.set(propertyKey(key), value);
    }
  }
  for (const id of mappedIds(node, spec)) {
    const defaults = spec.defaults?.[node.masterFileKey ?? ""]?.[id];
    for (const [key, value] of Object.entries(defaults ?? {})) result.set(propertyKey(key), value);
  }
  // Prefer an exposed property, whose name carries an ID, over the plain
  // variant property of the same name when a designer overrides it.
  for (const [key, value] of Object.entries(node.props).sort(([a], [b]) => a.localeCompare(b))) {
    const name = propertyKey(key);
    const alias = visualProperty(spec, undefined, name, effects);
    if (alias && !alias.decoration) {
      result.set(propertyKey(alias.prop), value);
    } else {
      result.set(name, value);
    }
  }
  const transform = rules?.transform;
  if (transform === "card") {
    for (const field of ["body", "description", "title"]) {
      const shown = result.get(`show${field}`);
      if (shown !== undefined && !isEnabled(shown)) result.delete(field);
      result.delete(`show${field}`);
    }
  }
  if (transform === "input") transformInput(result);

  const state = normalize(String(result.get("state")));
  const unstyled = transform === "button" && isEnabled(result.get("unstyled"));
  const loading = isEnabled(result.get("loading")) || state === "loading";
  const inactive =
    transform === "button" &&
    (unstyled || loading || state === "disabled" || isEnabled(result.get("disabled")));
  if (transform === "button" && !loading) result.delete("loadinglabel");

  const fallback = new Map<string, DesignValue>();
  for (const child of node.children) {
    const effect = visualProperty(spec, child.slot, child.name, effects);
    if (!effect) continue;
    const property = child.slot || child.name;
    const choice = namedEffectValue(effect.selector, child.props);
    if (choice.reason) review(property, choice.reason);
    if (choice.value === undefined) continue;
    if (effect.decoration) {
      const { selector } = effect;
      const key = normalize(choice.value);
      if (
        !Object.hasOwn(selector.values, choice.value) &&
        !Object.values(selector.values).includes(choice.value)
      ) {
        review(property, `unsupported value ${choice.value.slice(0, 90)}`);
        continue;
      }
      const decoration = Object.hasOwn(selector.props, key) ? selector.props[key] : undefined;
      for (const [prop, value] of Object.entries(decoration ?? {})) {
        if (prop === "variant" ? !unstyled : !inactive) fallback.set(propertyKey(prop), value);
      }
    } else {
      const key = propertyKey(effect.prop);
      if (inactive && ["effect", "bordereffect", "hovereffect"].includes(key)) continue;
      if (!result.has(key)) result.set(key, choice.value);
    }
  }
  for (const [key, value] of fallback) {
    if (key === "variant" || !result.has(key)) result.set(key, value);
  }
  if (unstyled) result.delete("variant");
  const surface = normalize(String(result.get("surface")));
  const type = result.get("type") ?? result.get("variant");
  const defaults = spec.recipe?.surfaceByType;
  const defaultSurface = Object.entries(defaults ?? {}).find(
    ([choice]) => normalize(choice) === normalize(String(type)),
  )?.[1];
  if (defaultSurface && normalize(defaultSurface) === surface) result.delete("surface");
  return result;
}
