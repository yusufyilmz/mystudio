import { describe, expect, it, onTestFinished, vi } from "vitest";

import { project } from "../../agents/skills/fixture.ts";
import { auditCommand, auditDependencies } from "./audit.ts";

const spawn = vi.hoisted(() => vi.fn());
vi.mock("node:child_process", () => ({ spawnSync: spawn }));

describe("dependency audit", () => {
  it.each([
    ["npm", "--omit=dev"],
    ["pnpm", "--prod"],
  ])("uses %s and keeps only advisory counts", (manager, prod) => {
    const f = project();
    onTestFinished(f.cleanup);
    f.write("package.json", JSON.stringify({ packageManager: `${manager}@1.0.0` }));
    expect(auditCommand(f.root, true)).toEqual([manager, ["audit", prod, "--audit-level", "high"]]);
    for (const high of [0, 1]) {
      spawn.mockReturnValueOnce({
        status: high,
        stdout: JSON.stringify({
          metadata: { vulnerabilities: { critical: 0, high } },
          raw: "internal",
        }),
      });
      expect(auditDependencies(f.root)).toEqual({ critical: 0, high });
      expect(spawn).toHaveBeenLastCalledWith(
        manager,
        ["audit", "--audit-level", "high", "--json"],
        expect.objectContaining({ cwd: f.root }),
      );
    }
  });

  it("distinguishes audit failures from clean or vulnerable dependencies", () => {
    const f = project();
    onTestFinished(f.cleanup);
    for (const result of [
      { status: null, stdout: "" },
      { status: 1, stdout: '{"error":"private"}' },
      { status: 0, stdout: "{}" },
      { status: 1, stdout: '{"metadata":{"vulnerabilities":{"high":0,"critical":0}}}' },
    ]) {
      spawn.mockReturnValueOnce(result);
      expect(auditDependencies(f.root)).toBeNull();
    }
  });
});
