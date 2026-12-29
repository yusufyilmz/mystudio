// @vitest-environment jsdom

import { ReadableStream } from "node:stream/web";
import { renderToReadableStream } from "react-dom/server";

import { within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  admin: vi.fn(),
  config: vi.fn(),
  list: vi.fn(),
  locale: vi.fn(),
}));
vi.mock(import("@internal/lib/services/managed-portfolios"), () => ({
  requirePortfolioAdmin: mocks.admin,
}));
vi.mock(import("@/lib/boards/get-config"), () => ({ trelloConfig: mocks.config }));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({ getInterfaceLocale: mocks.locale }));
vi.mock(
  import("@internal/trello/service"),
  () =>
    ({
      TrelloService: class {
        boardService = { getBoards: mocks.list };
      },
    }) as any,
);

import CreateTrelloBoardPage from "@/app/(studio-internal)/studio/trello/new/page";
import TrelloBoardsPage from "@/app/(studio-internal)/studio/trello/page";

async function pageHtml() {
  const stream = await renderToReadableStream(await TrelloBoardsPage());
  await stream.allReady;
  return new Response(stream).text();
}
function query(html: string) {
  const container = document.createElement("div");
  container.append(document.createRange().createContextualFragment(html));
  return within(container);
}

describe("Admin Trello directory", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal("ReadableStream", ReadableStream);
    mocks.admin.mockResolvedValue({});
    mocks.config.mockReturnValue({});
    mocks.locale.mockResolvedValue("en");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("refuses access before checking configuration or loading boards", async () => {
    mocks.admin.mockRejectedValue(new Error("Forbidden"));
    await expect(TrelloBoardsPage()).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
    expect(mocks.config).not.toHaveBeenCalled();
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it("omits board actions when no connection is available", async () => {
    mocks.config.mockReturnValue(null);
    const view = query(await pageHtml());
    expect(view.getByRole("heading", { level: 1, name: "Trello boards" })).toBeTruthy();
    expect(view.getByRole("heading", { level: 2, name: "Trello is not connected" })).toBeTruthy();
    expect(view.queryByRole("link", { name: "Create board" })).toBeNull();
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it("distinguishes a failed lookup from an empty directory", async () => {
    mocks.list.mockResolvedValue({ success: false });
    const view = query(await pageHtml());
    expect(view.getByRole("heading", { level: 1, name: "Trello boards" })).toBeTruthy();
    expect(view.getByRole("alert").closest('[data-page-state="panel"]')).not.toBeNull();
    expect(
      view.getByRole("heading", { level: 2, name: "Could not load Trello boards" }),
    ).toBeTruthy();
    expect(view.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe(
      "/studio/trello",
    );
    expect(view.getByRole("link", { name: "Create board" }).getAttribute("href")).toBe(
      "/studio/trello/new",
    );
    expect(view.queryByRole("heading", { name: "No open boards" })).toBeNull();
  });
  it("uses the directory empty state for zero open boards", async () => {
    mocks.list.mockResolvedValue({ data: [], success: true });
    const view = query(await pageHtml());
    expect(view.getByRole("heading", { name: "No open boards" })).toBeTruthy();
    expect(view.queryByRole("alert")).toBeNull();
    expect(view.getAllByRole("link", { name: "Create board" })).toHaveLength(2);
  });
  it("keeps the creation banner and return link when disconnected", async () => {
    mocks.config.mockReturnValue(null);
    const stream = await renderToReadableStream(await CreateTrelloBoardPage());
    await stream.allReady;
    const view = query(await new Response(stream).text());
    expect(view.getByRole("heading", { level: 1, name: "Create a Trello board" })).toBeTruthy();
    expect(view.getByRole("heading", { level: 2, name: "Trello is not connected" })).toBeTruthy();
    expect(view.getByRole("link", { name: "All boards" }).getAttribute("href")).toBe(
      "/studio/trello",
    );
  });
  it("binds only currently open boards to Studio routes with localized activity", async () => {
    mocks.locale.mockResolvedValue("tr");
    const id = "a".repeat(24);
    const board = {
      closed: false,
      dateLastActivity: "2026-04-04T00:00:00.000Z",
      desc: "Plans",
      id,
      name: "Atlas",
      shortLink: "Atlas100",
    };
    mocks.list.mockResolvedValue({
      data: [board, { ...board, closed: true, id: "b".repeat(24), name: "Archived" }],
      success: true,
    });
    const html = await pageHtml();
    expect(html).toContain(`/studio/trello/boards/${id}`);
    expect(html).toContain("https://trello.com/b/Atlas100");
    expect(html).not.toContain("Archived");
    expect(html).toContain("Son etkinlik");
  });
});
