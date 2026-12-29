export type FigmaContext = Readonly<Record<string, string>>;

type SnapshotSource = {
  fileKey: string;
} & (
  | { kind: "versioned"; version: string }
  | { kind: "editable"; capturedAt: string }
  | { kind: "editable"; revision: string }
  | { kind: "synthetic"; revision: string }
);

type Collection = { id: string; modes: { modeId: string }[] };

export interface FigmaVariable {
  id: string;
  resolvedType: "BOOLEAN" | "COLOR" | "FLOAT" | "STRING";
  valuesByMode: Record<string, unknown>;
  variableCollectionId: string;
}

type UnitConversion = "px" | "rem" | "ms" | "s" | "percent-to-ratio";
export type FigmaConversion = UnitConversion | { pxPerRem: number };

export interface FigmaRecordId {
  collectionId: string;
  modeId: string;
  variableId: string;
}

export interface FigmaBinding extends FigmaRecordId {
  context: FigmaContext;
  conversion?: FigmaConversion;
  path: string;
}

type CodeException = { context: FigmaContext; path: string; reason: string; side: "code" };
type FigmaException = FigmaRecordId & { reason: string; side: "figma" };

export interface FigmaSnapshot {
  collections: Collection[];
  exceptions?: (CodeException | FigmaException)[];
  mappings: FigmaBinding[];
  schemaVersion: 1;
  source: SnapshotSource;
  variables: FigmaVariable[];
}

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

export function aliasId(value: unknown) {
  const ref = asRecord(value);
  return ref?.type === "VARIABLE_ALIAS" && typeof ref.id === "string" ? ref.id : undefined;
}

function record(value: unknown, at: string) {
  const result = asRecord(value);
  if (!result) throw new Error(`${at}: expected an object.`);
  return result;
}

function name(value: unknown, at: string) {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${at}: expected a nonempty string.`);
  return value;
}

function readArray<T>(value: unknown, at: string, read: (item: unknown, at: string) => T): T[] {
  if (!Array.isArray(value)) throw new Error(`${at}: expected an array.`);
  return value.map((item, index) => read(item, `${at}[${index}]`));
}

function unique<T>(items: T[], key: (item: T) => string, at: string): T[] {
  const seen = new Set<string>();
  for (const item of items) {
    const id = key(item);
    if (seen.has(id)) throw new Error(`${at}: duplicate ID ${id}.`);
    seen.add(id);
  }
  return items;
}

function readSource(input: unknown, at: string): SnapshotSource {
  const source = record(input, at);
  const fileKey = name(source.fileKey, `${at}.fileKey`);
  if (source.kind === "versioned") {
    return { fileKey, kind: source.kind, version: name(source.version, `${at}.version`) };
  }
  if (source.kind === "editable") {
    if (source.revision !== undefined && source.capturedAt === undefined) {
      return { fileKey, kind: source.kind, revision: name(source.revision, `${at}.revision`) };
    }
    const capturedAt = name(source.capturedAt, `${at}.capturedAt`);
    if (!Number.isFinite(Date.parse(capturedAt)))
      throw new Error(`${at}.capturedAt: invalid date.`);
    return { capturedAt, fileKey, kind: source.kind };
  }
  if (source.kind === "synthetic") {
    return { fileKey, kind: source.kind, revision: name(source.revision, `${at}.revision`) };
  }
  throw new Error(`${at}.kind: expected versioned, editable, or synthetic provenance.`);
}

function readCollection(input: unknown, at: string): Collection {
  const collection = record(input, at);
  const modes = readArray(collection.modes, `${at}.modes`, (item, path) => ({
    modeId: name(record(item, path).modeId, `${path}.modeId`),
  }));
  return {
    id: name(collection.id, `${at}.id`),
    modes: unique(modes, ({ modeId }) => modeId, `${at}.modes`),
  };
}

function readVariable(input: unknown, at: string): FigmaVariable {
  const variable = record(input, at);
  const { resolvedType } = variable;
  if (
    resolvedType !== "COLOR" &&
    resolvedType !== "FLOAT" &&
    resolvedType !== "STRING" &&
    resolvedType !== "BOOLEAN"
  ) {
    throw new Error(`${at}.resolvedType: expected COLOR, FLOAT, STRING, or BOOLEAN.`);
  }
  return {
    id: name(variable.id, `${at}.id`),
    resolvedType,
    valuesByMode: record(variable.valuesByMode, `${at}.valuesByMode`),
    variableCollectionId: name(variable.variableCollectionId, `${at}.variableCollectionId`),
  };
}

function context(value: unknown, at: string): FigmaContext {
  return Object.fromEntries(
    Object.entries(record(value, at)).map(([key, choice]) => [key, name(choice, `${at}.${key}`)]),
  );
}

function recordIds(value: Record<string, unknown>, at: string): FigmaRecordId {
  return {
    collectionId: name(value.collectionId, `${at}.collectionId`),
    modeId: name(value.modeId, `${at}.modeId`),
    variableId: name(value.variableId, `${at}.variableId`),
  };
}

function conversion(value: unknown, at: string): FigmaConversion | undefined {
  if (
    value === undefined ||
    value === "px" ||
    value === "rem" ||
    value === "ms" ||
    value === "s" ||
    value === "percent-to-ratio"
  ) {
    return value;
  }
  const pxPerRem = asRecord(value)?.pxPerRem;
  if (typeof pxPerRem === "number" && Number.isFinite(pxPerRem) && pxPerRem > 0)
    return { pxPerRem };
  throw new Error(`${at}: expected a reviewed unit or a positive pxPerRem.`);
}

function readBinding(input: unknown, at: string): FigmaBinding {
  const binding = record(input, at);
  const units = conversion(binding.conversion, `${at}.conversion`);
  return {
    ...recordIds(binding, at),
    ...(units === undefined ? {} : { conversion: units }),
    context: context(binding.context, `${at}.context`),
    path: name(binding.path, `${at}.path`),
  };
}

function readException(input: unknown, at: string): CodeException | FigmaException {
  const exception = record(input, at);
  const reason = name(exception.reason, `${at}.reason`);
  if (exception.side === "figma") return { ...recordIds(exception, at), reason, side: "figma" };
  if (exception.side !== "code") throw new Error(`${at}.side: expected figma or code.`);
  return {
    context: context(exception.context, `${at}.context`),
    path: name(exception.path, `${at}.path`),
    reason,
    side: "code",
  };
}

export function readFigmaSnapshot(input: unknown): FigmaSnapshot {
  const snapshot = record(input, "Snapshot");
  if (snapshot.schemaVersion !== 1) throw new Error("Snapshot.schemaVersion: expected 1.");
  return {
    collections: unique(
      readArray(snapshot.collections, "collections", readCollection),
      ({ id }) => id,
      "collections",
    ),
    exceptions: readArray(snapshot.exceptions ?? [], "exceptions", readException),
    mappings: readArray(snapshot.mappings, "mappings", readBinding),
    schemaVersion: 1,
    source: readSource(snapshot.source, "source"),
    variables: unique(
      readArray(snapshot.variables, "variables", readVariable),
      ({ id }) => id,
      "variables",
    ),
  };
}
