import { type DesignLayer, type Library, normalize, visualProperty } from "./component-mapping.ts";
import { generate, matchComponent, type TsxDecision } from "./tsx-generate.ts";

export type CatalogData = { version: string; library: Library; tokens: Record<string, string> };
type Alias = { id: string };
type PaintInfo = {
  visible?: boolean;
  type: string;
  opacity?: number;
  boundVariables?: { color?: Alias };
};
type ComponentValue = { type: string; value: string | boolean; boundVariables?: { value?: Alias } };
export type CanvasLayer = {
  type: string;
  id: string;
  name: string;
  visible: boolean;
  remote?: boolean;
  fileKey?: string;
  textExcluded?: boolean;
  parent?: { type: string; id: string; name: string; fileKey?: string; remote?: boolean } | null;
  children?: readonly CanvasLayer[];
  characters?: string;
  defaultVariant?: CanvasLayer;
  getMainComponentAsync?(): Promise<CanvasLayer | null>;
  componentProperties?: Record<string, ComponentValue>;
  componentPropertyReferences?: { characters?: string; mainComponent?: string } | null;
  variantProperties?: Record<string, string> | null;
  boundVariables?: Record<string, Alias | readonly Alias[] | Record<string, Alias> | undefined>;
  resolvedVariableModes?: Record<string, string>;
  layoutMode?: string;
  primaryAxisAlignItems?: string;
  counterAxisAlignItems?: string;
  layoutWrap?: string;
  layoutSizingHorizontal?: string;
  fills?: readonly PaintInfo[] | symbol;
  strokes?: readonly PaintInfo[];
  effects?: readonly { visible?: boolean }[];
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  itemSpacing?: number;
};
export type VariableReader = {
  getVariableByIdAsync(id: string): Promise<{
    name: string;
    variableCollectionId: string;
    codeSyntax?: { WEB?: string };
    resolveForConsumer(layer: CanvasLayer): { value: unknown };
  } | null>;
  getVariableCollectionByIdAsync(id: string): Promise<{
    name: string;
    defaultModeId: string;
    modes: readonly { name: string; modeId: string }[];
  } | null>;
};
type TokenRow = { name: string; mode: string; value: string; css: string };
function displayValue(value: unknown) {
  if (typeof value === "object" && value && "r" in value && "g" in value && "b" in value) {
    const channels = [value.r, value.g, value.b];
    if ("a" in value && value.a !== 1) channels.push(value.a);
    return (
      "#" +
      channels
        .map((c) =>
          Math.round(Number(c) * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  return String(value);
}

function cssRole(tokens: CatalogData["tokens"], name: string, collection: string, web?: string) {
  if (web) {
    const role = /^(?:var\((--[a-zA-Z0-9_-]+)\)|(--[a-zA-Z0-9_-]+))$/.exec(web.trim());
    const property = role?.[1] || role?.[2];
    return property && tokens[normalize(property)] === property ? property : undefined;
  }
  const key = normalize(name);
  if (!key) return;
  return tokens[normalize(collection) + key] || tokens[key];
}
function layout(node: CanvasLayer) {
  const classes: string[] = [];
  if (node.layoutMode === "VERTICAL" || node.layoutMode === "HORIZONTAL") {
    classes.push("flex");
    if (node.layoutMode === "VERTICAL") classes.push("flex-col");
    if (node.layoutWrap === "WRAP") classes.push("flex-wrap");
    const main = new Map([
      ["CENTER", "justify-center"],
      ["SPACE_BETWEEN", "justify-between"],
      ["MAX", "justify-end"],
    ]);
    const cross = new Map([
      ["CENTER", "items-center"],
      ["MIN", "items-start"],
      ["BASELINE", "items-baseline"],
      ["MAX", "items-end"],
    ]);
    const a = main.get(node.primaryAxisAlignItems || "");
    const b = cross.get(node.counterAxisAlignItems || "");
    if (a) classes.push(a);
    if (b) classes.push(b);
  }
  if (node.layoutSizingHorizontal === "FILL") classes.push("w-full");
  return classes;
}

const dimensions = [
  "paddingLeft",
  "paddingRight",
  "paddingTop",
  "paddingBottom",
  "itemSpacing",
] as const;
const fieldStyles: Record<string, string> = {
  bottomLeftRadius: "borderBottomLeftRadius",
  bottomRightRadius: "borderBottomRightRadius",
  counterAxisSpacing: "rowGap",
  fontFamily: "fontFamily",
  fontSize: "fontSize",
  fontWeight: "fontWeight",
  height: "height",
  itemSpacing: "gap",
  letterSpacing: "letterSpacing",
  lineHeight: "lineHeight",
  maxHeight: "maxHeight",
  maxWidth: "maxWidth",
  minHeight: "minHeight",
  minWidth: "minWidth",
  opacity: "opacity",
  paddingBottom: "paddingBottom",
  paddingLeft: "paddingLeft",
  paddingRight: "paddingRight",
  paddingTop: "paddingTop",
  strokes: "borderColor",
  strokeWeight: "borderWidth",
  topLeftRadius: "borderTopLeftRadius",
  topRightRadius: "borderTopRightRadius",
  width: "width",
};
function presentAliases(input: unknown): Alias[] {
  if (Array.isArray(input)) return input.filter((a) => typeof a?.id === "string");
  return input && typeof input === "object" && "id" in input && typeof input.id === "string"
    ? [{ id: input.id }]
    : [];
}

// Resolve a variable once per consumer. A nested density, palette or text mode may differ.
export async function collect(
  selection: readonly CanvasLayer[],
  catalog: CatalogData,
  reader: VariableReader,
  progress: (count: number) => void,
  fileKey?: string,
) {
  const warnings = new Set<string>();
  const tokens = new Map<string, TokenRow>();
  const vars = new Map<string, ReturnType<VariableReader["getVariableByIdAsync"]>>();
  const groups = new Map<string, ReturnType<VariableReader["getVariableCollectionByIdAsync"]>>();
  let count = 0;
  let length = 0;
  if (!selection.length || selection.length > 50)
    throw new Error("Select between 1 and 50 visible layers.");
  async function resolve(node: CanvasLayer, id: string) {
    try {
      if (!vars.has(id)) vars.set(id, reader.getVariableByIdAsync(id));
      const variable = await vars.get(id);
      if (!variable) throw new Error();
      const cid = variable.variableCollectionId;
      if (!groups.has(cid)) groups.set(cid, reader.getVariableCollectionByIdAsync(cid));
      const group = await groups.get(cid);
      const modeId = node.resolvedVariableModes?.[cid] || group?.defaultModeId;
      const mode = group?.modes.find((item) => item.modeId === modeId)?.name || modeId || "Unknown";
      const { value } = variable.resolveForConsumer(node);
      const property = cssRole(
        catalog.tokens,
        variable.name,
        group?.name || "",
        variable.codeSyntax?.WEB,
      );
      const css = property ? `var(${property})` : "";
      const name = (group ? `${group.name} / ` : "") + variable.name;
      const display = displayValue(value);
      tokens.set(JSON.stringify([id, mode, display]), { css, mode, name, value: display });
      return { css, name, value };
    } catch {
      warnings.add(`${node.name} · Could not read binding ${id}.`);
      return;
    }
  }

  async function textFor(node: CanvasLayer): Promise<string | undefined> {
    if (!node.textExcluded) {
      const binding = presentAliases(node.boundVariables?.characters)[0];
      if (binding) {
        const token = await resolve(node, binding.id);
        if (typeof token?.value === "string") return token.value;
        warnings.add(`${node.name} · Review the bound text value.`);
      }
      if (typeof node.characters === "string") return node.characters;
    }
    warnings.add(`${node.name} · Text was unavailable. Supply the layer content.`);
    return undefined;
  }

  async function appearance(node: CanvasLayer, shared: boolean, roles: Set<string>) {
    const style: Record<string, string> = {};
    const bindings = { ...node.boundVariables };
    const skip = new Set<string>();
    for (const key of ["fills", "strokes"] as const) {
      const paints = node[key];
      if (!Array.isArray(paints)) continue;
      const layers = paints.filter((p) => p.visible !== false);
      const paint = layers[0];
      if (!paint) {
        delete bindings[key];
        continue;
      }
      const visibleAliases = layers.flatMap((layer) => presentAliases(layer.boundVariables?.color));
      // Aggregate bindings do not identify their paint when some paints are hidden.
      if (visibleAliases.length) bindings[key] = visibleAliases;
      else if (layers.length !== paints.length) delete bindings[key];
      if (layers.length > 1 || paint.type !== "SOLID" || (paint.opacity ?? 1) !== 1) {
        skip.add(key);
        if (!shared)
          warnings.add(`${node.name} · Review layered, translucent or non-solid ${key}.`);
      } else if (!shared && !bindings[key])
        warnings.add(`${node.name} · Unbound ${key} need a semantic token.`);
    }
    for (const [field, input] of Object.entries(bindings).sort(([a], [b]) => a.localeCompare(b))) {
      if (field === "characters" || field === "componentProperties") continue;
      const refs = presentAliases(input);
      for (const binding of refs) {
        const token = await resolve(node, binding.id);
        if (token?.css) roles.add(token.css);
        if (!token || shared || skip.has(field)) continue;
        const key =
          field === "fills"
            ? node.type === "TEXT"
              ? "color"
              : "backgroundColor"
            : fieldStyles[field];
        if (!token.css || !key || refs.length !== 1) {
          warnings.add(`${node.name} · Review ${field} binding ${token.name}.`);
          continue;
        }
        style[key] = token.css;
        if (field === "strokes") style.borderStyle = "solid";
      }
    }
    if (node.effects?.some((effect) => effect.visible !== false) && !node.boundVariables?.effects) {
      warnings.add(`${node.name} · Match effects to a shared recipe.`);
    }
    if (!shared) {
      const raw = dimensions.filter((key) => node[key] && !bindings[key]);
      if (raw.length) warnings.add(`${node.name} · Unbound ${raw.join(", ")}.`);
      if (node.layoutMode === "NONE" && (node.children?.length || 0) > 1)
        warnings.add(`${node.name} · Check freeform positioning and reading order.`);
    }
    return style;
  }

  async function enter(depth: number) {
    if (depth > 40 || ++count > 500)
      throw new Error("Select a smaller frame (up to 500 layers and 40 levels).");
    if (count % 30 === 0) {
      await new Promise<void>((done) => setTimeout(done, 0));
      progress(count);
    }
  }

  async function read(node: CanvasLayer, depth: number, visual = false): Promise<DesignLayer> {
    await enter(depth);
    if (node.type === "COMPONENT_SET" && node.defaultVariant) {
      warnings.add(
        `${node.name} · Showing the default variant. Select a variant for its exact settings.`,
      );
      return read(node.defaultVariant, depth + 1);
    }
    const result: DesignLayer = {
      children: [],
      id: node.id,
      name: node.name,
      props: Object.assign(Object.create(null), node.variantProperties),
      type: node.type,
    };
    if (node.type === "TEXT") result.text = await textFor(node);
    if (node.type === "INSTANCE" || node.type === "COMPONENT") {
      const main =
        node.type === "INSTANCE" ? await node.getMainComponentAsync?.().catch(() => null) : node;
      const master = main?.parent?.type === "COMPONENT_SET" ? main.parent : main;
      result.master = master?.name;
      result.masterId = master?.id;
      result.masterVariantId = main?.id;
      result.masterFileKey =
        master?.fileKey || (master && !master.remote && !main?.remote ? fileKey : undefined);
      if (!master) warnings.add(`${node.name} · Missing component master.`);
      result.slot = node.componentPropertyReferences?.mainComponent?.split("#")[0];
      if (node.type === "INSTANCE") {
        for (const [key, prop] of Object.entries(node.componentProperties || {})) {
          if (
            prop.type === "INSTANCE_SWAP" ||
            prop.type === "SLOT" ||
            (prop.type === "TEXT" && node.textExcluded)
          )
            continue;
          const ref =
            prop.boundVariables?.value ||
            presentAliases(
              (node.boundVariables?.componentProperties as Record<string, Alias> | undefined)?.[
                key
              ],
            )[0];
          const value = ref ? (await resolve(node, ref.id))?.value : prop.value;
          result.props[key] =
            typeof value === "string" || typeof value === "boolean" || typeof value === "number"
              ? value
              : prop.value;
        }
      }
    }
    length += JSON.stringify(result.props).length + (result.text?.length || 0);
    if (length > 100000) throw new Error("Select less text (up to 100,000 characters).");
    const shared = matchComponent(result, catalog.library);
    const roles = new Set<string>();
    result.style = await appearance(node, Boolean(shared) || visual, roles);
    if (roles.size) result.tokenRoles = [...roles].sort();
    if (visual) return result;
    result.classes = layout(node);

    async function contents(parent: CanvasLayer, level: number) {
      const children = parent.children || [];
      if (children.length > 500) throw new Error("Select a smaller group (up to 500 layers).");
      for (const child of children) {
        if (!child.visible) continue;
        if (!shared) {
          result.children.push(await read(child, level));
        } else if (child.type === "TEXT") {
          await enter(level);
          const label = child.componentPropertyReferences?.characters || child.name;
          if (
            node.type === "COMPONENT" ||
            !Object.keys(result.props).some((k) => k.split("#")[0] === label.split("#")[0])
          ) {
            const text = await textFor(child);
            length += text?.length ?? 0;
            if (length > 100000) throw new Error("Select less text (up to 100,000 characters).");
            if (
              text !== undefined &&
              (child.componentPropertyReferences?.characters ||
                /^(Label|Text|Title|Description|Body)$/i.test(label))
            ) {
              result.props[label] = text;
            } else if (!Object.keys(result.props).some((k) => /^(Label|Text|Body)(#|$)/i.test(k))) {
              result.children.push({
                children: [],
                id: child.id,
                name: label,
                props: {},
                text,
                type: "TEXT",
              });
            }
          }
        } else if (child.type === "FRAME" || child.type === "GROUP" || child.type === "SLOT") {
          await enter(level);
          await contents(child, level + 1);
        } else if (child.type === "INSTANCE") {
          const slot = child.componentPropertyReferences?.mainComponent;
          const spec = catalog.library[shared];
          const decoration =
            spec && visualProperty(spec, slot, child.name, catalog.library.Card?.recipe?.effects);
          const nested = await read(child, level, Boolean(decoration));
          if (!nested.slot && /icon/i.test(child.name)) nested.slot = child.name;
          result.children.push(nested);
        }
      }
    }
    await contents(node, depth + 1);
    return result;
  }

  const nodes: DesignLayer[] = [];
  for (const node of selection) if (node.visible) nodes.push(await read(node, 0));
  if (!nodes.length) throw new Error("Select at least one visible layer.");
  return { count, nodes, tokens: Array.from(tokens.values()), warnings: Array.from(warnings) };
}

export async function generateSelection(
  selection: readonly CanvasLayer[],
  catalog: CatalogData,
  variables: VariableReader,
  name: string,
  progress: (count: number) => void,
  fileKey?: string,
  reportDecision?: (decision: TsxDecision) => void,
) {
  const captured = await collect(selection, catalog, variables, progress, fileKey);
  const result = generate(captured.nodes, catalog.library, name, reportDecision);
  return {
    ...result,
    count: captured.count,
    tokens: captured.tokens,
    warnings: [...new Set([...captured.warnings, ...result.warnings])],
  };
}
