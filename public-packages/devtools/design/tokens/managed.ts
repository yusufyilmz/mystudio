import { existsSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { basename, dirname, isAbsolute, relative, resolve, sep } from "node:path";

import { buildAuthoring } from "./authoring.ts";
import { tokenDocument } from "./export.ts";
import { renderMotionTypeScript } from "./generate.ts";
import { readManifest } from "./manifest.ts";
import { writeOutputs } from "./outputs.ts";
import { recipeOutput } from "./recipes.ts";
import { jsonObject } from "./token-json.ts";
import { readTokenGroup, validateTokens } from "./validate.ts";

function writeManagedOutputs(
  files: ReadonlyMap<string, string>,
  check: boolean,
  protectedFiles: string[],
) {
  const grouped = Map.groupBy(files, ([path]) => dirname(path));
  const changed: string[] = [];
  const collections = [...grouped].map(([directory, items]) => {
    const outputs = new Map(items.map(([path, value]) => [basename(path), value]));
    const drift = writeOutputs(directory, outputs, { check: true, protectedFiles });
    const changes = items.filter(([path]) => drift.includes(basename(path)));
    changed.push(...changes.map(([path]) => path));
    return { changes, directory, outputs };
  });
  const backup = new Map<string, string | undefined>();
  try {
    for (const { directory, outputs, changes } of collections) {
      if (check || !changes.length) continue;
      for (const [path] of changes) {
        backup.set(path, existsSync(path) ? readFileSync(path, "utf8") : undefined);
      }
      writeOutputs(directory, outputs, { protectedFiles });
    }
  } catch (error) {
    try {
      for (const [path, original] of [...backup].reverse()) {
        if (original === undefined) rmSync(path, { force: true });
        else writeOutputs(dirname(path), new Map([[basename(path), original]]), { protectedFiles });
      }
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        "Unable to restore all managed token outputs.",
      );
    }
    throw error;
  }
  return changed;
}

function motionOutput(config: string, authored: ReturnType<typeof buildAuthoring>) {
  const { profile, sourceRoot } = readManifest(config);
  if (!jsonObject(profile) || !jsonObject(profile.generation)) return undefined;
  const target = profile.generation.managedTypeScript;
  if (target === undefined) return undefined;
  if (typeof target !== "string" || isAbsolute(target) || !target.endsWith(".ts")) {
    throw new Error("The managed TypeScript projection must name a local .ts file.");
  }
  const absolute = resolve(dirname(config), target);
  const root = realpathSync(resolve(sourceRoot, "../.."));
  const directory = realpathSync(dirname(absolute));
  const child = relative(root, directory);
  if (isAbsolute(child) || child === ".." || child.startsWith(`..${sep}`)) {
    throw new Error("The managed TypeScript projection must stay inside the project source tree.");
  }
  const base = authored.layers.get("base.tokens.json");
  if (!base) throw new Error("The managed TypeScript projection needs authored base tokens.");
  const tokens = validateTokens(
    readTokenGroup(tokenDocument(base), { pointer: "", source: config }),
  );
  const content = renderMotionTypeScript(profile, [{ context: {}, tokens }]);
  if (!content) throw new Error("The managed TypeScript projection is empty.");
  return { content, path: resolve(directory, basename(absolute)) };
}

export function manageTokens(configFile: string, check = false) {
  const config = resolve(configFile);
  const authored = buildAuthoring(config);
  const files = new Map(authored.files);
  for (const artifact of [recipeOutput(config), motionOutput(config, authored)]) {
    if (!artifact) continue;
    if (files.has(artifact.path)) throw new Error(`Multiple generators write ${artifact.path}.`);
    files.set(artifact.path, artifact.content);
  }
  const changed = writeManagedOutputs(files, check, [config, ...authored.inputFiles]);
  return {
    changed: changed.map((file) => relative(process.cwd(), file)),
    files: [...files.keys()].map((file) => relative(process.cwd(), file)),
  };
}
