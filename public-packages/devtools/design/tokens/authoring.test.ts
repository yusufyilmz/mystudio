import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { buildAuthoring, checkAuthoring, readAuthoringLayers } from "./authoring.ts";
import { tokenDocument } from "./export.ts";
import { readTokenGroup } from "./validate.ts";

const manifest = {
  inputs: ["css/space.css"],
  mappings: [
    {
      context: "density",
      conversion: "preserve-unit",
      disposition: "exported",
      family: "spacing",
      owner: "css/space.css",
      properties: ["--spacing-gap"],
      reason: "Fixture density steps.",
      type: "dimension",
    },
    {
      context: "base",
      conversion: "bezier-or-alias",
      disposition: "exported",
      family: "motion",
      owner: "css/motion.css",
      properties: ["--easing-standard", "--ease-in-out"],
      reason: "Fixture motion curves.",
      type: "cubicBezier",
    },
  ],
  profile: {
    axes: [
      {
        attribute: "spacing",
        contexts: ["compact", "comfortable"],
        default: "comfortable",
        name: "density",
      },
    ],
    name: "studio",
    rules: [{ group: "base", scope: [":root"] }],
  },
  schemaVersion: 1,
  sourceRoot: "css",
};

const authoring = {
  layers: [
    {
      families: ["spacing"],
      file: "source/spacing.tokens.json",
      pointer: "/comfortable",
      source: "density-comfortable.tokens.json",
    },
    {
      families: ["spacing"],
      file: "source/spacing.tokens.json",
      pointer: "/compact",
      source: "density-compact.tokens.json",
    },
    { families: ["motion"], file: "source/motion.tokens.json", source: "base.tokens.json" },
  ],
  regions: [
    {
      families: ["spacing"],
      file: "css/space.css",
      id: "comfortable",
      source: "density-comfortable.tokens.json",
    },
    {
      families: ["spacing"],
      file: "css/space.css",
      id: "compact",
      source: "density-compact.tokens.json",
    },
    { families: ["motion"], file: "css/motion.css", id: "timing", source: "base.tokens.json" },
  ],
};

const spacing = {
  comfortable: {
    spacing: {
      $type: "dimension",
      "spacing-gap": {
        $extensions: { "example.owner": "spacing" },
        $value: { unit: "rem", value: 1 },
      },
    },
  },
  compact: {
    spacing: { "spacing-gap": { $type: "dimension", $value: { unit: "rem", value: 0.75 } } },
  },
};
const motion = {
  motion: {
    $type: "cubicBezier",
    "ease-in-out": { $ref: "#/motion/easing-standard/$value" },
    "easing-standard": { $value: [0.4, 0, 0.2, 1] },
  },
};
const sheet = [
  "/* retain this comment */",
  ":root {",
  "  /* dtcg:begin comfortable */",
  "  --spacing-gap: 90px;",
  "  /* dtcg:end comfortable */",
  "  --spacing-step: calc(0.25rem * 10);",
  "}",
  '[data-spacing="compact"] {',
  "  /* dtcg:begin compact */",
  "  /* dtcg:end compact */",
  "}",
  "",
].join("\r\n");
const timing = ":root {\n  /* dtcg:begin timing */\n  /* dtcg:end timing */\n}\n";

function fixture(onTestFinished: (cleanup: () => void) => void) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "token-authoring-")));
  onTestFinished(() => rmSync(root, { force: true, recursive: true }));
  const config = join(root, "manifest.json");
  function write(path: string, value: unknown) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
  }
  write("manifest.json", { ...manifest, authoring });
  write("css/space.css", sheet);
  write("css/motion.css", timing);
  write("source/spacing.tokens.json", spacing);
  write("source/motion.tokens.json", motion);
  return { config, root, write };
}

describe("tracked token authoring", () => {
  it("reads authored layers first and regenerates only the managed region contents", ({
    onTestFinished,
  }) => {
    const { config, root } = fixture(onTestFinished);
    const spaceFile = join(root, "css/space.css");
    const timingFile = join(root, "css/motion.css");
    const { files, layers } = buildAuthoring(config);
    expect(layers.get("density-comfortable.tokens.json")?.get("spacing.spacing-gap")).toEqual({
      $extensions: { "example.owner": "spacing" },
      $type: "dimension",
      $value: { unit: "rem", value: 1 },
    });
    expect(files.get(spaceFile)).toBe(
      sheet
        .replace("90px", "1rem")
        .replace(
          "  /* dtcg:end compact */",
          "  --spacing-gap: 0.75rem;\r\n  /* dtcg:end compact */",
        ),
    );
    expect(files.get(timingFile)).toBe(
      timing.replace(
        "  /* dtcg:end timing */",
        "  --ease-in-out: var(--easing-standard);\n  --easing-standard: cubic-bezier(0.4, 0, 0.2, 1);\n  /* dtcg:end timing */",
      ),
    );
    expect(checkAuthoring(config)).toEqual([spaceFile, timingFile]);
    expect(readFileSync(spaceFile, "utf8")).toBe(sheet);
    for (const [file, text] of files) writeFileSync(file, text);
    expect(checkAuthoring(config)).toEqual([]);
  });

  it("passes authored entries directly to the token reader with absent metadata omitted", ({
    onTestFinished,
  }) => {
    const { config } = fixture(onTestFinished);
    const { layers } = readAuthoringLayers(config);
    const base = layers.get("base.tokens.json");
    if (!base) throw new Error("Missing base fixture.");
    expect(
      readTokenGroup(tokenDocument(base), { pointer: "", source: config }).children.has("motion"),
    ).toBe(true);
    expect(base.get("motion.easing-standard")).not.toHaveProperty("$extensions");
  });

  it("checks tracked input without requiring the generated declaration to exist", ({
    onTestFinished,
  }) => {
    const { config, root, write } = fixture(onTestFinished);
    const clean = sheet.replace("  --spacing-gap: 90px;\r\n", "");
    write("css/space.css", clean);
    expect(readAuthoringLayers(config).layers.size).toBe(3);
    expect(buildAuthoring(config).files.get(join(root, "css/space.css"))).toContain(
      "--spacing-gap: 1rem",
    );
    expect(readFileSync(join(root, "css/space.css"), "utf8")).toBe(clean);
  });

  it("rejects missing and overlapping markers without modifying inputs or other sheets", ({
    onTestFinished,
  }) => {
    const { config, root, write } = fixture(onTestFinished);
    write("css/motion.css", timing.replace("/* dtcg:end timing */", "/* changed */"));
    expect(() => buildAuthoring(config)).toThrow(/timing.*marker/i);
    expect(readFileSync(join(root, "css/space.css"), "utf8")).toBe(sheet);
    write(
      "css/motion.css",
      timing.replace(
        "  /* dtcg:end timing */",
        "  /* dtcg:begin nested */\n  /* dtcg:end timing */\n  /* dtcg:end nested */",
      ),
    );
    expect(() => buildAuthoring(config)).toThrow(/timing.*overlap|timing.*nested/i);
  });

  it("fails closed on missing mapped properties, unrelated tokens, and invalid units in the last input", ({
    onTestFinished,
  }) => {
    const { config, root, write } = fixture(onTestFinished);
    write("source/motion.tokens.json", {
      motion: { $type: "cubicBezier", "easing-standard": motion.motion["easing-standard"] },
    });
    expect(() => buildAuthoring(config)).toThrow(/motion\.ease-in-out/);
    write("source/motion.tokens.json", {
      ...motion,
      invalid: { kind: { $type: "number", $value: 1 } },
    });
    expect(() => buildAuthoring(config)).toThrow(/invalid\.kind/);
    write("source/motion.tokens.json", motion);
    write("source/spacing.tokens.json", {
      ...spacing,
      compact: {
        spacing: { "spacing-gap": { $type: "dimension", $value: { unit: "vh", value: 1 } } },
      },
    });
    expect(() => readAuthoringLayers(config)).toThrow(/px or rem/);
    expect(() => buildAuthoring(config)).toThrow(/px or rem/);
    expect(readFileSync(join(root, "css/space.css"), "utf8")).toBe(sheet);
    expect(readFileSync(join(root, "css/motion.css"), "utf8")).toBe(timing);
  });

  it("confines authored documents and CSS regions to their declared roots", ({
    onTestFinished,
  }) => {
    const { config, root, write } = fixture(onTestFinished);
    const foreign = realpathSync(mkdtempSync(join(tmpdir(), "token-authoring-foreign-")));
    onTestFinished(() => rmSync(foreign, { force: true, recursive: true }));
    const foreignFile = join(foreign, "motion.tokens.json");
    writeFileSync(foreignFile, JSON.stringify(motion));
    symlinkSync(foreignFile, join(root, "source/foreign.tokens.json"));
    const layers = authoring.layers.map((item) =>
      item.source === "base.tokens.json" ? { ...item, file: "source/foreign.tokens.json" } : item,
    );
    write("manifest.json", { ...manifest, authoring: { ...authoring, layers } });
    expect(() => readAuthoringLayers(config)).toThrow(/outside.*manifest|escapes.*manifest/i);

    write("external.css", timing);
    const regions = authoring.regions.map((item) =>
      item.id === "timing" ? { ...item, file: "external.css" } : item,
    );
    write("manifest.json", { ...manifest, authoring: { ...authoring, regions } });
    expect(() => buildAuthoring(config)).toThrow(/outside.*sourceRoot|escapes.*sourceRoot/i);
  });

  it("renders explicit region subsets in their declared order and rejects unknown properties", ({
    onTestFinished,
  }) => {
    const { config, root, write } = fixture(onTestFinished);
    const regions = authoring.regions.map((region) =>
      region.id === "timing"
        ? { ...region, properties: ["--easing-standard", "--ease-in-out"] }
        : region,
    );
    write("manifest.json", { ...manifest, authoring: { ...authoring, regions } });
    expect(buildAuthoring(config).files.get(join(root, "css/motion.css"))).toContain(
      "--easing-standard: cubic-bezier(0.4, 0, 0.2, 1);\n  --ease-in-out: var(--easing-standard);",
    );
    const one = regions.map((region) =>
      region.id === "timing" ? { ...region, properties: ["--ease-in-out"] } : region,
    );
    write("manifest.json", { ...manifest, authoring: { ...authoring, regions: one } });
    const text = buildAuthoring(config).files.get(join(root, "css/motion.css"));
    expect(text).toContain("--ease-in-out: var(--easing-standard);");
    expect(text).not.toContain("--easing-standard:");
    expect(readAuthoringLayers(config).layers.get("base.tokens.json")?.size).toBe(2);

    const unrelated = regions.map((region) =>
      region.id === "timing" ? { ...region, properties: ["--spacing-gap"] } : region,
    );
    write("manifest.json", { ...manifest, authoring: { ...authoring, regions: unrelated } });
    expect(() => buildAuthoring(config)).toThrow(/timing.*--spacing-gap/);
  });

  it("requires exactly the selected portable properties for a layer subset", ({
    onTestFinished,
  }) => {
    const { config, write } = fixture(onTestFinished);
    const layers = authoring.layers.map((entry) =>
      entry.source === "base.tokens.json" ? { ...entry, properties: ["--easing-standard"] } : entry,
    );
    write("manifest.json", { ...manifest, authoring: { ...authoring, layers } });
    expect(() => readAuthoringLayers(config)).toThrow(
      /unexpected authored token "motion.ease-in-out"/,
    );
    write("source/motion.tokens.json", {
      motion: { $type: "cubicBezier", "easing-standard": motion.motion["easing-standard"] },
    });
    expect([...(readAuthoringLayers(config).layers.get("base.tokens.json")?.keys() ?? [])]).toEqual(
      ["motion.easing-standard"],
    );
    write("source/motion.tokens.json", { motion: { $type: "cubicBezier" } });
    expect(() => readAuthoringLayers(config)).toThrow(
      /missing authored tokens: motion.easing-standard/,
    );
  });

  it("returns an empty layer set when the manifest is CSS-owned", ({ onTestFinished }) => {
    const { config, write } = fixture(onTestFinished);
    write("manifest.json", manifest);
    expect(readAuthoringLayers(config).layers.size).toBe(0);
    expect(buildAuthoring(config).files.size).toBe(0);
  });
});
