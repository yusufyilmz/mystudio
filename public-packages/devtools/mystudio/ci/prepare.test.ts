import { describe, expect, it } from "vitest";

import { browserSelection, planTasks, selectRange } from "./prepare.ts";

describe("CI preparation", () => {
  const tasks = [
    { directory: "packages/lib", taskId: "@internal/lib#transit" },
    { directory: "packages/lib", taskId: "@internal/lib#build" },
    { directory: "apps/devstudio", taskId: "devstudio#build" },
    { directory: "apps/devstudio", taskId: "devstudio#test" },
    { directory: "packages/lib", taskId: "@internal/lib#test" },
    { directory: "public-packages/ui", taskId: "@mystudio/ui#test" },
  ];

  it("uses a single build graph and at most two nonempty test groups", () => {
    expect(planTasks(tasks)).toEqual({
      build: "@internal/lib#build devstudio#build",
      matrix: [
        { group: "apps", tasks: "devstudio#test" },
        { group: "packages", tasks: "@internal/lib#test @mystudio/ui#test" },
      ],
    });
    expect(planTasks([])).toEqual({ build: "", matrix: [] });
    expect(planTasks(tasks.slice(4)).matrix).toHaveLength(1);
    expect(() => planTasks([{ directory: "packages/lib", taskId: "--flag#test" }])).toThrow();
  });

  it("skips E2E setup on PRs while allowing UI screenshots", () => {
    const pr = { portfolio: false, screenshots: false, studio: false };
    expect(browserSelection(["apps/devstudio/src/view.ts"], tasks, false)).toEqual(pr);
    expect(browserSelection(["public-packages/ui/src/Chip.tsx"], tasks, false)).toEqual({
      ...pr,
      screenshots: true,
    });
  });

  it("runs browser journeys for affected apps and screenshots only for UI package changes", () => {
    const studio = { directory: "apps/devstudio", taskId: "devstudio#test" };
    const portfolio = { directory: "apps/devportfolio", taskId: "devportfolio#test" };
    const both = [studio, portfolio];
    expect(browserSelection(["apps/devstudio/src/view.ts"], [studio], true)).toEqual({
      portfolio: false,
      screenshots: false,
      studio: true,
    });
    expect(browserSelection(["apps/devportfolio/src/page.tsx"], [portfolio], true)).toEqual({
      portfolio: true,
      screenshots: false,
      studio: false,
    });
    expect(browserSelection(["packages/lib/src/model.ts"], both, true)).toEqual({
      portfolio: true,
      screenshots: false,
      studio: true,
    });
    expect(browserSelection(["public-packages/ui/src/Chip.tsx"], both, true)).toEqual({
      portfolio: true,
      screenshots: true,
      studio: true,
    });
    expect(browserSelection(["public-packages/ui/package.json"], [], true)).toEqual({
      portfolio: false,
      screenshots: true,
      studio: false,
    });
    expect(browserSelection(["docs/testing.md"], [], true)).toEqual({
      portfolio: false,
      screenshots: false,
      studio: false,
    });
    expect(browserSelection(["public-packages/ui-kit/src/index.ts"], [], true).screenshots).toBe(
      false,
    );
  });

  it("widens selection on an invalid base and honors manual requests", () => {
    expect(selectRange(".", "bad", "bad", true)).toEqual({ full: true, paths: [] });
    expect(selectRange(".", "", "", false)).toEqual({ full: true, paths: [] });
  });
});
