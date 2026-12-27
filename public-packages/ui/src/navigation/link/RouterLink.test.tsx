// @vitest-environment jsdom

import type { ComponentProps } from "react";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HoverPrefetchLink, PreloadLink, RouterLink } from "./index";

vi.mock(
  import("next/link"),
  () =>
    ({
      default: ({ prefetch, ...props }: ComponentProps<"a"> & { prefetch?: boolean }) => (
        <a {...props} data-prefetch={String(prefetch)} />
      ),
    }) as any,
);

describe("Studio links", () => {
  afterEach(cleanup);
  it.each([RouterLink, PreloadLink, HoverPrefetchLink])(
    "keeps browser destinations native",
    (Component) => {
      for (const props of [
        { href: "/api/test" },
        { href: "#section" },
        { href: "https://example.com" },
        { download: true, href: "/doc" },
        { href: "/page", target: "_blank" },
      ]) {
        const view = render(<Component {...props}>Open</Component>);
        expect(screen.getByRole("link").hasAttribute("data-prefetch")).toBe(false);
        view.unmount();
      }
    },
  );
  it("preloads likely destinations", () => {
    render(<PreloadLink href="/studio">Home</PreloadLink>);
    expect(screen.getByRole("link").getAttribute("data-prefetch")).toBe("true");
  });
  it.each(["focus", "pointerEnter"] as const)("waits for %s", (event) => {
    const handler = vi.fn();
    render(
      <HoverPrefetchLink href="/studio" onFocus={handler} onPointerEnter={handler}>
        Home
      </HoverPrefetchLink>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("data-prefetch")).toBe("false");
    fireEvent[event](link);
    expect(handler).toHaveBeenCalledOnce();
    expect(link.getAttribute("data-prefetch")).toBe("true");
  });
});
