// @vitest-environment jsdom

import type { ReactNode } from "react";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BoardLayout from "@/app/(studio-internal)/studio/trello/boards/[boardId]/layout";
import BoardPage from "@/app/(studio-internal)/studio/trello/boards/[boardId]/page";

const mocks = vi.hoisted(() => ({ cards: vi.fn(), lists: vi.fn(), open: vi.fn() }));
vi.mock(import("@/lib/boards/get-board-access"), () => ({
  boardLists: mocks.lists,
  openBoard: mocks.open,
}));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("@/actions/trello/board"), () => ({ updateBoard: vi.fn() }) as any);
vi.mock(
  import("@internal/trello/pages"),
  () =>
    ({
      TrelloBoardWorkspace: ({
        board,
        children,
      }: {
        board: { name: string };
        children: ReactNode;
      }) => (
        <>
          <h1>{board.name}</h1>
          {children}
        </>
      ),
    }) as any,
);

const boardId = "a".repeat(24);
const params = Promise.resolve({ boardId });

describe("Trello board route", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.open.mockResolvedValue({
      board: { id: boardId, name: "Roadmap" },
      ok: true,
      service: { getCardsOnBoard: mocks.cards },
    });
    mocks.cards.mockResolvedValue({ data: [], success: true });
    mocks.lists.mockResolvedValue([]);
  });
  afterEach(cleanup);

  it("sends a missing board to the existing not-found response", async () => {
    mocks.open.mockResolvedValue(null);
    await expect(BoardLayout({ children: null, params })).rejects.toThrow("404");
    await expect(BoardPage({ params })).rejects.toThrow("404");
    expect(mocks.cards).not.toHaveBeenCalled();
    expect(mocks.lists).not.toHaveBeenCalled();
  });

  it.each(["access", "cards", "lists"])(
    "gives a failed %s read one full recovery state",
    async (kind) => {
      if (kind === "access") mocks.open.mockResolvedValue({ ok: false });
      if (kind === "cards") mocks.cards.mockResolvedValue({ success: false });
      if (kind === "lists") mocks.lists.mockResolvedValue(null);

      const { container } = render(await BoardLayout({ children: null, params }));
      const heading = screen.getByRole("heading", { level: 1, name: "Could not load this board" });
      expect(screen.getByRole("alert").contains(heading)).toBe(true);
      expect(heading.closest('[data-page-state="page"]')).not.toBeNull();
      expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe(
        `/studio/trello/boards/${boardId}`,
      );
      expect(screen.getByRole("link", { name: "All boards" }).getAttribute("href")).toBe(
        "/studio/trello",
      );
      expect(container.querySelector("#admin-content")).toBeNull();
    },
  );

  it("keeps the successful board and its nested card region", async () => {
    render(await BoardLayout({ children: <h2>Card details</h2>, params }));
    const heading = screen.getByRole("heading", { level: 1, name: "Roadmap" });
    expect(heading.closest("#admin-content")?.className).toContain("max-w-[90rem]");
    expect(screen.getByRole("heading", { level: 2, name: "Card details" })).toBeTruthy();
  });
});
