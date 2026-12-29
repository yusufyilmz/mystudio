import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { compareFigmaSnapshot } from "../../tokens/figma-snapshot.ts";
import { snapshotFixture } from "./snapshot.fixtures.ts";
import type { SnapshotV1 } from "./snapshot.ts";
import { exportVariables } from "./tokens.ts";

function snapshot(): SnapshotV1 {
  return {
    ...snapshotFixture(),
    resources: {
      styles: {
        "3:1": { name: "Card shadow", styleType: "EFFECT" },
        "3:2": { name: "Card fill", styleType: "FILL" },
      },
      variableCollections: {
        "2:1": {
          defaultModeId: "2:0",
          modes: [
            { modeId: "2:0", name: "Light" },
            { modeId: "2:2", name: "Dark" },
          ],
          name: "Theme",
        },
      },
      variables: {
        "1:1": {
          name: "Base",
          resolvedType: "FLOAT",
          valuesByMode: { "2:0": 16, "2:2": 18 },
          variableCollectionId: "2:1",
        },
        "1:2": {
          name: "Semantic",
          resolvedType: "FLOAT",
          valuesByMode: {
            "2:0": { id: "1:1", type: "VARIABLE_ALIAS" },
            "2:2": { id: "1:1", type: "VARIABLE_ALIAS" },
          },
          variableCollectionId: "2:1",
        },
        "1:3": {
          name: "Alternative",
          resolvedType: "FLOAT",
          valuesByMode: { "2:0": 16, "2:2": 18 },
          variableCollectionId: "2:1",
        },
      },
    },
  };
}

const contexts = [{ mode: "light" }, { mode: "dark" }];
const symbols = [
  ["base", "1:1"],
  ["semantic", "1:2"],
  ["alternative", "1:3"],
] as const;
const mappings = {
  fileKey: "FictionalLibrary",
  mappings: contexts.flatMap((context, i) =>
    symbols.map(([path, variableId]) => ({
      collectionId: "2:1",
      context,
      conversion: "px",
      modeId: i ? "2:2" : "2:0",
      path,
      variableId,
    })),
  ),
  schemaVersion: 1,
};
const expectations = contexts.flatMap((context, i) =>
  symbols.map(([path]) => ({
    alias: path === "semantic" ? "base" : undefined,
    context,
    path,
    type: "dimension",
    value: { unit: "px", value: i ? 18 : 16 },
  })),
);

describe("Figma token export", () => {
  it("preserves two modes and aliases for the DTCG comparator", async () => {
    const dir = await mkdtemp(join(tmpdir(), "figma-export-"));
    const file = join(dir, "snapshot.json");
    try {
      const input = snapshot();
      const { artifact, summary } = exportVariables(input, mappings);
      expect(summary).toMatchObject({ aliases: 2, collections: 1, mappings: 6, variables: 3 });
      await writeFile(file, JSON.stringify(artifact));
      expect(await compareFigmaSnapshot(file, expectations)).toMatchObject({ drift: false });

      const semantic = input.resources?.variables?.["1:2"] as {
        valuesByMode: Record<string, unknown>;
      };
      semantic.valuesByMode["2:0"] = { id: "1:3", type: "VARIABLE_ALIAS" };
      semantic.valuesByMode["2:2"] = 20;
      await writeFile(file, JSON.stringify(exportVariables(input, mappings).artifact));
      const result = await compareFigmaSnapshot(file, expectations);
      expect(result.entries).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            actualAlias: "alternative",
            path: "semantic",
            status: "alias-drift",
          }),
          expect.objectContaining({ path: "semantic", status: "value-drift" }),
        ]),
      );
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });

  it("reports unavailable variables without claiming parity, and rejects alias cycles", () => {
    const input = snapshot();
    const result = exportVariables({
      ...input,
      coverage: {
        ...input.coverage,
        variables: { reason: "Permission denied", status: "unavailable" },
      },
      resources: { styles: input.resources?.styles },
    });
    expect(result.summary).toMatchObject({ parity: "unverified", styles: 2 });
    expect(result.warnings.join(" ")).toContain("Permission denied");

    const semantic = input.resources?.variables?.["1:2"] as {
      valuesByMode: Record<string, unknown>;
    };
    semantic.valuesByMode["2:0"] = { id: "1:2", type: "VARIABLE_ALIAS" };
    expect(() => exportVariables(input, mappings)).toThrow(/alias cycle/i);
  });
});
