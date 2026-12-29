import { describe, expect, it } from "vitest";

import { parse } from "postcss";

import { renderAppearance } from "./appearance.ts";

const source = `
@theme inline {
  --shadow-sm: 0 1px 3px
    rgb(0 0 0 / var(--shadow-level));
}
:root {
  --shadow-sm: --theme(--shadow-sm);
  --shadow-level: 1;
  --transition-fast: 123ms;
  --transition-base: 257ms;
  --easing-standard: linear;
}
[data-mode=light] { --elevation-color: black; --elevation-contrast: 1; }
[data-mode="dark"] { --elevation-color: var(--ink); --elevation-contrast: 2; }
[data-shadow="soft"] { --shadow-level: 1; }
[data-shadow="bold"] { --shadow-level: 4; }
[data-border='thin'] { --border-width: 1.5px; }
[data-border="playful"] { --radius-s: 6px; }
[data-blur="soft"] { --blur-level: 3px; }
[data-opacity="soft"] { --opacity-level: 0.3; }
[data-gradient="mild"] { --gradient: linear-gradient(10deg, red, blue); }
[data-mode][data-surface="filled"], [data-surface="filled"] {
  --card: var(--base);
  --card-foreground: var(--foreground);
}
[data-perspective="flat"] { --perspective: 500px; }
[data-transition="base"] {
  --transition-duration: var(--transition-base);
  --transition-ease: linear;
}
[data-animation="none"] { --anim-speed: 0s; --anim-ease: linear; }
[data-animation]:not([data-animation="none"]) { --motion-decor: 1; }
[data-ease="standard"] { --ease-in-out: var(--easing-standard); }
`;

describe("appearance reference", () => {
  it("uses authored recipes and scoped presets without confusing border widths with legacy radii", () => {
    const { reference, summary } = renderAppearance(parse(source));
    expect(reference).toContain("0 1px 3px rgb(0 0 0 / var(--shadow-level))");
    expect(reference).not.toContain("--theme(");
    expect(reference).toContain("var(--ink)");
    expect(reference).toContain("var(--transition-base)");
    expect(reference).toContain("linear-gradient(10deg, red, blue)");
    expect(reference).toContain("var(--base)");
    expect(summary).toContain("bold");
    expect(summary).toContain("1.5px");
    expect(summary).not.toContain("playful");
    expect(summary).toContain("123ms");
  });

  it.each([
    ["--shadow-sm", "shadow"],
    ["--border-width", "border"],
    ["--transition-fast", "transition-fast"],
    ["--anim-ease", "anim-ease"],
    ["--card-foreground", "card-foreground"],
    ["--opacity-level", "opacity"],
  ])("rejects a missing %s", (key, category) => {
    expect(() => renderAppearance(parse(source.replaceAll(key, "--removed")))).toThrow(category);
  });

  it("rejects a saved choice without a CSS preset", () => {
    expect(() => renderAppearance(parse(source), { shadow: ["unknown"] })).toThrow(
      'data-shadow="unknown"',
    );
  });

  it("catches dangling timing aliases before documenting a preset", () => {
    const broken = source.replace("var(--transition-base)", "var(--transition-missing)");
    expect(() => renderAppearance(parse(broken))).toThrow("--transition-missing");
  });
});
