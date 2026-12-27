// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { themeDemoProps } from "../__mocks__/theme.fixtures";
import { ThemePreviewBlock } from "./ThemePreviewBlock";

describe("ThemePreviewBlock", () => {
  afterEach(cleanup);

  it("keeps both panels still while using the picker", () => {
    const { container } = render(<ThemePreviewBlock {...themeDemoProps} />);
    expect(
      container.querySelectorAll('[data-slot="card"][data-interaction="static"]'),
    ).toHaveLength(2);
  });

  it("repaints its own preview from the picker without an outer provider", () => {
    const { container } = render(<ThemePreviewBlock {...themeDemoProps} />);
    fireEvent.click(screen.getByRole("radio", { name: "magenta" }));
    expect(
      container.querySelector("[data-preview-accent]")?.getAttribute("data-preview-accent"),
    ).toBe("magenta");
  });
});
