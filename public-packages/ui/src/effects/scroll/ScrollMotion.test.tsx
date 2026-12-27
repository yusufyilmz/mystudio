// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fakeScrollBox } from "../../hooks/scroll/testing";
import { ScrollMotion } from "./ScrollMotion";

describe("ScrollMotion", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("staggers direct children and resolves duplicate and conflicting entrances once", () => {
    const { container, rerender } = render(
      <ScrollMotion variant={["sweep", "reveal", "staggered", "sweep"]}>
        <p>One</p>
        <p>Two</p>
      </ScrollMotion>,
    );
    const reveals = container.querySelectorAll<HTMLElement>("[data-reveal]");
    expect(reveals).toHaveLength(2);
    expect(reveals[1]?.dataset.reveal).toBe("sweep");
    expect(reveals[1]?.style.getPropertyValue("--stagger-index")).toBe("1");
    rerender(<ScrollMotion variant={[]}>Still</ScrollMotion>);
    expect(container.querySelector("[data-reveal],[data-parallax],[hidden]")).toBeNull();
  });

  it("bounds stagger delay on long lists and ignores index for plain reveals", () => {
    const { rerender } = render(
      <ScrollMotion index={99} variant="staggered">
        Last
      </ScrollMotion>,
    );
    const host = screen.getByText("Last");
    expect(host.style.getPropertyValue("--stagger-index")).toBe("5");
    rerender(
      <ScrollMotion index={99} variant="reveal">
        Last
      </ScrollMotion>,
    );
    expect(host.style.getPropertyValue("--stagger-index")).toBe("0");
  });

  it("staggers a sweep by the supplied index", () => {
    render(
      <ScrollMotion index={2} variant={["staggered", "sweep"]}>
        Work
      </ScrollMotion>,
    );
    const host = screen.getByText("Work");
    expect(host.getAttribute("data-reveal")).toBe("sweep");
    expect(host.style.getPropertyValue("--stagger-index")).toBe("2");
  });

  it("stays hidden below the fold until scrolled to", () => {
    let top = 500;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.dataset.reveal ? new DOMRect(0, top, 300, 100) : new DOMRect(0, 0, 300, 200);
    });
    const { container } = render(
      <div style={{ overflowY: "auto" }}>
        <ScrollMotion variant="reveal">Work</ScrollMotion>
      </div>,
    );
    const host = screen.getByText("Work");
    expect(host.dataset.seen).toBe("false");
    top = 50;
    fakeScrollBox(container.firstElementChild as HTMLElement)(450);
    expect(host.dataset.seen).toBeUndefined();
  });

  it("can reveal once while the inner layer keeps scrolling in its own box", () => {
    const tree = (reveal: boolean) => (
      <div style={{ overflowY: "auto" }}>
        <ScrollMotion
          data-testid="host"
          index={2}
          variant={reveal ? ["sweep", "staggered", "parallax"] : "parallax"}
        >
          Work
        </ScrollMotion>
      </div>
    );
    const { container, rerender } = render(tree(false));
    const host = screen.getByTestId("host");
    const box = container.firstElementChild as HTMLElement;
    const move = fakeScrollBox(box);
    let top = 300;
    vi.spyOn(host, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, top, 300, 100));
    rerender(tree(true));
    expect(host.dataset.reveal).toBe("sweep");
    expect(host.dataset.seen).toBe("false");
    expect(host.style.getPropertyValue("--stagger-index")).toBe("2");
    expect(screen.getByText("Work").hasAttribute("data-parallax")).toBe(true);
    top = -20;
    move(320);
    expect(host.dataset.seen).toBeUndefined();
    expect(host.style.getPropertyValue("--scroll-top")).toBe("20");
    top = -75;
    move(375);
    expect(host.style.getPropertyValue("--scroll-top")).toBe("75");
    top = 300;
    move(0);
    expect(host.dataset.seen).toBeUndefined();
  });

  it("supports reveal alone and clears hidden state when disabled", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 2000, 300, 100),
    );
    const { rerender } = render(<ScrollMotion variant="reveal">Read</ScrollMotion>);
    const host = screen.getByText("Read");
    expect(host.dataset.reveal).toBe("rise");
    expect(host.dataset.seen).toBe("false");
    rerender(<ScrollMotion>Read</ScrollMotion>);
    fireEvent.scroll(window);
    expect(host.dataset.seen).toBeUndefined();
    expect(host.dataset.reveal).toBeUndefined();
    expect(host.children).toHaveLength(0);
  });
});
