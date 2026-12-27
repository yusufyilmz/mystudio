// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PageHeading } from "./PageHeading";

describe("PageHeading", () => {
  afterEach(cleanup);

  it("uses the homepage style by default, keeping the title level independent", () => {
    render(
      <PageHeading heading={{ accent: "Your page.", eyebrow: "Start", title: "One studio." }} />,
    );
    const title = screen.getByRole("heading", { level: 2 });
    expect(title.closest("header")?.dataset.pageHeading).toBe("landing");
    expect(screen.getByText("Your page.").classList).toContain("bg-clip-text");
    expect(screen.getByText("Start").querySelector('[aria-hidden="true"]')).toBeTruthy();
  });

  it("plays and pauses the typed accent beside the supplied actions", () => {
    render(
      <PageHeading
        actions={<a href="/start">Start</a>}
        heading={{ level: 1, title: "One studio." }}
        phraseLabels={{ pause: "Pause text", play: "Resume text" }}
        phrases={["Your page.", "Your shop."]}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
      "Your page., Your shop.",
    );
    const pause = screen.getByRole("button", { name: "Pause text" });
    expect(pause.parentElement).toBe(screen.getByRole("link").parentElement);
    fireEvent.click(pause);
    expect(screen.getByRole("button", { name: "Resume text" })).toBe(pause);
  });

  it("leaves the title plain by default", () => {
    render(<PageHeading heading={{ title: "Selected work" }} />);
    expect(screen.getByRole("heading").hasAttribute("data-text-effect")).toBe(false);
  });

  it("animates the whole title, or only the accent line when there is one", () => {
    const { rerender } = render(
      <PageHeading heading={{ title: "Selected work" }} textEffect="gradient" />,
    );
    expect(screen.getByRole("heading").getAttribute("data-text-effect")).toBe("gradient");

    rerender(
      <PageHeading
        heading={{ accent: "this year", title: "Selected work" }}
        textEffect="gradient"
      />,
    );
    expect(screen.getByRole("heading").hasAttribute("data-text-effect")).toBe(false);
    expect(screen.getByText("this year").getAttribute("data-text-effect")).toBe("gradient");
  });
});
