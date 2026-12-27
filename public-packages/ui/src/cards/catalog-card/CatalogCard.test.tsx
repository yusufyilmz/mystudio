// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CatalogItemCard } from "./CatalogCard";

afterEach(cleanup);

describe("CatalogItemCard", () => {
  it("shows the kind label, title, summary and metadata", () => {
    render(
      <CatalogItemCard
        kind="page"
        metadata="Flexible layout"
        summary="Start here."
        title="Your next idea"
      />,
    );
    expect(screen.getByText("Page")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Your next idea" })).toBeTruthy();
    expect(screen.getByText("Start here.")).toBeTruthy();
    expect(screen.getByText("Flexible layout")).toBeTruthy();
  });

  it("uses CardContent for both previews and the copy in a single article", () => {
    render(
      <CatalogItemCard
        hoverMedia={<span>Inside</span>}
        kind="template"
        media={<span>Cover</span>}
        primaryAction={{ href: "/start", icon: <svg data-testid="start" />, label: "Start" }}
        summary="A guide to the coast."
        title="Atlas"
      />,
    );
    const card = screen.getByRole("article");
    const content = card.querySelector("[data-slot=card-content]");
    expect(content?.contains(screen.getByText("Cover"))).toBe(true);
    expect(content?.contains(screen.getByRole("heading", { name: "Atlas" }))).toBe(true);
    expect(content?.contains(screen.getByText("A guide to the coast."))).toBe(true);
    expect(screen.getByText("Inside").closest("[inert]")?.getAttribute("aria-hidden")).toBe("true");
    const link = screen.getByRole("link", { name: "Start" });
    expect(link.contains(screen.getByTestId("start"))).toBe(true);
    expect(link.getAttribute("data-appearance")).toBe("glass");
  });

  it("marks the state on the root and labels selected and unavailable", () => {
    const { rerender, container } = render(
      <CatalogItemCard kind="app" state="selected" title="A" />,
    );
    const root = container.querySelector("[data-slot='catalog-item-card']");
    expect(root?.getAttribute("data-state")).toBe("selected");
    expect(root?.classList.contains("shadow-md")).toBe(true);
    expect(root?.getAttribute("data-border-effect")).toBe("reflective");
    expect(screen.getByText("Selected")).toBeTruthy();

    rerender(<CatalogItemCard kind="app" state="unavailable" title="A" />);
    expect(root?.classList.contains("shadow-md")).toBe(true);
    expect(root?.hasAttribute("data-border-effect")).toBe(false);
    expect(screen.getByText("Unavailable")).toBeTruthy();
  });

  it("keeps the card static and removes preview effects when unavailable", () => {
    const { rerender } = render(
      <CatalogItemCard
        kind="page"
        media={<span>Home</span>}
        state="selected"
        title="Atlas"
        zoomMedia
      />,
    );
    const root = screen.getByRole("article");
    expect(root.hasAttribute("data-hover")).toBe(false);
    expect(
      screen
        .getByText("Home")
        .parentElement?.classList.contains("motion-safe:transition-transform"),
    ).toBe(true);
    expect(root.querySelector("[data-layer=gradient]")).toBeTruthy();
    expect(root.querySelector("[data-lighting=accent]")).toBeTruthy();
    rerender(
      <CatalogItemCard
        hoverMedia={<span>Inside</span>}
        kind="page"
        media={<span>Home</span>}
        primaryAction={{ href: "/start", label: "Start" }}
        state="unavailable"
        title="Atlas"
        zoomMedia
      />,
    );
    expect(root.querySelector("[data-lighting=accent]")).toBeNull();
    expect(root.querySelector("[data-layer=gradient]")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("button", { name: "Start" }).hasAttribute("disabled")).toBe(true);
    expect(screen.queryByText("Inside")).toBeNull();
    expect(screen.getByText("Home").parentElement?.dataset.slot).toBe("card-content-media");
  });

  it("disables click actions when unavailable", () => {
    const onClick = vi.fn();
    render(
      <CatalogItemCard
        kind="template"
        primaryAction={{ label: "Use template", onClick }}
        state="unavailable"
        title="A"
      />,
    );
    const button = screen.getByRole("button", { name: "Use template" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders link actions as anchors and calls click actions", () => {
    const onClick = vi.fn();
    render(
      <CatalogItemCard
        kind="content"
        primaryAction={{ href: "/edit", label: "Edit" }}
        secondaryAction={{ label: "Preview", onClick }}
        title="A"
      />,
    );
    const edit = screen.getByRole("link", { name: "Edit" });
    expect(edit.getAttribute("href")).toBe("/edit");
    expect(edit.textContent).toBe("Edit");
    expect(edit.getAttribute("data-appearance")).toBe("glass");
    const preview = screen.getByRole("button", { name: "Preview" });
    expect(preview.getAttribute("data-variant")).toBe("outline");
    expect(preview.textContent).toBe("");
    expect(preview.querySelector("svg")).toBeTruthy();
    fireEvent.click(preview);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
