import { describe, expect, it, vi } from "vitest";

import { checkEnvironment, environment } from "./environment.ts";

vi.mock(import("../../shared/settings.ts"), () => ({ settings: {} }));

describe("health environment", () => {
  it("compares public bindings and commented example keys without values", () => {
    const result = environment(
      "  NEXT_PUBLIC_A: text,\n  MISSING: text,\n  CI: text,\nexperimental__runtimeEnv: {\n}",
      "# NEXT_PUBLIC_A=hidden",
    );
    expect(result.findings).toEqual([
      "Missing runtime binding for NEXT_PUBLIC_A",
      "Undocumented MISSING",
    ]);
  });

  it("skips a check without configured schemas or examples", () => {
    expect(checkEnvironment()).toMatchObject({
      findings: [],
      name: "check:env",
      status: "skipped",
    });
  });
});
