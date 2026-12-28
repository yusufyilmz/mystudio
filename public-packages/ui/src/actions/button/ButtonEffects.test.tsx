// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Button } from "./index";

describe("Button surfaces and motion", () => {
  afterEach(cleanup);

  it("uses the signature shading without motion by default", () => {
    render(<Button>Continue</Button>);
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button.classList).toContain("bg-linear-to-b");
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
      <Button borderEffect="gradient" effect="spotlight" hoverEffect="glow" href="#details">
        Details
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link.dataset.borderEffect).toBe("gradient");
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

  it("keeps the border still while disabled or loading", () => {
    const { rerender } = render(<Button borderEffect="beam">Save</Button>);
    const button = screen.getByRole("button");
    expect(button.dataset.borderEffect).toBe("beam");
    rerender(
      <Button borderEffect="beam" disabled>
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
  });

  it("uses the shared luminous edge with the original Aurora colors", () => {
    render(
      <Button borderEffect="luminous" effect="aurora">
        Continue
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button.dataset.borderEffect).toBe("luminous");
    expect(button.dataset.effect).toBe("aurora");
    expect(button.classList).toContain("bg-primary");
    expect(button.classList).toContain("bg-none");
    expect(button.classList).toContain("[--button-aurora-tint:10%]");
    expect(button.classList).toContain("hover:bg-primary/90");
    const fill = button.querySelector('[aria-hidden="true"]')?.className;
    expect(fill).toContain("color-mix(in_oklab,var(--primary)_35%,transparent)");
    expect(fill).toContain(
      "color-mix(in_oklab,var(--accent)_var(--button-aurora-tint,30%),transparent)",
    );
  });

  it.each([
    ["primary", "hover:bg-primary-hover"],
    ["secondary", "hover:bg-secondary-hover"],
    ["outline", "hover:bg-primary-lighter"],
  ] as const)(
    "gives %s actions and links a default hover without a motion preset",
    (variant, fill) => {
      render(
        <>
          <Button variant={variant}>Save</Button>
          <Button href="/start" size="landing" variant={variant}>
            Start
          </Button>
        </>,
      );
      for (const control of [screen.getByRole("button"), screen.getByRole("link")]) {
        expect(control.classList).toContain(fill);
        if (variant === "outline") expect(control.classList).toContain("hover:border-primary");
        expect(control.classList).not.toContain("motion-lift");
      }
    },
  );

  it("uses liquid glass only when requested on actions and links", () => {
    render(
      <>
        <Button size="landing" variant="glass">
          Reserve
        </Button>
        <Button href="#trips" variant="glass">
          Trips
        </Button>
        <Button unstyled variant="glass">
          Custom
        </Button>
      </>,
    );
    const action = screen.getByRole("button", { name: "Reserve" });
    expect(action.classList).toContain("min-h-[48px]");
    expect(action.classList).toContain("liquid-glass");
    const link = screen.getByRole("link");
    expect(link.classList).toContain("liquid-glass");
    const filters = [action, link].map((control) => control.querySelector("filter")?.id);
    expect(filters.every(Boolean)).toBe(true);
    expect(new Set(filters).size).toBe(2);
    expect(screen.getByRole("button", { name: "Custom" }).querySelector("filter")).toBeNull();
    expect(screen.getByRole("button", { name: "Custom" }).classList).not.toContain("liquid-glass");
  });

  it("uses frosted glass for outline actions and links", () => {
    render(
      <Button href="#details" variant="outline">
        Details
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link.classList).toContain("bg-card/30");
    expect(link.classList).toContain("backdrop-blur-md");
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
    "keeps %s heights and gaps aligned while link underlines fit their labels",
    (size) => {
      const variants = [
        "primary",
        "secondary",
        "outline",
        "glass",
        "ghost",
        "destructive",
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
          .filter((name) => /^(h|min-h|gap|text)-(\d|\[\d)/.test(name))
          .sort()
          .join(" "),
      );
      expect(dimensions[0]).toContain("h-");
      expect(new Set(dimensions).size).toBe(1);
      expect(screen.getByRole("button", { name: "link" }).classList).toContain("px-0");
    },
  );

  it.each(["md", "landing"] as const)("gives %s links a single gradient underline", (size) => {
    render(
      <Button href="#details" size={size} variant="link">
        Details
      </Button>,
    );
    const { classList } = screen.getByRole("link");
    for (const token of [
      "border-0",
      "bg-linear-to-r",
      "bg-size-[100%_2px]",
      "bg-bottom",
      "rounded-none",
      "shadow-none",
      "px-0",
    ]) {
      expect(classList).toContain(token);
    }
    expect(classList).not.toContain("border-b");
    expect(classList).not.toContain("hover:underline");
  });

  it("keeps the secondary fill when decorating the edge", () => {
    render(
      <Button borderEffect="luminous" variant="secondary">
        Continue
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button.classList).toContain("bg-secondary");
    expect(button.classList).toContain("text-secondary-foreground");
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

  it("uses muted text for ghost buttons and foreground text for links", () => {
    render(
      <>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Ghost" }).className).toContain(
      "text-muted-foreground",
    );
    const link = screen.getByRole("button", { name: "Link" }).classList;
    expect(link).toContain("text-foreground");
    expect(link).not.toContain("text-primary");
    expect(link).toContain("hover:text-primary");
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
});
