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
      on: (event: string, callback: () => void) => {
        if (event === "selectionchange") change = callback;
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
    await ui.onmessage({ channel: "panel", type: "ready" });
    expect(messages.pop()).toMatchObject({ channel: "panel", count: 0, type: "selection" });
    await ui.onmessage({ channel: "stale-panel", name: "Panel", type: "generate" });
    expect(messages).toHaveLength(0);
    await ui.onmessage({ channel: "panel", name: "Panel", type: "generate" });
    expect(messages.pop()).toMatchObject({ type: "error" });
    figma.currentPage.selection = [
      { characters: "Hello", id: "1", name: "Heading", type: "TEXT", visible: true },
    ];
    change();
    await ui.onmessage({ channel: "panel", name: "Panel", type: "generate" });
    expect(messages.pop()).toMatchObject({
      code: expect.stringContaining("Hello"),
      type: "result",
    });
    const pending = ui.onmessage({ channel: "panel", name: "Panel", type: "generate" });
    change();
    await pending;
    expect(messages.pop()).toMatchObject({ type: "selection" });
  });
  it("discards stale TSX when the active page changes without a new selection", async () => {
    const messages: unknown[] = [];
    const ui = {
      onmessage: async (_input: unknown) => {},
      postMessage: (message: unknown) => messages.push(message),
    };
    const title = {
      characters: "Before edit",
      id: "1:1",
      name: "Title",
      type: "TEXT",
      visible: true,
    };
    let nodeChanged = () => {};
    runInNewContext(pluginSource({ library: {}, tokens: {}, version: "7" }).js, {
      __html__: "",
      figma: {
        currentPage: {
          on: (_event: string, callback: () => void) => {
            nodeChanged = callback;
          },
          selection: [title],
        },
        on() {},
        root: { setRelaunchData() {} },
        showUI() {},
        ui,
        variables: {},
      },
      setTimeout,
    });
    await ui.onmessage({ channel: "panel", type: "ready" });
    const pending = ui.onmessage({ channel: "panel", name: "Preview", type: "generate" });
    await Promise.resolve();
    title.characters = "After edit";
    nodeChanged();
    await pending;
    expect(messages).not.toContainEqual(expect.objectContaining({ type: "result" }));
    expect(messages.at(-1)).toMatchObject({ count: 1, type: "selection" });
    await ui.onmessage({ channel: "panel", name: "Preview", type: "generate" });
    expect(messages.at(-1)).toMatchObject({
      code: expect.stringContaining("After edit"),
      type: "result",
    });
  });
  it("keeps the local panel, download and selection contract working", () => {
    const manifest = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
    expect(manifest.name).toBe("@mystudio/figma-to-tsx");
    execFileSync(process.execPath, ["--test", "panel.test.cjs"], { cwd: import.meta.dirname });
  });
});
