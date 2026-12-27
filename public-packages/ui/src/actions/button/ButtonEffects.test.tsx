// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "./index";

describe("Button appearance and motion", () => {
  afterEach(cleanup);

  it("is static by default: no shimmer, no spotlight, classic appearance", () => {
    render(<Button>Continue</Button>);
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button.getAttribute("data-appearance")).toBe("classic");
    expect(button.getAttribute("data-effect")).toBe("none");
    expect(button.classList.contains("motion-shimmer")).toBe(false);
  });

  it("adds the one-shot shimmer only on enabled, non-loading buttons", () => {
    const { rerender } = render(<Button effect="shimmer">Continue</Button>);
    expect(screen.getByRole("button").classList.contains("motion-shimmer")).toBe(true);

    rerender(
      <Button disabled effect="shimmer">
        Continue
      </Button>,
    );
    expect(screen.getByRole("button").classList.contains("motion-shimmer")).toBe(false);

    rerender(
      <Button effect="shimmer" loading>
        Continue
      </Button>,
    );
    expect(screen.getByRole("button").classList.contains("motion-shimmer")).toBe(false);
  });

  it("tracks the pointer for the spotlight effect", () => {
    render(<Button effect="spotlight">Continue</Button>);
    const button = screen.getByRole("button");
    expect(button.classList.contains("group/studio")).toBe(true);
    fireEvent.pointerMove(button, { clientX: 10, clientY: 4 });
    expect(button.style.getPropertyValue("--spot-x")).toBe("10px");
    expect(button.style.getPropertyValue("--spot-y")).toBe("4px");
  });

  it("shares pointer tracking, hover and border effects with links", () => {
    const { rerender } = render(
      <Button borderEffect="reflective" effect="spotlight" hoverEffect="glow" href="#details">
        Details
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link.dataset.borderEffect).toBe("reflective");
    expect(link.dataset.hoverEffect).toBe("glow");
    expect(link.querySelector("[data-slot=button-spotlight]")).toBeTruthy();
    fireEvent.pointerMove(link, { clientX: 18, clientY: 7 });
    expect(link.style.getPropertyValue("--spot-x")).toBe("18px");
    rerender(
      <Button borderEffect="beam" effect="shimmer" href="#details">
        Details
      </Button>,
    );
    expect(link.classList.contains("motion-shimmer")).toBe(true);
    expect(link.dataset.effectAllowContinuous).toBe("1");
  });

  it("keeps the border still while disabled, loading or unstyled", () => {
    const { rerender } = render(<Button borderEffect="shimmer">Save</Button>);
    const button = screen.getByRole("button");
    expect(button.dataset.borderEffect).toBe("shimmer");
    rerender(
      <Button borderEffect="shimmer" disabled>
        Save
      </Button>,
    );
    expect(button.dataset.borderEffect).toBeUndefined();
    rerender(
      <Button borderEffect="beam" loading>
        Save
      </Button>,
    );
    expect(button.dataset.borderEffect).toBeUndefined();
    rerender(
      <Button borderEffect="gradient" variant="unstyled">
        Save
      </Button>,
    );
    expect(button.dataset.borderEffect).toBeUndefined();
  });

  it("uses a shimmering gradient only on the Luminous outline, keeping the base surface", () => {
    render(
      <Button appearance="luminous" variant="secondary">
        Continue
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button.classList.contains("bg-transparent")).toBe(true);
    const layer = button.querySelector('[aria-hidden="true"]');
    expect(layer?.className).toContain("[mask-composite:exclude]");
    // The outline shimmers: a bright arc circles it, and it stays still under reduced motion.
    expect(layer?.classList.contains("motion-luminous")).toBe(true);
  });

  it("uses the translucent card tint and medium backdrop blur for Glass", () => {
    render(
      <Button appearance="glass" variant="secondary">
        Continue
      </Button>,
    );
    const glass = screen.getByRole("button").querySelector('[aria-hidden="true"]');
    expect(glass?.classList.contains("bg-card/30")).toBe(true);
    expect(glass?.classList.contains("backdrop-blur-md")).toBe(true);
  });

  it("reserves the start icon and label space behind the loading bar", () => {
    render(
      <Button loading loadingLabel="Working…" startIcon={<span>icon</span>}>
        Continue
      </Button>,
    );
    expect(screen.getByText("icon").closest(".invisible")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Working…" })).toBeTruthy();
    expect(screen.getByRole("status")).toBeTruthy();
  });

  it.each(["sm", "md", "lg", "xl"] as const)(
    "gives every variant the same %s dimensions, so they line up side by side",
    (size) => {
      const variants = [
        "primary",
        "secondary",
        "outline",
        "ghost",
        "destructive",
        "subtle",
        "text",
        "link",
      ] as const;
      render(
        <div>
          {variants.map((variant) => (
            <Button key={variant} size={size} variant={variant}>
              {variant}
            </Button>
          ))}
        </div>,
      );
      const dimensions = variants.map((variant) =>
        screen
          .getByRole("button", { name: variant })
          .className.split(" ")
          .filter((name) => /^(h|min-h|px|gap|text)-(\d|\[\d)/.test(name))
          .sort()
          .join(" "),
      );
      expect(dimensions[0]).toContain("h-");
      expect(new Set(dimensions).size).toBe(1);
    },
  );

  it("fills secondary so it differs from outline, but keeps glass and luminous see-through", () => {
    render(
      <>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button appearance="glass" variant="secondary">
          Glass
        </Button>
        <Button appearance="luminous" variant="secondary">
          Luminous
        </Button>
      </>,
    );
    const classes = (name: string) => screen.getByRole("button", { name }).className.split(" ");
    expect(classes("Secondary")).toContain("bg-secondary");
    expect(classes("Secondary")).toContain("text-secondary-foreground");
    expect(classes("Outline")).not.toContain("bg-secondary");
    for (const name of ["Glass", "Luminous"]) {
      expect(classes(name)).toContain("bg-transparent");
      expect(classes(name)).not.toContain("bg-secondary");
    }
  });

  it("keeps primary colour at reduced opacity when disabled or loading, but greys out other types", () => {
    const { rerender } = render(<Button disabled>Save</Button>);
    let classes = screen.getByRole("button").className;
    expect(classes).toContain("disabled:opacity-60");
    expect(classes).not.toContain("disabled:bg-muted");

    rerender(
      <Button disabled variant="outline">
        Save
      </Button>,
    );
    classes = screen.getByRole("button").className;
    expect(classes).toContain("disabled:bg-muted");
    expect(classes).not.toContain("disabled:opacity-60");
  });

  it("uses muted text for the text type and foreground text for links", () => {
    render(
      <>
        <Button variant="text">Text</Button>
        <Button variant="link">Link</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Text" }).className).toContain(
      "text-muted-foreground",
    );
    const link = screen.getByRole("button", { name: "Link" }).className;
    expect(link).toContain("text-foreground");
    expect(link).not.toContain("text-primary");
  });

  it("applies the hover effect only to enabled buttons", () => {
    const { rerender } = render(<Button hoverEffect="lift">Go</Button>);
    const button = screen.getByRole("button");
    expect(button.getAttribute("data-hover-effect")).toBe("lift");
    expect(button.classList.contains("motion-lift")).toBe(true);

    rerender(<Button hoverEffect="glow">Go</Button>);
    expect(button.getAttribute("data-hover-effect")).toBe("glow");
    expect(button.classList.contains("button-hover-glow")).toBe(true);

    rerender(
      <Button disabled hoverEffect="glow">
        Go
      </Button>,
    );
    expect(button.getAttribute("data-hover-effect")).toBe("none");
    expect(button.classList.contains("button-hover-glow")).toBe(false);
  });

  it("keeps the loading bar inside an unstyled button", () => {
    render(
      <Button loading variant="unstyled">
        Raw
      </Button>,
    );
    expect(screen.getByRole("button").classList.contains("relative")).toBe(true);
  });

  it("lets an unstyled button lay out its own children", () => {
    render(
      <Button className="grid" variant="unstyled">
        <span data-testid="sample" />
        <span>Label</span>
      </Button>,
    );
    expect(screen.getByTestId("sample").parentElement).toBe(screen.getByRole("button"));
  });

  it("leaves sizing and decoration to the caller when unstyled", () => {
    render(<Button variant="unstyled">Raw</Button>);
    const button = screen.getByRole("button");
    expect(button.getAttribute("data-variant")).toBe("unstyled");
    expect(button.classList.contains("motion-press")).toBe(false);
    expect(button.classList.contains("motion-shimmer")).toBe(false);
  });
});
