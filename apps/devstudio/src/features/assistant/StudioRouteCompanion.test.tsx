// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { StudioRouteCompanion } from "./StudioRouteCompanion";

const pathname = vi.hoisted(() => vi.fn<() => string>());
vi.mock(import("next/navigation"), () => ({ usePathname: pathname }));
vi.mock(
  import("@internal/assistant/companion/ui"),
  () =>
    ({
      StudioCompanion: ({
        origin,
        paused,
        linkAs,
      }: {
        origin: string;
        paused: boolean;
        linkAs?: unknown;
      }) => (
        <span data-panel={!!linkAs} data-paused={paused}>
          {origin}
        </span>
      ),
    }) as any,
);

describe("Studio route companion", () => {
  afterEach(cleanup);

  it("updates the return path and pauses bubbles only in the site workspace", () => {
    pathname.mockReturnValue("/studio");
    const { rerender } = render(<StudioRouteCompanion locale="en" />);
    for (const [path, paused] of [
      ["/studio/sites", true],
      ["/studio/sites/olive/pages/home", true],
      ["/studio/jobs", false],
    ] as const) {
      pathname.mockReturnValue(path);
      rerender(<StudioRouteCompanion locale="en" />);
      expect(screen.getByText(path).dataset.panel).toBe(String(!path.endsWith("/pages/home")));
      expect(screen.getByText(path).dataset.paused).toBe(String(paused));
    }
  });

  it("floats outside the page's main, so its notices are not page content", () => {
    pathname.mockReturnValue("/studio");
    render(
      <main>
        <StudioRouteCompanion locale="en" />
      </main>,
    );
    expect(screen.getByRole("main").textContent).toBe("");
    expect(screen.getByText("/studio")).toBeDefined();
  });

  it.each(["/studio/chat", "/studio/sites/olive/pages/home/preview", "/studio/olive/edit"])(
    "keeps the shared launcher out of %s",
    (path) => {
      pathname.mockReturnValue(path);
      const { container } = render(<StudioRouteCompanion locale="en" />);
      expect(container.firstChild).toBeNull();
    },
  );
});
