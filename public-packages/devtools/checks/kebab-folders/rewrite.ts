import path from "node:path";

export interface RewriteContext {
  prefixes: readonly string[];
  relativeNames: ReadonlyMap<string, string>;
  renamedDirectories: ReadonlyMap<string, string>;
}

function rewriteSpecifier(
  specifier: string,
  fromFile: string,
  renamedDirectories: ReadonlyMap<string, string>,
) {
  if (!specifier.startsWith(".")) return specifier;

  const parts = specifier.split("/");
  let current = path.dirname(fromFile);
  const next: string[] = [];
  let changed = false;

  for (const part of parts) {
    if (part === "." || part === "..") {
      current = path.resolve(current, part);
      next.push(part);
      continue;
    }

    const joined = path.resolve(current, part);
    const renamed = renamedDirectories.get(joined);
    if (renamed) {
      next.push(renamed);
      changed = true;
    } else {
      next.push(part);
    }
    current = joined;
  }

  return changed ? next.join("/") : specifier;
}

function rewriteComponentsPath(relativePath: string, relativeNames: ReadonlyMap<string, string>) {
  let oldRelative = "";
  const next: string[] = [];

  for (const segment of relativePath.split("/")) {
    oldRelative = oldRelative ? `${oldRelative}/${segment}` : segment;
    next.push(relativeNames.get(oldRelative) ?? segment);
  }

  return next.join("/");
}

function rewriteRootPaths(
  source: string,
  prefixes: readonly string[],
  relativeNames: ReadonlyMap<string, string>,
) {
  let next = source;

  for (const prefix of prefixes) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(${escaped}/)([A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*)`, "g");
    next = next.replace(pattern, (match, lead, relativePath) => {
      const rewritten = rewriteComponentsPath(relativePath, relativeNames);
      return rewritten === relativePath ? match : `${lead}${rewritten}`;
    });
  }

  return next;
}

export function rewriteSource(
  source: string,
  file: string,
  context: RewriteContext,
): string | null {
  const { renamedDirectories, relativeNames, prefixes } = context;
  let next = source;

  next = next.replace(
    /((?:from|import)\s*(?:\(\s*)?['"])(\.[^'"]+)(['"])/g,
    (match, prefix, specifier, suffix) => {
      const rewritten = rewriteSpecifier(specifier, file, renamedDirectories);
      return rewritten === specifier ? match : `${prefix}${rewritten}${suffix}`;
    },
  );

  next = next.replace(/(\]\()(\.[^)\s]+)(\))/g, (match, prefix, specifier, suffix) => {
    const rewritten = rewriteSpecifier(specifier, file, renamedDirectories);
    return rewritten === specifier ? match : `${prefix}${rewritten}${suffix}`;
  });

  next = rewriteRootPaths(next, prefixes, relativeNames);

  return next === source ? null : next;
}
