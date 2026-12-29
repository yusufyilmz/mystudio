import { describe, expect, it } from "vitest";

import { parse } from "postcss";

import { renderAnimations } from "./animations.ts";

const recipes = `
  [data-material="glass"], [data-material='glass'] { background: white; }
  [data-hover="lift"]:focus-visible { translate: 0 -2px; }
  [data-pointer='tilt'] { rotate: 2deg; }
  @utility motion-press { &:active { scale: .98; } }
`;
const frames = "@keyframes rise { from { opacity: 0; } to { opacity: 1; translate: 0 2px; } }";
const playback = `
  @utility motion-rise {
    animation: rise
      var(--duration) linear infinite;
    &[data-paused="true"] { animation-play-state: paused; }
  }
`;
const reduced = "@media (prefers-reduced-motion: reduce) { * { --motion-decor: 0 !important; } }";

describe("shared animations and interactions", () => {
  it("extracts recipe choices, motion utilities, keyframes, playback and accessibility rules", () => {
    const { reference, summary } = renderAnimations(parse(recipes + frames + playback + reduced));
    expect(reference).toContain("| `data-material` | `glass` |");
    expect(reference).toContain("| `data-pointer` | `tilt` |");
    expect(reference).toContain(
      "| `rise` | `from { opacity: 0 }` `to { opacity: 1; translate: 0 2px }` |",
    );
    expect(reference).toContain("motion-press");
    expect(reference).toContain("rise var(--duration) linear infinite");
    expect(reference).toContain('motion-rise &[data-paused="true"]');
    expect(reference).toContain("animation-play-state: paused");
    expect(reference).toContain("prefers-reduced-motion: reduce");
    expect(reference).toContain("--motion-decor: 0 !important");
    expect(summary).toContain("lift");
  });

  it.each([
    [frames + playback + reduced, /interaction/],
    [recipes + playback + reduced, /keyframes/],
    [recipes + frames + reduced, /playback/],
    [recipes + frames + playback, /reduced motion/],
  ] as const)("rejects an incomplete inventory (%#)", (css, error) => {
    expect(() => renderAnimations(parse(css))).toThrow(error);
  });
});
