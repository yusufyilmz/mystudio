import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { compile } from "@tailwindcss/node";

import { appearanceOptions } from "../theme/variables";

const styles = import.meta.dirname;
const cli = resolve(styles, "../../../devtools/cli/index.ts");
const config = resolve(styles, "../../tokens/manifest.json");

describe("compiled token parity", () => {
  it("compares Studio and every public theme with an independent foundation build", async ({
    onTestFinished,
  }) => {
    const scratch = mkdtempSync(join(tmpdir(), "ui-token-parity-"));
    onTestFinished(() => rmSync(scratch, { force: true, recursive: true }));
    const command = (...args: string[]) =>
      execFileSync(
        process.execPath,
        [cli, "tokens", ...args, "--config", config, "--format", "json"],
        {
          encoding: "utf8",
        },
      );
    const output = JSON.parse(command("export", "--out", scratch)) as {
      resolver: string;
      paths: number;
    };
    const compiled = await compile(readFileSync(join(styles, "foundation.css"), "utf8"), {
      base: styles,
      onDependency() {},
    });
    const css = join(scratch, "compiled.css");
    writeFileSync(css, compiled.build([]));
    expect(
      JSON.parse(command("diff", "--input", join(scratch, output.resolver), "--compiled-css", css)),
    ).toMatchObject({
      contexts: 24,
      cssCompared: 24 * output.paths,
      differences: [],
      missing: 0,
      skipped: 0,
      unsupported: 0,
    });

    const themes = join(scratch, "themes.resolver.json");
    const matrix = JSON.parse(command("validate", "--input", themes)) as {
      contexts: { context: { theme: string; mode: string; brand: string } }[];
    };
    expect(
      matrix.contexts.map(({ context: c }) => [c.theme, c.mode, c.brand].join("/")).sort(),
    ).toEqual(
      appearanceOptions.theme
        .flatMap((theme) =>
          ["light", "dark"].flatMap((mode) =>
            ["none", "blue"].map((brand) => [theme, mode, brand].join("/")),
          ),
        )
        .sort(),
    );
    expect(JSON.parse(command("diff", "--input", themes, "--compiled-css", css))).toMatchObject({
      contexts: 88,
      cssCompared: 2112,
      differences: [],
      missing: 0,
      skipped: 0,
      unsupported: 0,
    });

    const check = resolve(styles, "../../tokens/verification/browser-parity.mjs");
    const result = execFileSync(process.execPath, [check, "--themes", themes, "--cssom", css], {
      encoding: "utf8",
    });
    expect(JSON.parse(result)).toMatchObject({
      brandRemovalRestored: true,
      isolatedPortalPairs: 2,
      resetLeakDetected: true,
      semanticContexts: 88,
      semanticDriftDetected: true,
      semanticPaintComparisons: 2112,
    });
  }, 90_000);
});
