import { describe, expect, it } from "vitest";

import { headingAnchors } from "./heading-anchors.ts";

describe("Markdown heading anchors", () => {
  it("handles duplicate headings and fenced examples with CRLF line endings", () => {
    const source = ["# Release", "~~~md", "# Hidden", "~~~", "# Release"].join("\r\n");
    expect([...headingAnchors(source)]).toEqual(["release", "release-1"]);
  });

  it("includes explicit HTML and Setext heading anchors", () => {
    const source = 'Heading\n=======\n<a id="explicit"></a>\n';
    expect([...headingAnchors(source)]).toEqual(["heading", "explicit"]);
  });
});
