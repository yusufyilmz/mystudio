import { describe, expect, it, vi } from "vitest";

import { GET } from "@/app/llms.txt/route";

vi.mock(import("@internal/lib/services/published-profile"), () => ({
  listPublishedPortfolioLinks: async () => [{ updatedAt: "", username: "ada" }],
}));
vi.mock(import("@internal/lib/services/pageforge-releases"), () => ({
  listPageForgePublicPaths: async () => [{ handle: "grace", path: "about" }],
}));
vi.mock(import("@/lib/pageforge/access/builder-access"), () => ({
  isPageForgeEnabled: () => true,
}));

describe("GET /llms.txt", () => {
  it("lists only what the sitemap makes public", async () => {
    const response = await GET();
    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    const text = await response.text();
    expect(text).toMatch(/^# .+\n\n> /);
    expect(text).toContain("## Pages");
    expect(text).toMatch(/## Websites\n\n- \[grace\/about\]\(https?:\/\/[^)]+grace\/about\)/);
    expect(text).toMatch(/## Portfolios\n\n- \[ada\]\(https?:\/\/[^)]+\/ada\)/);
  });
});
