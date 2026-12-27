// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StudioLoading } from "./StudioLoading";

describe("StudioLoading", () => {
  it("announces the translated loading state", () => {
    render(<StudioLoading label="Yükleniyor…" />);
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(status.textContent).toBe("Yükleniyor…");
  });
});
