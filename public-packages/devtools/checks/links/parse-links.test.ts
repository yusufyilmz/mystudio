import { describe, expect, it } from "vitest";

import { extractLinkDestinations, extractLinks } from "./parse-links.ts";

const source = [
  "# Release",
  "[balanced](https://example.invalid/a(b))",
  "~~~md",
  "# Hidden",
  "[hidden](no.md)",
  "~~~",
  "",
  '[guide](<API%20Guide.md#intro> "doc")',
  "[unique][one]",
  "[ambiguous][two]",
  "",
  "[one]: docs/intro.md",
  "[two]: first.md",
  "[two]: second.md",
  "# Release",
  "",
].join("\r\n");

describe("Markdown links", () => {
  it("preserves occurrence indices across CRLF lines and code fences", () => {
    expect(extractLinks(source)).toEqual([
      { index: 11, url: "https://example.invalid/a(b)" },
      { index: 94, url: "API%20Guide.md#intro" },
      { index: 133, url: "docs/intro.md" },
      { index: 148, url: "second.md" },
      { index: 141, url: "docs/intro.md" },
      { index: 159, url: "second.md" },
    ]);
  });

  it("returns exact destination spans and leaves duplicate definitions ineligible for edits", () => {
    const destinations = extractLinkDestinations(source);
    expect(destinations.map(({ index, start, end }) => [index, start, end])).toEqual([
      [11, 22, 50],
      [94, 103, 123],
      [168, 175, 188],
    ]);
    expect(destinations.map(({ start, end }) => source.slice(start, end))).toEqual([
      "https://example.invalid/a(b)",
      "API%20Guide.md#intro",
      "docs/intro.md",
    ]);
    expect(destinations.map(({ url }) => url)).toEqual(
      destinations.map(({ start, end }) => source.slice(start, end)),
    );
  });
});
