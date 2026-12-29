import {
  aliasId,
  type FigmaBinding,
  type FigmaContext,
  type FigmaRecordId,
  type FigmaSnapshot,
  readFigmaSnapshot,
} from "./figma-snapshot-data.ts";
import { figmaValueMatches, normalizeFigmaValue, unit } from "./figma-snapshot-values.ts";
import { readTokenJson } from "./token-json.ts";

export type { FigmaSnapshot } from "./figma-snapshot-data.ts";

export interface FigmaSnapshotExpectation {
  alias?: string;
  context: FigmaContext;
  path: string;
  type: string;
  value: unknown;
}

type InputStatus = "missing-collection" | "missing-mode" | "missing-variable" | "missing-value";

type AliasStatus = "alias-cycle" | "alias-mode-conflict" | "unmapped-alias" | "ambiguous-mapping";

type FindingStatus =
  | InputStatus
  | AliasStatus
  | "alias-drift"
  | "exact-match"
  | "exception"
  | "unit-drift"
  | "unpaired-code"
  | "unpaired-figma"
  | "unsupported-value"
  | "value-drift";

interface Finding extends Partial<FigmaRecordId> {
  actual?: unknown;
  actualAlias?: string;
  bindings?: FigmaRecordId[];
  context?: FigmaContext;
  expected?: unknown;
  expectedAlias?: string;
  path?: string;
  reason?: string;
  status: FindingStatus;
}

function applies(selector: FigmaContext, context: FigmaContext) {
  return Object.entries(selector).every(
    ([key, choice]) => Object.hasOwn(context, key) && context[key] === choice,
  );
}

function ids({ collectionId, modeId, variableId }: FigmaRecordId): FigmaRecordId {
  return { collectionId, modeId, variableId };
}

function recordKey({ collectionId, modeId, variableId }: FigmaRecordId) {
  return JSON.stringify([collectionId, modeId, variableId]);
}

function indexSnapshot(snapshot: FigmaSnapshot) {
  return {
    collections: new Map(snapshot.collections.map((item) => [item.id, item])),
    paths: Map.groupBy(snapshot.mappings, (binding) => binding.path),
    targets: Map.groupBy(snapshot.mappings, (binding) => binding.variableId),
    variables: new Map(snapshot.variables.map((item) => [item.id, item])),
  };
}

type SnapshotIndex = ReturnType<typeof indexSnapshot>;

function readMappedValue(index: SnapshotIndex, { collectionId, variableId, modeId }: FigmaBinding) {
  const collection = index.collections.get(collectionId);
  if (!collection) return { status: "missing-collection" } as const;
  if (!collection.modes.some((mode) => mode.modeId === modeId))
    return { status: "missing-mode" } as const;

  const variable = index.variables.get(variableId);
  if (!variable || variable.variableCollectionId !== collectionId) {
    return { status: "missing-variable" } as const;
  }

  if (!Object.hasOwn(variable.valuesByMode, modeId)) return { status: "missing-value" } as const;
  return {
    raw: variable.valuesByMode[modeId],
    resolvedType: variable.resolvedType,
    status: "found",
  } as const;
}

type FigmaValue =
  | { actualAlias?: string; status: "resolved"; value: unknown }
  | {
      actualAlias?: string;
      bindings?: FigmaRecordId[];
      reason?: string;
      status: InputStatus | AliasStatus | "unsupported-value";
    };

function resolveFigmaValue(
  index: SnapshotIndex,
  binding: FigmaBinding,
  { context, type }: FigmaSnapshotExpectation,
): FigmaValue {
  const seen = new Set<string>();
  let current = binding;
  let actualAlias: string | undefined;

  for (;;) {
    const key = recordKey(current);
    if (seen.has(key)) return { actualAlias, status: "alias-cycle" };
    seen.add(key);

    const data = readMappedValue(index, current);
    if (data.status !== "found")
      return { actualAlias, reason: `Missing source for ${current.path}.`, status: data.status };
    const targetId = aliasId(data.raw);
    if (targetId === undefined) {
      const value = normalizeFigmaValue(data.raw, data.resolvedType, type, current.conversion);
      return value === undefined
        ? {
            actualAlias,
            reason: `Unsupported ${data.resolvedType} source for ${type}.`,
            status: "unsupported-value",
          }
        : { actualAlias, status: "resolved", value };
    }

    const targets = (index.targets.get(targetId) ?? []).filter((target) =>
      applies(target.context, context),
    );
    const [target] = targets;
    if (!target)
      return {
        actualAlias,
        reason: `No reviewed alias mapping for ${targetId}.`,
        status: "unmapped-alias",
      };
    if (targets.length > 1)
      return { actualAlias, bindings: targets.map(ids), status: "ambiguous-mapping" };
    if (target.collectionId === current.collectionId && target.modeId !== current.modeId) {
      return { actualAlias, bindings: [ids(current), ids(target)], status: "alias-mode-conflict" };
    }
    actualAlias ??= target.path;
    current = target;
  }
}

function compareValue(
  found: Extract<FigmaValue, { status: "resolved" }>,
  expected: FigmaSnapshotExpectation,
  row: Omit<Finding, "status">,
): Finding[] {
  const entries: Finding[] = [];
  if (found.actualAlias !== expected.alias) {
    entries.push({
      ...row,
      actualAlias: found.actualAlias,
      expectedAlias: expected.alias,
      status: "alias-drift",
    });
  }
  if (!figmaValueMatches(found.value, expected.value, expected.type)) {
    const status = unit(found.value) !== unit(expected.value) ? "unit-drift" : "value-drift";
    entries.push({ ...row, actual: found.value, expected: expected.value, status });
  }
  return entries.length ? entries : [{ ...row, status: "exact-match" }];
}

function compareExpected(
  expectations: readonly FigmaSnapshotExpectation[],
  snapshot: FigmaSnapshot,
  index: SnapshotIndex,
) {
  const exceptions = (snapshot.exceptions ?? []).filter((entry) => entry.side === "code");
  const paired = new Set<string>();
  const entries = expectations.flatMap((expected): Finding[] => {
    const { context, path } = expected;
    const matches = (index.paths.get(path) ?? []).filter((binding) =>
      applies(binding.context, context),
    );
    for (const binding of matches) paired.add(recordKey(binding));
    if (matches.length > 1) {
      return [{ bindings: matches.map(ids), context, path, status: "ambiguous-mapping" }];
    }

    const reviewed = exceptions.filter(
      (entry) => path === entry.path && applies(entry.context, context),
    );
    if (reviewed.length > 1) {
      return [
        { context, path, reason: "Overlapping code exceptions.", status: "ambiguous-mapping" },
      ];
    }
    const [exception] = reviewed;
    if (exception) return [{ context, path, reason: exception.reason, status: "exception" }];

    const [match] = matches;
    if (!match) return [{ context, path, status: "unpaired-code" }];
    const row = { ...ids(match), context, path };
    const found = resolveFigmaValue(index, match, expected);
    if (found.status === "resolved") return compareValue(found, expected, row);
    return [{ ...row, ...found }];
  });
  return { entries, paired };
}

function figmaRecords(snapshot: FigmaSnapshot, paired: Set<string>) {
  const exceptions = Map.groupBy(
    (snapshot.exceptions ?? []).filter((entry) => entry.side === "figma"),
    recordKey,
  );
  const records = snapshot.variables.flatMap(({ id, valuesByMode, variableCollectionId }) =>
    Object.keys(valuesByMode).map((modeId) => ({
      collectionId: variableCollectionId,
      modeId,
      variableId: id,
    })),
  );
  const entries = records.flatMap((record): Finding[] => {
    const key = recordKey(record);
    if (paired.has(key)) return [];
    const reviewed = exceptions.get(key) ?? [];
    if (reviewed.length > 1) {
      return [{ ...record, reason: "Overlapping Figma exceptions.", status: "ambiguous-mapping" }];
    }
    const [exception] = reviewed;
    return [
      exception
        ? { ...record, reason: exception.reason, status: "exception" }
        : { ...record, status: "unpaired-figma" },
    ];
  });
  return { entries, total: records.length };
}

export async function compareFigmaSnapshot(
  snapshotPath: string,
  expectations: readonly FigmaSnapshotExpectation[],
) {
  let input: unknown;
  try {
    input = readTokenJson(snapshotPath);
  } catch (error) {
    if (error instanceof Error && "code" in error) {
      throw new Error(`Cannot read Figma variable snapshot at ${snapshotPath}.`, { cause: error });
    }
    throw error;
  }
  const snapshot = readFigmaSnapshot(input);
  const code = compareExpected(expectations, snapshot, indexSnapshot(snapshot));
  const figma = figmaRecords(snapshot, code.paired);
  const entries = [...code.entries, ...figma.entries];
  const byStatus = Map.groupBy(entries, (entry) => entry.status);
  const exactMatches = byStatus.get("exact-match")?.length ?? 0;
  const exceptions = byStatus.get("exception")?.length ?? 0;

  return {
    counts: {
      codeRecords: expectations.length,
      exactMatches,
      exceptions,
      figmaRecords: figma.total,
      unpairedCode: byStatus.get("unpaired-code")?.length ?? 0,
      unpairedFigma: byStatus.get("unpaired-figma")?.length ?? 0,
    },
    drift: entries.length !== exactMatches + exceptions,
    entries,
    source: snapshot.source,
  };
}
