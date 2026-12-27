// @vitest-environment jsdom

import { useState } from "react";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ToggleGroup, type ToggleGroupOption } from "./index";

const options: ToggleGroupOption[] = [
  { label: "All", value: "all" },
  { label: "Drafts", value: "drafts" },
  { disabled: true, label: "Published", value: "published" },
];

function Controlled() {
  const [value, setValue] = useState("all");
  return (
    <>
      <ToggleGroup
        aria-label="Show"
        onValueChange={setValue}
        options={options}
        type="required"
        value={value}
      />
      <output>{value}</output>
    </>
  );
}

describe("ToggleGroup", () => {
  afterEach(cleanup);
  it("names the group and selects the default option", () => {
    render(
      <ToggleGroup aria-label="Show" defaultValue="drafts" options={options} type="required" />,
    );
    expect(screen.getByRole("radiogroup", { name: "Show" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Drafts" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "All" }).getAttribute("aria-checked")).toBe("false");
  });

  it("selects an option on click and reports the change", () => {
    const onValueChange = vi.fn();
    render(
      <ToggleGroup
        aria-label="Show"
        defaultValue="all"
        onValueChange={onValueChange}
        options={options}
        type="required"
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Drafts" }));
    expect(onValueChange).toHaveBeenCalledWith("drafts");
    expect(screen.getByRole("radio", { name: "Drafts" }).getAttribute("aria-checked")).toBe("true");
  });

  it("moves the selection with the arrow keys and skips disabled options", async () => {
    render(<ToggleGroup aria-label="Show" defaultValue="all" options={options} type="required" />);
    const all = screen.getByRole("radio", { name: "All" });
    all.focus();
    fireEvent.keyDown(all, { key: "ArrowRight" });
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "Drafts" }).getAttribute("aria-checked")).toBe(
        "true",
      ),
    );
    fireEvent.keyDown(screen.getByRole("radio", { name: "Drafts" }), { key: "ArrowRight" });
    await waitFor(() =>
      expect(screen.getByRole("radio", { name: "All" }).getAttribute("aria-checked")).toBe("true"),
    );
  });

  it("does not select a disabled option", () => {
    render(<ToggleGroup aria-label="Show" defaultValue="all" options={options} type="required" />);
    fireEvent.click(screen.getByRole("radio", { name: "Published" }));
    expect(screen.getByRole("radio", { name: "All" }).getAttribute("aria-checked")).toBe("true");
  });

  it("follows a controlled value", () => {
    render(<Controlled />);
    fireEvent.click(screen.getByRole("radio", { name: "Drafts" }));
    expect(screen.getByRole("status", { hidden: true }).textContent).toBe("drafts");
  });

  it("supports a pressed-button group that moves focus before selecting an option", async () => {
    const onValueChange = vi.fn();
    render(
      <ToggleGroup
        aria-label="Show"
        defaultValue="all"
        onValueChange={onValueChange}
        options={options}
        presentation="buttons"
        type="required"
      />,
    );
    expect(screen.getByRole("group", { name: "Show" })).toBeTruthy();
    const all = screen.getByRole("button", { name: "All" });
    const drafts = screen.getByRole("button", { name: "Drafts" });
    all.focus();
    fireEvent.keyDown(all, { key: "ArrowRight" });
    await waitFor(() => expect(document.activeElement).toBe(drafts));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(all.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(drafts);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("drafts");
    expect(drafts.getAttribute("aria-pressed")).toBe("true");
  });
});
