import { describe, expect, it, vi } from "vitest";

import { POST } from "@/app/(studio-internal)/studio/fitness/notifications/test/route";

vi.mock(import("@/env"), () => ({ env: {} }) as any);
vi.mock(import("@mystudio/services/auth"), () => ({
  sameOrigin: (r: Request) => r.headers.get("origin") === "https://studio.example",
}));
vi.mock(
  import("@/lib/fitness/owner"),
  () =>
    ({
      fitnessOwner: async (r: Request) =>
        r.headers.get("x-fitness-account") === "owner" ? { user: { id: "owner" } } : null,
    }) as any,
);
describe("Test notification", () => {
  it("requires a trusted owner request and fails safely without push setup", async () => {
    const test = (account: string, origin: string) =>
      POST(
        new Request("https://studio.example/studio/fitness/notifications/test", {
          body: JSON.stringify({ endpoint: "https://fcm.googleapis.com/test" }),
          headers: { origin, "x-fitness-account": account },
          method: "POST",
        }),
      );
    expect((await test("other", "https://studio.example")).status).toBe(403);
    expect((await test("owner", "https://foreign.example")).status).toBe(403);
    const response = await test("owner", "https://studio.example");
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("googleapis");
  });
});
