import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  compareFigmaSnapshot,
  type FigmaSnapshot,
  type FigmaSnapshotExpectation,
} from "./figma-snapshot.ts";

const context = { mode: "dark", spacing: "comfortable" };
const surfaceValue = { alpha: 1, colorSpace: "srgb", components: [0.2, 0.4, 0.6] };
const collections = [
  { id: "palette", modes: [{ modeId: "base" }] },
  { id: "semantic", modes: [{ modeId: "dark" }] },
];
const rgba = { a: 1, b: 0.6, g: 0.4, r: 0.2 };

const expectations: FigmaSnapshotExpectation[] = [
  { context, path: "palette.surface", type: "color", value: surfaceValue },
  { context, path: "palette.equivalent", type: "color", value: surfaceValue },
  { alias: "palette.surface", context, path: "theme.card", type: "color", value: surfaceValue },
  { context, path: "spacing.md", type: "dimension", value: { unit: "rem", value: 1 } },
];

function snapshot(): FigmaSnapshot {
  return {
    collections: structuredClone(collections),
    mappings: [
      {
        collectionId: "palette",
        context: {},
        modeId: "base",
        path: "palette.surface",
        variableId: "a",
      },
      {
        collectionId: "palette",
        context: {},
        modeId: "base",
        path: "palette.equivalent",
        variableId: "b",
      },
      {
        collectionId: "semantic",
        context: { mode: "dark" },
        modeId: "dark",
        path: "theme.card",
        variableId: "card",
      },
      {
        collectionId: "semantic",
        context: { spacing: "comfortable" },
        conversion: { pxPerRem: 16 },
        modeId: "dark",
        path: "spacing.md",
        variableId: "space",
      },
    ],
    schemaVersion: 1,
    source: { fileKey: "ExampleStudio", kind: "versioned", version: "12345" },
    variables: [
      {
        id: "a",
        resolvedType: "COLOR",
        valuesByMode: { base: { ...rgba } },
        variableCollectionId: "palette",
      },
      {
        id: "b",
        resolvedType: "COLOR",
        valuesByMode: { base: { ...rgba } },
        variableCollectionId: "palette",
      },
      {
        id: "card",
        resolvedType: "COLOR",
        valuesByMode: { dark: { id: "a", type: "VARIABLE_ALIAS" } },
        variableCollectionId: "semantic",
      },
      {
        id: "space",
        resolvedType: "FLOAT",
        valuesByMode: { dark: 16 },
        variableCollectionId: "semantic",
      },
    ],
  };
}

async function compare(input: FigmaSnapshot, expected = expectations) {
  const dir = await mkdtemp(join(tmpdir(), "figma-variable-fixture-"));
  const file = join(dir, "snapshot.json");
  try {
    await writeFile(file, JSON.stringify(input));
    return await compareFigmaSnapshot(file, expected);
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
}

describe("offline Figma variable comparison", () => {
  it("uses explicit IDs and reviewed normalization to match values and alias edges", async () => {
    const report = await compare(snapshot());
    expect(report.source).toEqual({
      fileKey: "ExampleStudio",
      kind: "versioned",
      version: "12345",
    });
    expect(report.drift).toBe(false);
    expect(report.counts).toMatchObject({ codeRecords: 4, exactMatches: 4, figmaRecords: 4 });
  });

  it("detects swapping equal-valued aliases", async () => {
    const input = snapshot();
    const card = input.variables.find(({ id }) => id === "card");
    if (!card) throw new Error("Missing card fixture");
    card.valuesByMode.dark = { id: "b", type: "VARIABLE_ALIAS" };
    const report = await compare(input);
    expect(report.drift).toBe(true);
    expect(report.entries).toContainEqual(
      expect.objectContaining({
        actualAlias: "palette.equivalent",
        expectedAlias: "palette.surface",
        path: "theme.card",
        status: "alias-drift",
      }),
    );
  });

  it("reports missing collection modes without borrowing a default value", async () => {
    const input = snapshot();
    const semantic = input.collections.find(({ id }) => id === "semantic");
    if (!semantic) throw new Error("Missing semantic collection fixture");
    semantic.modes = [{ modeId: "light" }];
    const report = await compare(input);
    expect(report.drift).toBe(true);
    expect(report.entries).toContainEqual(
      expect.objectContaining({
        collectionId: "semantic",
        modeId: "dark",
        path: "theme.card",
        status: "missing-mode",
      }),
    );
  });

  it("reports both unit mismatch and numerical drift", async () => {
    const input = snapshot();
    const space = input.mappings.find(({ variableId }) => variableId === "space");
    const a = input.variables.find(({ id }) => id === "a");
    if (!space || !a) throw new Error("Missing value fixture");
    space.conversion = "px";
    a.valuesByMode.base = { ...rgba, r: 0.25 };
    const report = await compare(input);
    expect(report.drift).toBe(true);
    expect(report.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "spacing.md", status: "unit-drift" }),
        expect.objectContaining({ path: "palette.surface", status: "value-drift" }),
      ]),
    );
  });

  it("reports unpaired records and reviewed exceptions on both sides", async () => {
    const input = snapshot();
    input.mappings = [];
    input.exceptions = [
      {
        collectionId: "palette",
        modeId: "base",
        reason: "Design prototype",
        side: "figma",
        variableId: "b",
      },
      { context, path: "spacing.md", reason: "Code-only layout token", side: "code" },
    ];
    const report = await compare(input);
    expect(report.drift).toBe(true);
    expect(report.counts).toMatchObject({ exceptions: 2, unpairedCode: 3, unpairedFigma: 3 });
    expect(report.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "theme.card", status: "unpaired-code" }),
        expect.objectContaining({ status: "unpaired-figma", variableId: "a" }),
        expect.objectContaining({
          reason: "Design prototype",
          status: "exception",
          variableId: "b",
        }),
        expect.objectContaining({
          path: "spacing.md",
          reason: "Code-only layout token",
          status: "exception",
        }),
      ]),
    );
  });

  it("rejects ambiguous bindings for the same resolved context", async () => {
    const input = snapshot();
    input.mappings.push({
      collectionId: "palette",
      context: { mode: "dark" },
      modeId: "base",
      path: "palette.surface",
      variableId: "b",
    });
    const report = await compare(input);
    expect(report.drift).toBe(true);
    expect(report.entries).toContainEqual(
      expect.objectContaining({
        path: "palette.surface",
        status: "ambiguous-mapping",
      }),
    );
  });

  it("rejects missing offline input", async () => {
    const dir = await mkdtemp(join(tmpdir(), "figma-variable-fixture-"));
    try {
      await expect(compareFigmaSnapshot(join(dir, "missing.json"), expectations)).rejects.toThrow(
        /Cannot read Figma variable snapshot/,
      );
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });
});
