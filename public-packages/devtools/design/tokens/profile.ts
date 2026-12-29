export interface Axis {
  attribute: string;
  contexts: string[];
  default: string;
  name: string;
}

export interface ScopeRule {
  axis?: string;
  context?: string;
  group: string;
  scope: string[];
  split?: "light-dark";
}

export interface Profile {
  attributes: Record<string, string>;
  axes: Axis[];
  name: string;
  rules: ScopeRule[];
  semantic?: unknown;
}

const identifier = /^[a-z][a-z0-9-]*$/;

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function name(value: unknown): value is string {
  return typeof value === "string" && identifier.test(value);
}

function readAxes(input: unknown): Axis[] {
  if (!Array.isArray(input)) throw new Error("profile.axes must be an array.");
  const names = new Set<string>();
  const attributes = new Set<string>();
  return input.map((item, index) => {
    if (!record(item)) throw new Error(`profile.axes[${index}] must be an object.`);
    const { name: axis, attribute, contexts, default: fallback } = item;
    if (!name(axis) || !name(attribute) || !Array.isArray(contexts) || !contexts.every(name)) {
      throw new Error(`profile.axes[${index}] needs a name, attribute and context names.`);
    }
    const choices = new Set(contexts);
    if (
      names.has(axis) ||
      attributes.has(attribute) ||
      choices.size !== contexts.length ||
      choices.size < 2
    ) {
      throw new Error(`Axis ${axis} needs unique names and at least two unique contexts.`);
    }
    if (!name(fallback) || !choices.has(fallback))
      throw new Error(`Unknown default for axis ${axis}.`);
    names.add(axis);
    attributes.add(attribute);
    return { attribute, contexts, default: fallback, name: axis };
  });
}

function readRules(input: unknown, axes: Axis[]): ScopeRule[] {
  if (!Array.isArray(input) || !input.length)
    throw new Error("profile.rules needs at least one source scope.");
  return input.map((item, index) => {
    const at = `profile.rules[${index}]`;
    if (!record(item)) throw new Error(`${at} must be an object.`);
    const { group, scope, axis, context, split } = item;
    if (
      !name(group) ||
      !Array.isArray(scope) ||
      !scope.length ||
      !scope.every((value) => typeof value === "string" && value.trim())
    ) {
      throw new Error(`${at} needs a group and an exact CSS scope.`);
    }
    if (axis === undefined && context === undefined && split === undefined) return { group, scope };
    const selected = axes.find(({ name }) => name === axis);
    if (!selected) throw new Error(`${at} refers to an unknown axis.`);
    if (
      split === "light-dark" &&
      context === undefined &&
      selected.contexts.join(",") === "light,dark"
    ) {
      return { axis: selected.name, group, scope, split };
    }
    if (!name(context) || !selected.contexts.includes(context) || split !== undefined) {
      throw new Error(`${at} refers to an invalid context or split.`);
    }
    return { axis: selected.name, context, group, scope };
  });
}

export function readProfile(input: unknown): Profile {
  if (!record(input) || !name(input.name))
    throw new Error("Manifest needs a named export profile.");
  const axes = readAxes(input.axes);
  const attributes: unknown = input.attributes ?? {};
  if (
    !record(attributes) ||
    !Object.entries(attributes).every(([attribute, value]) => name(attribute) && name(value)) ||
    axes.some(({ attribute }) => Object.hasOwn(attributes, attribute))
  ) {
    throw new Error("profile.attributes must contain fixed attributes distinct from the axes.");
  }
  return {
    attributes: attributes as Record<string, string>,
    axes,
    name: input.name,
    rules: readRules(input.rules, axes),
    ...(input.semantic !== undefined && { semantic: input.semantic }),
  };
}
