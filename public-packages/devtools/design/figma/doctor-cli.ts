import { figmaClient } from "./api.ts";
import { figmaCommand, runFigma } from "./report.ts";
import { type SourceOptions, sourceFlags, sourceSelection } from "./source-options.ts";
import { callerUiVersion, tsxCatalogVersion } from "./tsx-catalog.ts";

const command = sourceFlags(
  figmaCommand("doctor", "Check local Figma tooling and optional file access"),
).option("--variables", "Probe variables access for the supplied file");

await runFigma<SourceOptions & { variables?: boolean }>(command, async (options) => {
  const credential = process.env.FIGMA_ACCESS_TOKEN?.trim();
  const catalog = tsxCatalogVersion();
  const uiVersion = callerUiVersion();
  const summary: Record<string, unknown> = {
    catalog: catalog ? "available" : "unavailable",
    catalogUiVersion: catalog ?? "unavailable",
    credential: credential ? "available" : "unavailable",
    file: "untested",
    mcp: "untested (requires a connected host)",
    uiVersion: uiVersion ?? "unavailable",
    variables: "untested",
  };
  const warnings: string[] = [];
  if (catalog && uiVersion && catalog !== uiVersion) {
    warnings.push("The installed UI version differs from the Figma TSX catalog.");
  }
  if (
    options.file ||
    options.url ||
    options.snapshot ||
    options.node?.length ||
    options.version ||
    options.variables
  ) {
    const source = sourceSelection(options);
    if (source.kind === "snapshot") {
      const { parseSnapshot } = await import("./core/snapshot.ts");
      const { readArtifact } = await import("./report.ts");
      const snapshot = parseSnapshot(await readArtifact(source.path));
      if (source.nodes.some((id) => !snapshot.nodes.some((node) => node.id === id))) {
        throw new Error("Requested node is missing from this snapshot.");
      }
      summary.file = "available (offline)";
      summary.variables = snapshot.coverage.variables.status;
    } else if (credential) {
      const client = figmaClient(source.fileKey, credential, undefined, { boundedCapture: true });
      const probe = async (target: "file" | "variables", request: () => Promise<unknown>) => {
        try {
          await request();
          summary[target] = "available";
        } catch (error) {
          summary[target] = "unavailable";
          warnings.push(error instanceof Error ? error.message : "Figma access probe failed.");
        }
      };
      await probe("file", () =>
        client.readFile({ depth: 1, ids: source.nodes, version: source.version }),
      );
      if (options.variables) await probe("variables", () => client.readVariables());
    } else {
      summary.file = "unavailable";
      warnings.push("Set FIGMA_ACCESS_TOKEN or replay a local snapshot.");
    }
  }
  return { status: warnings.length ? "partial" : "ok", summary, warnings };
});
