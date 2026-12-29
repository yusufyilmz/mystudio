import { describe, expect, it } from "vitest";

import { convertValue } from "./convert.ts";
import { formatCssValue } from "./css-value.ts";

describe("portable color channels", () => {
  it("round-trips the Winter alpha color and an RGB channel input", () => {
    const aliases = new Map<string, string>();
    const color = convertValue("#f6eddff7", "color", "hex-srgb", aliases);
    expect(color).toMatchObject({ alpha: 247 / 255 });
    expect(formatCssValue(color, "hex-srgb", aliases)).toBe("#f6eddff7");
    const channels = convertValue("5 9 17", "color", "rgb-channels", aliases);
    expect(formatCssValue(channels, "rgb-channels", aliases)).toBe("5 9 17");
  });
});
