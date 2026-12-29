import { describe, expect, it } from "vitest";

import { parse } from "@babel/parser";

import { collectReferences, parseModule } from "./references.ts";

describe("conventions module references", () => {
  it.each([false, true])(
    "collects specifiers only with import expressions set to %s",
    (createImportExpressions) => {
      const source = `import './side-effect';
import type { Foo } from "./type";
export { Foo as Bar } from "./re-export";
export * as api from "./namespace";
type Item = import("./shape").Item;
const load = import("./async");
const ok = require("./common");
function fake(require: (str: string) => unknown) {
  return require("./shadowed");
}
function alsoFake() {
  require("./hoisted");
  var require = () => null;
}
const label = "./common";
const copy = { path: "./side-effect" };
// import "./comment";
const remote = import("./icon.svg?raw");
const computed = import("./" + label);`;
      const program = parse(source, {
        createImportExpressions,
        plugins: ["typescript"],
        sourceType: "module",
      }).program;
      const { references, dynamic } = collectReferences(program, "src/main.ts", source);
      expect(references.map((ref) => [ref.kind, ref.specifier])).toEqual([
        ["import", "./side-effect"],
        ["type-import", "./type"],
        ["export", "./re-export"],
        ["export", "./namespace"],
        ["type-import", "./shape"],
        ["dynamic-import", "./async"],
        ["require", "./common"],
        ["dynamic-import", "./icon.svg?raw"],
      ]);
      expect(references[0]).toMatchObject({ column: 8, file: "src/main.ts", line: 1, quote: "'" });
      expect(references.map(({ start, end }) => source.slice(start + 1, end - 1))).toEqual(
        references.map(({ specifier }) => specifier),
      );
      expect(dynamic).toEqual(['"./" + label']);
    },
  );

  it("recognizes a TypeScript import-equals dependency", () => {
    const source = 'import client = require("./client");';
    expect(
      collectReferences(parseModule(source, "client.ts"), "client.ts", source).references,
    ).toMatchObject([{ kind: "require", specifier: "./client" }]);
  });
});
