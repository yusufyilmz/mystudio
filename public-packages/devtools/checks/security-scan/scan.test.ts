import { execFileSync } from "node:child_process";

import { beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import { project } from "../../agents/skills/fixture.ts";
import { auditDependencies } from "../security/audit.ts";
import { scanSecurity } from "./scan.ts";
import { osv } from "./scanners.ts";

vi.mock(import("../security/audit.ts"), () => ({ auditDependencies: vi.fn() }));
vi.mock(import("./scanners.ts"), () => ({
  biome: vi.fn(),
  gitleaks: vi.fn(),
  osv: vi.fn(),
  zizmor: vi.fn(),
}));

function fixture() {
  const f = project();
  onTestFinished(f.cleanup);
  execFileSync("git", ["init", "-q"], { cwd: f.root });
  return f;
}

describe("security scan execution", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("only requests an audit or OSV lookup with explicit options", () => {
    const f = fixture();
    f.write("pnpm-lock.yaml", "lockfileVersion: '9.0'\n");

    expect(scanSecurity(f.root, {}, {})).toEqual({
      audit: null,
      checked: 1,
      exitCode: 0,
      findings: [],
      problems: [],
      skipped: 0,
      tools: [],
    });
    expect(auditDependencies).not.toHaveBeenCalled();
    expect(osv).not.toHaveBeenCalled();

    vi.mocked(auditDependencies).mockReturnValueOnce({ critical: 0, high: 1 });
    expect(scanSecurity(f.root, { audit: true, osv: true }, {})).toMatchObject({
      audit: { critical: 0, high: 1 },
      exitCode: 1,
      tools: [{ inputs: 1, name: "osv-scanner", status: "passed" }],
    });
    expect(auditDependencies).toHaveBeenCalledExactlyOnceWith(f.root);
    expect(osv).toHaveBeenCalledExactlyOnceWith(
      { files: ["pnpm-lock.yaml"], findings: [], root: f.root },
      false,
    );
  });

  it("fails on warnings only in strict mode and never serializes raw contents", () => {
    const f = fixture();
    f.write("package.json", JSON.stringify({ scripts: { postinstall: "synthetic script" } }));
    const regular = scanSecurity(f.root, {}, {});
    expect(regular.exitCode).toBe(0);
    expect(regular.findings).toEqual([
      expect.objectContaining({ rule: "publish-files", severity: "warning" }),
      expect.objectContaining({ rule: "install-script", severity: "warning" }),
    ]);
    expect(JSON.stringify(regular)).not.toContain("synthetic script");
    expect(scanSecurity(f.root, { strict: true }, {}).exitCode).toBe(1);
  });

  it("gives incomplete scans priority over errors and omits synthetic credentials", () => {
    const f = fixture();
    f.write(".npmrc", "_auth=synthetic-fixture-value");
    expect(scanSecurity(f.root, {}, {})).toMatchObject({
      exitCode: 1,
      findings: [expect.objectContaining({ rule: "npm-credential", severity: "error" })],
    });
    f.write("package.json", '{"private":"synthetic parse input"');
    const incomplete = scanSecurity(f.root, {}, {});
    expect(incomplete).toMatchObject({
      exitCode: 2,
      findings: [expect.objectContaining({ rule: "npm-credential" })],
      problems: ["Could not read or parse: package.json"],
    });
    expect(JSON.stringify(incomplete)).not.toMatch(/synthetic-fixture-value|synthetic parse input/);
  });

  it("safely reports unavailable inputs before running opt-in tools", () => {
    const f = fixture();
    const report = scanSecurity(
      f.root,
      { audit: true, osv: true, scope: ["synthetic unavailable input"] },
      {},
    );
    expect(report).toMatchObject({
      audit: null,
      checked: 0,
      exitCode: 2,
      problems: ["Cannot select files. Check the Git checkout, scope paths and base history."],
      tools: [],
    });
    expect(JSON.stringify(report)).not.toContain("synthetic unavailable input");
    expect(auditDependencies).not.toHaveBeenCalled();
    expect(osv).not.toHaveBeenCalled();
  });
});
