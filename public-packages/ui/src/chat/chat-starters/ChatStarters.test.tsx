// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type ChatStarterOption, ChatStarters } from "./ChatStarters";

const starters: readonly ChatStarterOption[] = [
  {
    detail: "Find the right words.",
    icon: "pen",
    prompt: "Refine my summary",
    title: "Refine my summary",
  },
  {
    detail: "Make the work shine.",
    icon: "lines",
    prompt: "Polish project copy",
    title: "Polish project copy",
  },
];

describe("ChatStarters", () => {
  afterEach(cleanup);

  it("labels the starters for the studio context", () => {
    render(<ChatStarters starters={starters} />);
    expect(screen.getByRole("heading", { name: "Or try a starter" })).toBeTruthy();
    expect(
      screen.getAllByRole("button").map((button) => button.getAttribute("data-material")),
    ).toEqual(["translucent", "glass"]);
  });

  it("labels the questions for the portfolio context", () => {
    render(<ChatStarters context="portfolio" starters={starters} />);
    expect(screen.getByRole("heading", { name: "Or try a question" })).toBeTruthy();
  });

  it("passes the chosen prompt to onPick", () => {
    const onPick = vi.fn();
    render(<ChatStarters onPick={onPick} starters={starters} />);
    fireEvent.click(screen.getByRole("button", { name: /Polish project copy/ }));
    expect(onPick).toHaveBeenCalledWith("Polish project copy");
  });

  it("marks the starter that matches the composer value as pressed", () => {
    render(<ChatStarters starters={starters} value="Refine my summary" />);
    const pressed = screen.getByRole("button", { name: /Refine my summary/ });
    expect(pressed.getAttribute("aria-pressed")).toBe("true");
    expect(
      screen.getByRole("button", { name: /Polish project copy/ }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("uses the shared shadow levels on the starter buttons without elevating the group", () => {
    render(<ChatStarters starters={starters} value="Refine my summary" />);

    expect(screen.getByRole("region").className).not.toContain("shadow-");
    const selected = screen.getByRole("button", { name: /Refine my summary/ });
    const idle = screen.getByRole("button", { name: /Polish project copy/ });
    expect(selected.classList.contains("shadow-md")).toBe(true);
    expect(idle.classList.contains("shadow-sm")).toBe(true);
    expect(idle.classList.contains("enabled:hover:shadow-md")).toBe(true);
    expect(idle.classList.contains("enabled:active:shadow-xs")).toBe(true);
  });

  it("renders nothing without starters", () => {
    const { container } = render(<ChatStarters starters={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("sets the label at 11px", () => {
    render(<ChatStarters starters={starters} />);
    expect(screen.getByRole("heading").className).toContain("text-[11px]");
  });
});
