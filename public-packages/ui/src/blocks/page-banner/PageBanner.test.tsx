// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PageBanner } from "./index";

describe("PageBanner", () => {
  afterEach(cleanup);

  it("only pins the banner card when requested", () => {
    const { rerender } = render(<PageBanner title="Billing" />);
    const card = screen.getByRole("article");
    expect(card.classList.contains("sticky")).toBe(false);
    rerender(<PageBanner sticky title="Billing" />);
    expect(card.classList.contains("sticky")).toBe(true);
    expect(card.classList.contains("relative")).toBe(false);
  });

  it("keeps the save status at the bottom of the banner card", () => {
    render(
      <PageBanner description="Review draft changes." eyebrow="Editor" title="Edit portfolio">
        <div role="status">All changes saved | Revision 2</div>
      </PageBanner>,
    );
    const card = screen
      .getByRole("heading", { level: 1, name: "Edit portfolio" })
      .closest('[data-slot="card"]');
    expect(card?.lastElementChild).toBe(screen.getByRole("status"));
  });

  it("places the highlighted heading and media in a labelled section", () => {
    render(
      <PageBanner
        cardProps={{ asChild: true, className: "p-2", id: "purchase" }}
        eyebrow="Next step"
        headerProps={{
          actions: <a href="/order">View order</a>,
          breadcrumb: "Order confirmed",
          children: <p>Field notes</p>,
          className: "copy",
          titleId: "next-step-title",
        }}
        media={<figure>Print</figure>}
        title="Review your order"
        variant="highlight"
      />,
    );
    const card = screen.getByRole("region", { name: "Review your order" });
    expect(card.id).toBe("purchase");
    expect(card.classList.contains("p-2")).toBe(true);
    expect(card.classList.contains("p-6")).toBe(false);
    expect(card.getAttribute("data-border-effect")).toBe("beam");
    expect(card.getAttribute("data-material")).toBe("frosted");
    expect(card.querySelector('[data-background-effect="fold"]')?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.id).toBe("next-step-title");
    const header = heading.closest("header.copy[data-page-heading]");
    expect(header?.contains(screen.getByText("Order confirmed"))).toBe(true);
    expect(header?.contains(screen.getByText("Field notes"))).toBe(true);
    expect(header?.contains(screen.getByRole("link"))).toBe(true);
    expect(header?.parentElement?.contains(screen.getByRole("figure"))).toBe(true);
    expect(screen.getAllByText("Next step")).toHaveLength(1);
  });

  it("accepts independent card and heading content and explicit effect overrides", () => {
    render(
      <PageBanner
        cardProps={{ children: "Footer", effect: "none", layout: "plain", title: "Account" }}
        headerProps={{ heading: { level: 3, title: "Browse" } }}
        variant="highlight"
      />,
    );
    const card = screen.getByRole("article");
    expect(card.getAttribute("data-layout")).toBe("plain");
    expect(card.querySelector("[data-background-effect]")).toBeNull();
    expect(screen.getByRole("heading", { name: "Account" })).toBeTruthy();
    const title = screen.getByRole("heading", { level: 3, name: "Browse" });
    expect(title.closest("header")?.dataset.pageHeading).toBe("landing");
    expect(screen.getByText("Footer")).toBeTruthy();
  });

  it("passes typed phrases and playback labels to the workspace PageHeading", () => {
    render(
      <PageBanner
        actions={<a href="/sites">Open sites</a>}
        headerProps={{
          phraseLabels: { pause: "Pause banner", play: "Resume banner" },
          phrases: ["Your sites.", "Your projects."],
        }}
        title="Your workspace"
      />,
    );
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.textContent).toContain("Your sites., Your projects.");
    const pause = screen.getByRole("button", { name: "Pause banner" });
    expect(pause.parentElement).toBe(screen.getByRole("link").parentElement);
    fireEvent.click(pause);
    expect(screen.getByRole("button", { name: "Resume banner" })).toBe(pause);
  });

  it("keeps a caller-supplied card root and its content when slotted", () => {
    render(
      <PageBanner
        cardProps={{ asChild: true, children: <a href="/orders">See orders</a> }}
        title="Orders"
      />,
    );
    const link = screen.getByRole("link", { name: "Orders See orders" });
    expect(link.getAttribute("data-slot")).toBe("card");
  });
});
