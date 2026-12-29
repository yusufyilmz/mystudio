import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import { describe, expect, it } from "vitest";

import { pluginSource } from "./bundle.ts";

describe("Figma TSX bundle", () => {
  it("supports reload, checks inputs, discards stale runs and sends the generated TSX", async () => {
    const messages: unknown[] = [];
    const ui = {
      onmessage: async (_input: unknown) => {},
      postMessage: (message: unknown) => messages.push(message),
    };
    let change = () => {};
    const figma = {
      currentPage: { selection: [] as unknown[] },
      on: (_event: string, callback: () => void) => {
        change = callback;
      },
      root: { setRelaunchData: () => {} },
      showUI: () => {},
      ui,
      variables: {},
    };
    runInNewContext(pluginSource({ library: {}, tokens: {}, version: "7" }).js, {
      __html__: "",
      figma,
      setTimeout,
    });
    await ui.onmessage({ type: "ready" });
    expect(messages.pop()).toMatchObject({ count: 0, type: "selection" });
    await ui.onmessage({ name: "Panel", type: "generate" });
    expect(messages.pop()).toMatchObject({ type: "error" });
    figma.currentPage.selection = [
      { characters: "Hello", id: "1", name: "Heading", type: "TEXT", visible: true },
    ];
    change();
    await ui.onmessage({ name: "Panel", type: "generate" });
    expect(messages.pop()).toMatchObject({
      code: expect.stringContaining("Hello"),
      type: "result",
    });
    const pending = ui.onmessage({ name: "Panel", type: "generate" });
    change();
    await pending;
    expect(messages.pop()).toMatchObject({ type: "selection" });
  });
  it("keeps the local panel, download and selection contract working", () => {
    const manifest = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
    expect(manifest.name).toBe("@mystudio/figma-to-tsx");
    execFileSync(process.execPath, ["--test", "panel.test.cjs"], { cwd: import.meta.dirname });
  });
});
