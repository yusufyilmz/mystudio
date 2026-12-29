import fs from "node:fs";
import path from "node:path";

import { headingAnchors } from "./heading-anchors.ts";
import { extractLinks, type LinkOccurrence } from "./parse-links.ts";

export { extractLinkDestinations, type LinkDestination } from "./parse-links.ts";
export { extractLinks, headingAnchors };

export interface DocIssue {
  file: string;
  line?: number;
  message: string;
  rule: string;
  severity: "error" | "warn";
  url?: string;
}

function isWithin(root: string, file: string): boolean {
  const relative = path.relative(root, file);
  return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}
function decodeLocalUrl(url: string): { fragment: string; pathname: string } | undefined {
  try {
    const hash = url.indexOf("#");
    return {
      fragment: hash < 0 ? "" : decodeURIComponent(url.slice(hash + 1)),
      pathname: decodeURIComponent(
        (hash < 0 ? url : url.slice(0, hash)).split("?")[0] ?? "",
      ).replace(/\\([()[\] ])/g, "$1"),
    };
  } catch {
    return undefined;
  }
}

function anchorIssue(
  real: string,
  fragment: string,
  cache: Map<string, Set<string>>,
): string | undefined {
  if (!fragment || !/\.(md|mdx|skill)$/i.test(real) || !fs.statSync(real).isFile())
    return undefined;
  if (!cache.has(real)) cache.set(real, headingAnchors(fs.readFileSync(real, "utf8")));
  if (cache.get(real)?.has(fragment)) return undefined;
  return `Heading/HTML anchor #${fragment} does not exist`;
}

function localTarget(root: string, file: string, pathname: string): string {
  if (!pathname) return file;
  return pathname.startsWith("/")
    ? path.resolve(root, `.${pathname}`)
    : path.resolve(path.dirname(file), pathname);
}

/** Resolve a local link with an explicit path, whether or not its target exists. */
export function resolveLocalLinkPath(root: string, file: string, url: string): string | undefined {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return undefined;
  const decoded = decodeLocalUrl(url);
  return decoded?.pathname ? localTarget(root, file, decoded.pathname) : undefined;
}

/** An unchanged guide can lose a link when a target is removed or a heading changes. */
export function affectedLinkSources(files: string[], root: string, targets: string[]): string[] {
  const changed = new Set(targets.map((target) => path.resolve(root, target)));
  return files.filter((file) =>
    extractLinks(fs.readFileSync(file, "utf8")).some(({ url }) => {
      const target = resolveLocalLinkPath(root, file, url);
      return target !== undefined && changed.has(target);
    }),
  );
}

function localLinkMessage(
  link: LinkOccurrence,
  file: string,
  root: string,
  cache: Map<string, Set<string>>,
): string | undefined {
  if (link.url.startsWith("reference:")) return "Reference definition is missing";
  if (/^(?:https?:|mailto:|tel:|data:|\/\/)/i.test(link.url)) return undefined;
  if (/^[a-z][a-z0-9+.-]*:/i.test(link.url)) return "Unsupported local-link scheme";
  if (/[{}]/.test(link.url)) return undefined;
  const decoded = decodeLocalUrl(link.url);
  if (!decoded) return "Invalid URL encoding";
  const target = localTarget(root, file, decoded.pathname);
  if (!isWithin(root, target)) return "Target escapes --root";
  if (!fs.existsSync(target)) return "Target does not exist";
  const real = fs.realpathSync(target);
  if (!isWithin(root, real)) return "Symlink target escapes --root";
  return anchorIssue(real, decoded.fragment, cache);
}

/** No HTTP requests. Checks local files, images, references and heading-only links. */
export function validateLocalLinks(
  files: string[],
  rootDir: string,
  overrides: ReadonlyMap<string, string> = new Map(),
): DocIssue[] {
  const issues: DocIssue[] = [];
  const cache = new Map<string, Set<string>>();
  const root = fs.realpathSync(rootDir);
  for (const [file, content] of overrides) cache.set(file, headingAnchors(content));
  for (const file of files) {
    const content = overrides.get(file) ?? fs.readFileSync(file, "utf8");
    for (const link of extractLinks(content)) {
      const message = localLinkMessage(link, file, root, cache);
      if (!message) continue;
      issues.push({
        file: path.relative(root, file).split(path.sep).join("/"),
        line: content.slice(0, link.index).split("\n").length,
        message: `${link.url}: ${message}`,
        rule: "local-link",
        severity: "error",
        url: link.url,
      });
    }
  }
  return issues;
}
