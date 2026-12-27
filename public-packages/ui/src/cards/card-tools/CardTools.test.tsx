// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CardTools } from "./CardTools";

afterEach(cleanup);

const tools = [
  { icon: <svg />, label: "Editor" },
  { href: "/docs", icon: <svg />, label: "Docs" },
];

describe("CardTools", () => {
  it("supports the original props with five decorative tools", () => {
    render(<CardTools className="custom" description="My tools" title="Toolkit" />);
    const card = screen.getByRole("article");
    expect(card.classList.contains("custom")).toBe(true);
    expect(screen.getByText("My tools")).toBeTruthy();
    expect(card.querySelectorAll('[aria-hidden="true"] svg')).toHaveLength(5);
  });

  it("staggers the wave in display order for default and custom tools", () => {
    const { container, rerender } = render(<CardTools title="Toolkit" />);
    const delays = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>('[aria-hidden="true"] > span, li'),
        (tile) => tile.style.animationDelay,
      );
    expect(delays()).toEqual(["0ms", "100ms", "200ms", "300ms", "400ms"]);
    rerender(<CardTools title="Toolkit" tools={tools} />);
    expect(delays()).toEqual(["0ms", "100ms"]);
  });

  it("respects an explicitly empty tool list", () => {
    render(<CardTools title="Toolkit" tools={[]} />);
    expect(screen.getByRole("article").querySelector("svg")).toBeNull();
  });

  it("renders the title, description and one named item per tool", () => {
    render(<CardTools description="Icons lift on hover." title="Toolkit" tools={tools} />);
    expect(screen.getByRole("heading", { name: "Toolkit" })).toBeTruthy();
    expect(screen.getByText("Icons lift on hover.")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Editor" })).toBeTruthy();
  });

  it("makes a linked tool keyboard reachable", () => {
    render(<CardTools title="Toolkit" tools={tools} />);
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link.getAttribute("href")).toBe("/docs");
  });

  it("reports its state as a data attribute", () => {
    const { container } = render(<CardTools state="hover" title="Lifted" tools={tools} />);
    expect(container.querySelector("[data-slot='card-tools']")?.getAttribute("data-state")).toBe(
      "hover",
    );
  });
});
