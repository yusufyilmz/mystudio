import { indexNodes, object, type SnapshotNode, type SnapshotV1 } from "./core/snapshot.ts";
import type { CanvasLayer, VariableReader } from "./core/tsx-capture.ts";

function record(input: unknown) {
  return object(input) ? input : {};
}

function strings(input: unknown): Record<string, string> {
  const values: Record<string, string> = Object.create(null);
  for (const [key, value] of Object.entries(record(input))) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

function text(input: unknown) {
  return typeof input === "string" ? input : undefined;
}

function dimension(input: unknown) {
  return typeof input === "number" && Number.isFinite(input) ? input : undefined;
}

function paintList(input: unknown): CanvasLayer["strokes"] {
  if (!Array.isArray(input)) return undefined;
  return input.filter(object).flatMap((paint) => {
    const type = text(paint.type);
    if (!type) return [];
    const id = text(record(record(paint.boundVariables).color).id);
    return [
      {
        boundVariables: id ? { color: { id } } : undefined,
        opacity: dimension(paint.opacity),
        type,
        visible: paint.visible !== false,
      },
    ];
  });
}

function componentProperties(input: unknown, includeText: boolean) {
  const properties: NonNullable<CanvasLayer["componentProperties"]> = Object.create(null);
  for (const [key, field] of Object.entries(record(input))) {
    const property = record(field);
    const { type, value } = property;
    if (
      typeof type !== "string" ||
      (type === "TEXT" && !includeText) ||
      (typeof value !== "string" && typeof value !== "boolean")
    )
      continue;
    const id = text(record(record(property.boundVariables).value).id);
    properties[key] = { boundVariables: id ? { value: { id } } : undefined, type, value };
  }
  return properties;
}

function inferVariants(
  name: string,
  type: string,
  explicit: unknown,
  parent: CanvasLayer["parent"],
) {
  const properties = strings(explicit);
  if (type !== "COMPONENT" || parent?.type !== "COMPONENT_SET" || Object.keys(properties).length) {
    return properties;
  }
  for (const entry of name.split(",")) {
    const [key, value, extra] = entry.split("=").map((part) => part.trim());
    if (key && value && !extra) properties[key] = value;
  }
  return properties;
}

function variableReader(snapshot: SnapshotV1): VariableReader {
  const variables = snapshot.resources?.variables ?? {};
  const collections = snapshot.resources?.variableCollections ?? {};
  function resolve(id: string, consumer: CanvasLayer) {
    const seen = new Set<string>();
    let cursor = id;
    while (!seen.has(cursor) && seen.size < 64) {
      seen.add(cursor);
      const variable = record(variables[cursor]);
      const collectionId = text(variable.variableCollectionId);
      if (!collectionId) break;
      const collection = record(collections[collectionId]);
      const modeId =
        consumer.resolvedVariableModes?.[collectionId] || text(collection.defaultModeId);
      if (!modeId) break;
      const value = record(variable.valuesByMode)[modeId];
      const alias = record(value);
      if (alias.type === "VARIABLE_ALIAS" && typeof alias.id === "string") {
        cursor = alias.id;
        continue;
      }
      if (value !== undefined) return { value };
      break;
    }
    throw new Error("Unresolved snapshot variable.");
  }

  return {
    async getVariableByIdAsync(id) {
      const variable = record(variables[id]);
      const name = text(variable.name);
      const collectionId = text(variable.variableCollectionId);
      if (!name || !collectionId) return null;
      return {
        codeSyntax: { WEB: text(record(variable.codeSyntax).WEB) },
        name,
        resolveForConsumer: (consumer) => resolve(id, consumer),
        variableCollectionId: collectionId,
      };
    },
    async getVariableCollectionByIdAsync(id) {
      const collection = record(collections[id]);
      const { name, defaultModeId, modes } = collection;
      if (typeof name !== "string" || typeof defaultModeId !== "string" || !Array.isArray(modes))
        return null;
      return {
        defaultModeId,
        modes: modes
          .filter(object)
          .flatMap(({ name, modeId }) =>
            typeof name === "string" && typeof modeId === "string" ? [{ modeId, name }] : [],
          ),
        name,
      };
    },
  };
}

export function toCanvasSelection(snapshot: SnapshotV1) {
  const { byId, children } = indexNodes(snapshot);
  const componentMetadata = snapshot.resources?.components ?? {};
  const familyMetadata = snapshot.resources?.componentSets ?? {};
  const includeText = snapshot.coverage.text.status !== "unavailable";
  const canvas = new Map<string, CanvasLayer>();

  function parentFor(id: string): CanvasLayer["parent"] {
    const node = byId.get(id);
    return (
      node && {
        fileKey: node.remote ? undefined : snapshot.fileKey,
        id,
        name: node.name,
        remote: node.remote,
        type: node.type,
      }
    );
  }

  function masterFor(id: string): CanvasLayer | null {
    const node = byId.get(id);
    if (node) return layer(node);
    const component = record(componentMetadata[id]);
    const name = text(component.name);
    if (!name) return null;
    const familyId = text(component.componentSetId);
    const family = familyId ? record(familyMetadata[familyId]) : {};
    const familyName = text(family.name);
    const remote = component.remote !== false;
    return {
      id,
      name,
      parent:
        (familyId &&
          (parentFor(familyId) ??
            (familyName
              ? { id: familyId, name: familyName, remote, type: "COMPONENT_SET" }
              : undefined))) ||
        undefined,
      remote,
      type: "COMPONENT",
      visible: true,
    };
  }

  function variantFor(node: SnapshotNode) {
    const candidates = (children.get(node.id) ?? []).filter(({ type }) => type === "COMPONENT");
    const defaultId = text(node.properties?.defaultVariantId);
    const explicit = candidates.find(({ id }) => id === defaultId);
    if (explicit) return layer(explicit);
    if (candidates.length === 1) return candidates[0] && layer(candidates[0]);
    const defined = Object.entries(record(node.properties?.componentPropertyDefinitions)).filter(
      ([, value]) => record(value).type === "VARIANT",
    );
    if (defined.length) {
      const defaults = candidates.filter((candidate) =>
        defined.every(
          ([key, value]) =>
            layer(candidate).variantProperties?.[key] === record(value).defaultValue,
        ),
      );
      if (defaults.length === 1) return defaults[0] && layer(defaults[0]);
    }
    if (!candidates.every(({ bounds }) => bounds !== undefined)) return;
    candidates.sort(
      (a, b) => (a.bounds?.y ?? 0) - (b.bounds?.y ?? 0) || (a.bounds?.x ?? 0) - (b.bounds?.x ?? 0),
    );
    return candidates[0] && layer(candidates[0]);
  }

  function modeOverrides(node: SnapshotNode) {
    const chain: SnapshotNode[] = [];
    let item: SnapshotNode | undefined = node;
    while (item && chain.length <= 500) {
      chain.push(item);
      item = item.parentId ? byId.get(item.parentId) : undefined;
    }
    const modes: Record<string, string> = Object.create(null);
    for (const entry of chain.reverse()) {
      Object.assign(
        modes,
        strings(entry.properties?.explicitVariableModes),
        strings(entry.properties?.resolvedVariableModes),
      );
    }
    return modes;
  }

  function layer(node: SnapshotNode): CanvasLayer {
    const cached = canvas.get(node.id);
    if (cached) return cached;
    const { id, name, type, componentId, familyId, effects, properties = {} } = node;
    const refs = record(properties.componentPropertyReferences);
    const parent = parentFor(node.parentId ?? "") ?? parentFor(familyId ?? "");
    const bindingData = node.bindings as CanvasLayer["boundVariables"];
    const result: CanvasLayer = {
      boundVariables: bindingData,
      characters: includeText ? node.text : undefined,
      get children() {
        return children.get(id)?.map(layer);
      },
      componentProperties: componentProperties(properties.componentProperties, includeText),
      componentPropertyReferences: {
        characters: text(refs.characters),
        mainComponent: text(refs.mainComponent),
      },
      counterAxisAlignItems: text(properties.counterAxisAlignItems),
      get defaultVariant() {
        return type === "COMPONENT_SET" ? variantFor(node) : undefined;
      },
      effects: effects?.filter(object).map(({ visible }) => ({ visible: visible !== false })),
      fileKey: node.remote ? undefined : snapshot.fileKey,
      fills: paintList(properties.fills),
      getMainComponentAsync: componentId ? async () => masterFor(componentId) : undefined,
      id,
      itemSpacing: dimension(properties.itemSpacing),
      layoutMode: node.layoutMode ?? text(properties.layoutMode),
      layoutSizingHorizontal: text(properties.layoutSizingHorizontal),
      layoutWrap: text(properties.layoutWrap),
      name,
      paddingBottom: dimension(properties.paddingBottom),
      paddingLeft: dimension(properties.paddingLeft),
      paddingRight: dimension(properties.paddingRight),
      paddingTop: dimension(properties.paddingTop),
      parent,
      primaryAxisAlignItems: text(properties.primaryAxisAlignItems),
      remote: node.remote,
      get resolvedVariableModes() {
        return modeOverrides(node);
      },
      strokes: paintList(properties.strokes),
      textExcluded: !includeText,
      type,
      variantProperties: inferVariants(name, type, properties.variantProperties, parent),
      visible: node.visible !== false,
    };
    canvas.set(id, result);
    return result;
  }

  const selection = snapshot.roots.map((id) => {
    const node = byId.get(id);
    if (!node || ["CANVAS", "DOCUMENT"].includes(node.type)) {
      throw new Error("Choose a frame, component or layer as the TSX root.");
    }
    return layer(node);
  });
  return { selection, variables: variableReader(snapshot) };
}
