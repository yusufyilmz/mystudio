import {
  type CanvasLayer,
  type CatalogData,
  generateSelection,
  type VariableReader,
} from "../core/tsx-capture.ts";

type EditorPage = {
  selection: readonly CanvasLayer[];
  on?(event: "nodechange", callback: () => void): void;
};

type PluginHost = {
  fileKey?: string;
  currentPage: EditorPage;
  root: { setRelaunchData(data: Record<string, string>): void };
  ui: {
    postMessage(data: unknown): void;
    onmessage: ((msg: unknown, props: { origin: string }) => void) | undefined;
  };
  variables: VariableReader;
  on(event: "selectionchange" | "currentpagechange", callback: () => void): void;
};

export function mount(api: PluginHost, catalog: CatalogData, command: string) {
  api.root.setRelaunchData({ [command]: "Generate TSX from selection" });
  let revision = 0;
  let channel = "";
  const watched = new WeakSet<EditorPage>();
  const send = (message: object) => api.ui.postMessage({ ...message, channel });
  function refresh() {
    revision++;
    const nodes = api.currentPage.selection;
    const label = nodes.length > 1 ? `${nodes.length} layers` : nodes[0]?.name || "";
    send({ count: nodes.length, label, type: "selection", version: catalog.version });
  }
  function watchPage() {
    const page = api.currentPage;
    if (watched.has(page)) return;
    page.on?.("nodechange", () => {
      if (page === api.currentPage && channel) refresh();
    });
    watched.add(page);
  }
  watchPage();
  api.on("selectionchange", refresh);
  api.on("currentpagechange", () => {
    watchPage();
    if (channel) refresh();
  });
  api.ui.onmessage = async (message: unknown) => {
    if (!message || typeof message !== "object" || !("type" in message)) return;
    if (message.type === "ready") {
      if (!("channel" in message) || typeof message.channel !== "string" || !message.channel)
        return;
      channel = message.channel;
      return refresh();
    }
    if (
      message.type !== "generate" ||
      !("channel" in message) ||
      message.channel !== channel ||
      !channel
    )
      return;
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
      let fileKey: string | undefined;
      try {
        fileKey = api.fileKey;
      } catch {
        // Public editor hosts may withhold file identity.
      }
      const result = await generateSelection(
        selection,
        catalog,
        api.variables,
        message.name,
        (n) => {
          if (revision !== current) throw new Error("Selection changed.");
          send({ count: n, type: "progress" });
        },
        fileKey,
      );
      if (revision !== current) return;
      send({ type: "result", ...result });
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
