import { nodeUrl } from "./core/snapshot.ts";
import { type CatalogData, generateSelection } from "./core/tsx-capture.ts";
import type { TsxDecision } from "./core/tsx-generate.ts";
import { readSource } from "./read-source.ts";
import {
  type OutputOptions,
  pageItems,
  type Report,
  snapshotContext,
  UsageError,
  writeArtifact,
} from "./report.ts";
import type { SourceOptions } from "./source-options.ts";
import { callerUiVersion, readTsxCatalog } from "./tsx-catalog.ts";
import { toCanvasSelection } from "./tsx-snapshot.ts";

export type TsxOptions = SourceOptions & OutputOptions & { name?: string; explain?: boolean };
type Dependencies = { catalog?: CatalogData; read?: typeof readSource; uiVersion?: string };

export async function runTsx(
  options: TsxOptions,
  dependencies: Dependencies = {},
): Promise<Report> {
  const name = options.name ?? "FigmaSelection";
  if (!/^[A-Z][A-Za-z0-9_]{0,79}$/.test(name)) {
    throw new UsageError("Use a PascalCase component name up to 80 characters.");
  }
  const snapshot = await (dependencies.read ?? readSource)({
    ...options,
    includeVariables: !options.snapshot,
    requireRoots: true,
  });
  if (snapshot.coverage.nodes.status !== "complete") {
    throw new Error(
      "The Figma capture is incomplete. Read the selected layers again before generating TSX.",
    );
  }
  const catalog = dependencies.catalog ?? (await readTsxCatalog());
  const uiVersion = dependencies.uiVersion ?? callerUiVersion();
  const { selection, variables } = toCanvasSelection(snapshot);
  const explanations: (TsxDecision & { link: string })[] = [];
  const result = await generateSelection(
    selection,
    catalog,
    variables,
    name,
    (count) => {
      if (process.stderr.isTTY) process.stderr.write(`Read ${count} Figma layers.\n`);
    },
    snapshot.fileKey,
    options.explain
      ? (decision) => {
          explanations.push({ ...decision, link: nodeUrl(snapshot.fileKey, decision.id) });
        }
      : undefined,
  );
  const warnings = [...result.warnings];
  if (uiVersion && uiVersion !== catalog.version) {
    warnings.push(
      `Catalog targets @mystudio/ui ${catalog.version}. The caller has ${uiVersion}; review generated props and imports.`,
    );
  }
  for (const key of ["text", "variables"] as const) {
    const coverage = snapshot.coverage[key];
    if (coverage.status !== "complete") warnings.push(`${key}: ${coverage.reason}`);
  }
  const page = pageItems(explanations, options, [
    "tsx",
    snapshot.fileKey,
    snapshot.revision,
    snapshot.roots,
    name,
    catalog.version,
  ]);
  return {
    ...snapshotContext(snapshot),
    ...page,
    artifacts: await writeArtifact(options, result.code.trimEnd(), true),
    nextCommand: options.output
      ? undefined
      : "Repeat with --output <file.tsx> to save the generated code.",
    status: warnings.length ? "partial" : "ok",
    summary: {
      callerUiVersion: uiVersion ?? "unavailable",
      catalogVersion: catalog.version,
      components: result.components,
      imports: result.imports,
      layers: result.count,
      name: result.name,
      reviews: warnings.length,
      tokens: result.tokens.map(({ css, mode, name }) => ({ css, mode, name })),
    },
    warnings: warnings.slice(0, 50),
  };
}
