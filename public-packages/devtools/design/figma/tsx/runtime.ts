import { type CanvasLayer, type CatalogData, collect, type VariableReader } from "./capture.ts";
import { generate } from "./generate.ts";

type PluginHost = {
  currentPage: { selection: readonly CanvasLayer[] };
  root: { setRelaunchData(data: Record<string, string>): void };
  ui: {
    postMessage(data: unknown): void;
    onmessage: ((msg: unknown, props: { origin: string }) => void) | undefined;
  };
  variables: VariableReader;
  on(event: "selectionchange", callback: () => void): void;
};

export function mount(api: PluginHost, catalog: CatalogData, command: string) {
  api.root.setRelaunchData({ [command]: "Generate TSX from selection" });
  let revision = 0;
  const send = (message: unknown) => api.ui.postMessage(message);
  function refresh() {
    revision++;
    const nodes = api.currentPage.selection;
    const label = nodes.length > 1 ? `${nodes.length} layers` : nodes[0]?.name || "";
    send({ count: nodes.length, label, type: "selection", version: catalog.version });
  }
  api.on("selectionchange", refresh);
  api.ui.onmessage = async (message: unknown) => {
    if (!message || typeof message !== "object" || !("type" in message)) return;
    if (message.type === "ready") return refresh();
    if (message.type !== "generate") return;
    const current = ++revision;
    const selection = api.currentPage.selection;
    try {
      if (!selection.length || selection.length > 50)
        throw new Error("Select between 1 and 50 visible layers.");
      if (
        !("name" in message) ||
        typeof message.name !== "string" ||
        !/^[A-Z][A-Za-z0-9_]{0,79}$/.test(message.name)
      )
        throw new Error("Enter a PascalCase component name.");
      const { nodes, tokens, count, warnings } = await collect(
        selection,
        catalog,
        api.variables,
        (n) => {
          if (revision !== current) throw new Error("Selection changed.");
          send({ count: n, type: "progress" });
        },
      );
      if (revision !== current) return;
      const result = generate(nodes, catalog.library, message.name);
      send({
        type: "result",
        ...result,
        count,
        tokens,
        warnings: [...warnings, ...result.warnings],
      });
    } catch (error) {
      if (current === revision)
        send({
          message:
            error instanceof Error
              ? error.message
              : "Could not read the selection. Try a smaller frame.",
          type: "error",
        });
    }
  };
}
