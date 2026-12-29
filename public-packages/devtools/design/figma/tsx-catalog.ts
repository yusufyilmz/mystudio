import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

import { catalogMappings } from "./core/catalog-mappings.ts";
import { object } from "./core/snapshot.ts";
import type { CatalogData } from "./core/tsx-capture.ts";

const catalogFile = new URL("./tsx-catalog.json", import.meta.url);
const builder = new URL("./tsx/catalog-build.ts", import.meta.url);
const repository = resolve(import.meta.dirname, "../../../..");
const workspaceUiPackage = join(repository, "public-packages/ui/package.json");

function uiVersion(path: string) {
  const pkg: unknown = JSON.parse(readFileSync(path, "utf8"));
  return object(pkg) && pkg.name === "@mystudio/ui" && typeof pkg.version === "string"
    ? pkg.version
    : undefined;
}

export function callerUiVersion() {
  const fromCaller = createRequire(resolve("package.json"));
  try {
    let dir = dirname(fromCaller.resolve("@mystudio/ui/button"));
    for (let depth = 0; depth < 16; depth++) {
      const path = join(dir, "package.json");
      if (existsSync(path)) {
        const version = uiVersion(path);
        if (version) return version;
      }
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  } catch {
    // The catalog can still generate TSX when the caller has not installed UI.
  }
  return undefined;
}

function packedCatalog(): CatalogData {
  const data: unknown = JSON.parse(readFileSync(catalogFile, "utf8"));
  if (
    !object(data) ||
    typeof data.version !== "string" ||
    !object(data.library) ||
    !object(data.tokens)
  ) {
    throw new Error("The Devtools Figma TSX catalog is invalid. Reinstall Devtools.");
  }
  return data as CatalogData;
}

export function tsxCatalogVersion() {
  if (existsSync(catalogFile)) return packedCatalog().version;
  if (existsSync(builder) && existsSync(workspaceUiPackage)) return uiVersion(workspaceUiPackage);
  return undefined;
}

export async function readTsxCatalog() {
  if (existsSync(catalogFile)) return packedCatalog();
  if (existsSync(builder) && existsSync(workspaceUiPackage)) {
    const { buildCatalog } = (await import(builder.href)) as {
      buildCatalog(root: string): CatalogData;
    };
    return buildCatalog(repository);
  }
  throw new Error("The Devtools Figma TSX catalog is missing. Reinstall Devtools.");
}

export async function bundledCodeEvidence(fileKey: string) {
  if (!tsxCatalogVersion()) return;
  const { library } = await readTsxCatalog();
  const mappings = catalogMappings(library)[fileKey];
  return { complete: false, fileKey, mappings: mappings ?? [], schemaVersion: 1 };
}
