// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CardContent } from "./CardContent";

afterEach(cleanup);

const media = <span aria-hidden className="block size-full bg-muted" />;

describe("CardContent", () => {
  it("keeps the existing link, text and scrim above the alternate media", () => {
    const { container, rerender } = render(
      <CardContent
        description="A mountain ridge"
        hoverMedia={<span>Morning</span>}
        href="#frames"
        layout="overlay"
        media={media}
        overlay="gradient"
        title="Frames"
      />,
    );
    expect(screen.getByRole("link", { name: "Frames" }).getAttribute("href")).toBe("#frames");
    expect(screen.getByText("A mountain ridge")).toBeTruthy();
    const alternate = screen.getByText("Morning").parentElement;
    expect(alternate?.getAttribute("aria-hidden")).toBe("true");
    expect(alternate?.nextElementSibling?.getAttribute("data-slot")).toBe("card-content-scrim");
    rerender(<CardContent href="#frames" layout="overlay" media={media} title="Frames" />);
    expect(container.querySelector("[data-slot=card-content-hover-media]")).toBeNull();
    rerender(<CardContent hoverMedia={<span>Morning</span>} title="Frames" />);
    expect(screen.queryByText("Morning")).toBeNull();
  });

  it("lets a containing card lay out the media and copy without a second article", () => {
    const { container } = render(<CardContent embedded media={media} title="Atlas" />);
    expect(screen.queryByRole("article")).toBeNull();
    expect(
      container.querySelector("[data-slot=card-content]")?.classList.contains("contents"),
    ).toBe(true);
    expect(
      container.querySelector("[data-slot=card-content-media]")?.classList.contains("aspect-video"),
    ).toBe(false);
    expect(screen.getByRole("heading", { name: "Atlas" })).toBeTruthy();
  });

  it("raises content cards while keeping minimal content flat", () => {
    const { rerender } = render(<CardContent title="Field notes" />);
    const card = screen.getByRole("article");
    expect(card.classList.contains("shadow-md")).toBe(true);
    rerender(<CardContent title="Field notes" treatment="minimal" />);
    expect(card.classList.contains("shadow-md")).toBe(false);
  });

  it("renders the title, description, author and metadata", () => {
    render(
      <CardContent
        author={{ name: "Mina Chen", subtitle: "Designer" }}
        description="Findings from a week of research."
        metadata="5 min read"
        title="Field notes"
      />,
    );
    expect(screen.getByRole("heading", { name: "Field notes" })).toBeTruthy();
    expect(screen.getByText("Findings from a week of research.")).toBeTruthy();
    expect(screen.getByText("Mina Chen")).toBeTruthy();
    expect(screen.getByText("Designer")).toBeTruthy();
    expect(screen.getByText("5 min read")).toBeTruthy();
  });

  it("hides the description, author and metadata when their show flags are false", () => {
    render(
      <CardContent
        author={{ name: "Hidden author" }}
        description="Hidden description"
        metadata="Hidden metadata"
        showAuthor={false}
        showDescription={false}
        showMetadata={false}
        title="Shown"
      />,
    );
    expect(screen.queryByText("Hidden author")).toBeNull();
    expect(screen.queryByText("Hidden description")).toBeNull();
    expect(screen.queryByText("Hidden metadata")).toBeNull();
    expect(screen.getByText("Shown")).toBeTruthy();
  });

  it("adds a scrim over overlay media only when media and a scrim are both set", () => {
    const { container, unmount } = render(
      <CardContent layout="overlay" media={media} overlay="heavy" title="Over" />,
    );
    expect(
      container.querySelector("[data-slot='card-content-scrim']")?.getAttribute("aria-hidden"),
    ).toBe("true");
    unmount();

    const none = render(
      <CardContent layout="split" media={media} overlay="heavy" title="Beside" />,
    );
    expect(none.container.querySelector("[data-slot='card-content-scrim']")).toBeNull();
  });

  it("exposes layout, size, tone and treatment as data attributes", () => {
    const { container } = render(
      <CardContent layout="split" size="lg" tone="media" treatment="solid" />,
    );
    const card = container.querySelector("[data-slot='card-content']");
    expect(card?.getAttribute("data-layout")).toBe("split");
    expect(card?.getAttribute("data-size")).toBe("lg");
    expect(card?.getAttribute("data-tone")).toBe("media");
    expect(card?.getAttribute("data-treatment")).toBe("solid");
  });

  it("does not fade the copy on a solid surface", () => {
    render(<CardContent description="A short summary" title="Case study" treatment="solid" />);
    expect(screen.getByText("A short summary").className).toContain("text-primary-foreground");
    expect(screen.getByText("A short summary").className).not.toContain("/85");
  });
});
