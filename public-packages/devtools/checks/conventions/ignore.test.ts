import { describe, expect, it } from "vitest";

import { compileIgnore } from "./ignore.ts";

describe("conventions ignore patterns", () => {
  it.each([
    ["src/app/(studio)/[id]/page.tsx", "src/app/(studio)/[id]/page.tsx", true],
    ["src/app/(studio)/[id]/page.tsx", "src/app/(studio)/i/page.tsx", false],
    ["**/*.generated.ts", ".local/.cache/component.generated.ts", true],
    ["**/*.generated.ts", "component.generated.ts", true],
    ["src/**/legacy/**", "src/legacy/.next/file.ts", true],
    ["src/**/legacy/**", "src/app/legacy/file.ts", true],
    ["src/legacy/", "src/legacy/file.ts", true],
    ["src/legacy/", "src/legacy-next/file.ts", false],
    ["src/*/file.ts", "src/folder/nested/file.ts", false],
    ["src/File.ts", "src/file.ts", false],
  ])("matches %s on %s as %s", (pattern, path, expected) => {
    expect(compileIgnore(pattern, "ignore").matches(path)).toBe(expected);
  });

  it.each([
    "",
    "/root/**",
    "C:/file.ts",
    "C:foo",
    "a\\b",
    "foo/../bar",
    "a//b",
    "!src/**",
    "foo/**bar",
    "a/***/b",
    ".",
    null,
  ])("identifies invalid pattern %s", (pattern) =>
    expect(() => compileIgnore(pattern, "conventions.ignore.file-naming[0]")).toThrow(
      "conventions.ignore.file-naming[0]",
    ),
  );
});
