import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { CatalogData } from "./capture.ts";
import { buildComponents } from "./components.ts";
import { buildTokens } from "./tokens.ts";

export function buildCatalog(root: string): CatalogData {
  const { version } = JSON.parse(
    readFileSync(join(root, "public-packages/ui/package.json"), "utf8"),
  );
  return { library: buildComponents(root), tokens: buildTokens(root), version };
}
