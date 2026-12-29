import { describe, expect, it } from "vitest";

import { fileBatches } from "./file-batches.ts";

describe("file batches", () => {
  it.each([
    { count: 0, sizes: [] },
    { count: 1, sizes: [1] },
    { count: 100, sizes: [100] },
    { count: 101, sizes: [100, 1] },
    { count: 201, sizes: [100, 100, 1] },
  ])("keeps all $count files in order without changing the input", ({ count, sizes }) => {
    const files = Array.from({ length: count }, (_, index) => `file ${index}.ts`);
    const input = Object.freeze([...files]);
    const batches = [...fileBatches(input)];
    expect(batches.map((batch) => batch.length)).toEqual(sizes);
    expect(batches.flat()).toEqual(files);
    expect(input).toEqual(files);
  });
});
