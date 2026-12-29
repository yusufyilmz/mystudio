import { lstatSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";

import { ResolverFactory } from "oxc-resolver";

import { projectPath } from "../../shared/repository/project.ts";
import type { Violation } from "./check.ts";
import { rules } from "./rules.ts";
import { inScope } from "./scope.ts";

const extensionAlias: Record<string, string[]> = {
  ".cjs": [".cts", ".cjs"],
  ".js": [".ts", ".tsx", ".js"],
  ".mjs": [".mts", ".mjs"],
};
const extensions = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs", ".d.ts", ".json"];

export function isRelative(specifier: string) {
  return specifier.startsWith("./") || specifier.startsWith("../");
}

export function codeSpecifier(specifier: string) {
  return (
    !/[?#]/.test(specifier) &&
    !/\.(?:css|scss|sass|less|svg|png|jpe?g|gif|webp|avif|ico|json|md|mdx|txt|csv|html|woff2?|ttf|otf|eot|wasm)$/i.test(
      specifier,
    )
  );
}

/** Candidate identities for a relative module, including a removed module's former path. */
export function localCandidates(file: string, specifier: string): string[] {
  if (!isRelative(specifier) || !codeSpecifier(specifier)) return [];
  const base = resolve("/", dirname(file), specifier);
  const suffix = Object.keys(extensionAlias).find((ext) => base.endsWith(ext));
  if (suffix)
    return (extensionAlias[suffix] ?? []).map((ext) => base.slice(1, -suffix.length) + ext);
  if (extensions.some((ext) => base.endsWith(ext))) return [base.slice(1)];
  return [base, ...extensions.flatMap((ext) => [base + ext, `${base}/index${ext}`])].map((path) =>
    path.slice(1),
  );
}

export function createImportResolver(root: string) {
  const resolver = new ResolverFactory({
    conditionNames: ["types", "import", "require", "default"],
    extensionAlias,
    extensions,
    tsconfig: "auto",
  });
  const configurations = new Map<string, boolean>();
  const cache = new Map<string, string | undefined>();

  function configured(file: string) {
    // tsconfig discovery is file-sensitive in workspaces with project references.
    const cached = configurations.get(file);
    if (cached !== undefined) return cached;
    const value = Boolean(resolver.findTsconfigSync(resolve(root, file)));
    configurations.set(file, value);
    return value;
  }

  function target(file: string, specifier: string) {
    const key = `${file}\0${specifier}`;
    if (cache.has(key)) return cache.get(key);
    const absolute = resolver.resolveFileSync(resolve(root, file), specifier).path;
    const local = absolute ? relative(root, absolute) : undefined;
    const result =
      local && local !== ".." && !local.startsWith("../") && !isAbsolute(local) ? local : undefined;
    cache.set(key, result);
    return result;
  }

  function repairTarget(file: string, specifier: string) {
    if (!isRelative(specifier) || configured(file)) return target(file, specifier);
    // Without a tsconfig, require a unique local candidate before editing.
    const matches = localCandidates(file, specifier).filter((candidate) => {
      try {
        return lstatSync(projectPath(root, candidate), { throwIfNoEntry: false })?.isFile();
      } catch {
        return false;
      }
    });
    return matches.length === 1 ? matches[0] : undefined;
  }

  return { configured, repairTarget, target };
}

export function createImportChecker(
  root: string,
  packageAlias?: string,
  resolver = createImportResolver(root),
) {
  return (
    file: string,
    specifier: string,
    shorten = true,
  ): (Violation & { replacement?: string })[] => {
    if (!isRelative(specifier) || !codeSpecifier(specifier) || !resolver.configured(file))
      return [];
    const target = resolver.target(file, specifier);
    if (!target)
      return [
        {
          file,
          message: `Unresolved relative import: ${specifier}`,
          rule: "relative-import",
          severity: rules["relative-import"].severity,
        },
      ];
    if (!shorten || !specifier.startsWith("../../../")) return [];

    // Package aliases are opt-in because published JavaScript and declarations must resolve them too.
    const sourceRoot = file.match(/^(apps|packages|public-packages)\/[^/]+\/src\//);
    if (!sourceRoot) return [];
    const prefix = sourceRoot[1] === "apps" ? "@/" : packageAlias;
    if (!prefix || !inScope(target, sourceRoot[0].slice(0, -1))) return [];
    const stem = target.slice(sourceRoot[0].length).replace(/\.[cm]?[jt]sx?$/, "");
    const replacement = [stem.replace(/\/index$/, ""), stem]
      .map((name) => `${prefix}${name}`)
      .find((name) => name.length < specifier.length && resolver.target(file, name) === target);
    if (!replacement) return [];
    return [
      {
        file,
        message: `Prefer ${replacement} over ${specifier}`,
        replacement,
        rule: "deep-relative-import",
        severity: rules["deep-relative-import"].severity,
      },
    ];
  };
}
