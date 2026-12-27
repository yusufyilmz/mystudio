import { describe, expect, it, vi } from "vitest";

import pino from "pino";

vi.mock(import("pino"));
vi.mock(import("@internal/config/env"), () => ({
  env: { APPLICATION_NAME: "test", NODE_ENV: "development" as const },
}));

describe("server logger", () => {
  it("keeps debug logging in development without starting a transport worker", async () => {
    await import("./index");

    expect(pino).toHaveBeenCalledOnce();
    const [options] = vi.mocked(pino).mock.calls[0] ?? [];
    expect(options).toHaveProperty("level", "debug");
    expect(options).not.toHaveProperty("transport");
  });
});
