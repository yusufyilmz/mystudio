// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProfileAccessError } from "@internal/lib/services/profile";

const mocks = vi.hoisted(() => ({ loadJobs: vi.fn(), requireWorkspace: vi.fn() }));
vi.mock(import("@/lib/auth/get-auth"), () => ({ requireWorkspace: mocks.requireWorkspace }));
vi.mock(import("@/lib/jobs/get-config"), () => ({ chatgptImportEnabled: () => false }));
vi.mock(import("@/lib/jobs/get-workspace"), () => ({ loadJobs: mocks.loadJobs }));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("@/features/jobs/JobsClient"), () => ({ JobsClient: () => null }) as any);
vi.mock(import("@/actions/jobs/actions"), () => ({
  changeJobAction: vi.fn(),
  importJobResearchAction: vi.fn(),
  loadJobsAction: vi.fn(),
}));

import JobsPage from "@/app/(studio-internal)/studio/jobs/page";

const request = { searchParams: Promise.resolve({ tab: "tracker" }) };
describe("Private job tracker", () => {
  afterEach(cleanup);
  beforeEach(() => vi.resetAllMocks());
  it("loads the requested tracker only for the verified workspace", async () => {
    const workspace = { user: { id: "owner" } };
    mocks.requireWorkspace.mockResolvedValue(workspace);
    mocks.loadJobs.mockResolvedValue({ applications: [], jobs: [] });
    const page = await JobsPage(request);
    expect(page.props.initialTab).toBe("tracker");
    expect(mocks.loadJobs).toHaveBeenCalledExactlyOnceWith(workspace);
  });
  it("never loads matches without workspace access", async () => {
    mocks.requireWorkspace.mockRejectedValue(Object.create(ProfileAccessError.prototype));
    await expect(JobsPage(request)).rejects.toMatchObject({
      digest: expect.stringContaining(";/login;"),
    });
    expect(mocks.loadJobs).not.toHaveBeenCalled();
  });

  it.each([
    ["tracker", "/studio/jobs?tab=tracker"],
    ["discover", "/studio/jobs?tab=discover"],
    ["linkedin", "/studio/jobs?tab=linkedin"],
    ["//outside.test", "/studio/jobs"],
    [["saved", "tracker"], "/studio/jobs"],
  ] as const)("shows a page-level failure and safe retry for %j", async (tab, href) => {
    mocks.requireWorkspace.mockResolvedValue({ user: { id: "owner" } });
    mocks.loadJobs.mockRejectedValue(new Error("Fixture storage failure"));

    render(
      await JobsPage({
        searchParams: Promise.resolve({ tab: typeof tab === "string" ? tab : [...tab] }),
      }),
    );

    const heading = screen.getByRole("heading", { level: 1, name: "Job Hunter" });
    expect(screen.getByRole("alert").contains(heading)).toBe(true);
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe(href);
    expect(screen.queryByText("Fixture storage failure")).toBeNull();
  });
});
