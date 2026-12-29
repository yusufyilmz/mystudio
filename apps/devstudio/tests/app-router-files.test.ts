import { readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "../../..");
const routeEntry =
  /^(?:page|layout|template|loading|error|global-error|not-found|global-not-found|default|forbidden|unauthorized|route)\.[jt]sx?$/;
const metadata = [
  /^favicon\.ico$/,
  /^icon\d*\.(?:ico|jpe?g|png|svg|[jt]sx?)$/,
  /^apple-icon\d*\.(?:jpe?g|png|[jt]sx?)$/,
  /^(?:opengraph|twitter)-image\d*\.(?:(?:jpe?g|png|gif)(?:\.alt\.txt)?|[jt]sx?)$/,
  /^sitemap\.(?:xml|[jt]s)$/,
  /^robots\.(?:txt|[jt]s)$/,
  /^manifest\.(?:json|webmanifest|[jt]s)$/,
];

function isRouteFile(name: string) {
  return routeEntry.test(name) || metadata.some((pattern) => pattern.test(name));
}

describe("Next.js app trees", () => {
  it.each(["devstudio", "devportfolio"])("keeps only Next.js files in %s/src/app", (app) => {
    const files = readdirSync(path.join(root, `apps/${app}/src/app`), {
      recursive: true,
      withFileTypes: true,
    });
    const unexpected = files
      .filter((entry) => !entry.isDirectory() && !isRouteFile(entry.name))
      .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)))
      .sort();

    expect(files.some((entry) => entry.isFile())).toBe(true);
    expect(unexpected).toEqual([]);
  });

  it.each([
    "page.tsx",
    "default.tsx",
    "route.tsx",
    "global-not-found.tsx",
    "icon2.png",
    "robots.ts",
    "opengraph-image.png.alt.txt",
  ])("allows the complete Next.js filename %s", (name) => expect(isRouteFile(name)).toBe(true));

  it.each([
    "page.test.tsx",
    "route.test.ts.snap",
    "actions.ts",
    "index.ts",
    "layout.stories.tsx",
    "fixture.json",
    "styles.css",
    "icon.test.png",
  ])("rejects non-entry filename %s", (name) => expect(isRouteFile(name)).toBe(false));
});
