import { describe, expect, it, vi } from "vitest";

import Apps from "./apps/page";
import Images from "./images/page";
import Languages from "./languages/page";
import Builder from "./page";
import Audience from "./pages/[pageId]/audience/page";
import Release from "./release/page";
import Settings from "./settings/page";

const mocks = vi.hoisted(() => ({
  assets: vi.fn(),
  pages: vi.fn(),
  review: vi.fn(),
  site: vi.fn(),
  usage: vi.fn(),
}));
vi.mock(
  import("@/lib/pageforge/access/builder-access"),
  () =>
    ({
      requirePageForgeBuilder: async () => ({
        listPages: mocks.pages,
        readSite: mocks.site,
        usage: mocks.usage,
      }),
    }) as any,
);
vi.mock(
  import("@internal/lib/services/pageforge-releases"),
  () =>
    ({
      getPageForgeReleases: async () => ({ listAssets: mocks.assets, review: mocks.review }),
    }) as any,
);
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("../actions"), () => ({
  changeImageApproval: vi.fn(),
  claimSiteHandle: vi.fn(),
  saveSiteSettings: vi.fn(),
}));
const siteId = "10000000-0000-4000-8000-000000000001";
const input = {
  params: Promise.resolve({ siteId }),
  searchParams: Promise.resolve({ editor: "simple" }),
};
describe("site management without a parent layout", () => {
  it.each([Images, Settings, Apps, Builder])(
    "checks ownership before reading related data in %s",
    async (page) => {
      mocks.site.mockResolvedValueOnce(null);
      await expect(page(input)).rejects.toThrow("404");
      expect(mocks.assets).not.toHaveBeenCalled();
      expect(mocks.pages).not.toHaveBeenCalled();
      expect(mocks.usage).not.toHaveBeenCalled();
    },
  );
  it.each([Languages, Release, Audience])(
    "rejects an unavailable owner review in %s",
    async (page) => {
      mocks.review.mockResolvedValueOnce(null);
      await expect(
        page({
          params: Promise.resolve({ pageId: siteId, siteId }),
          searchParams: Promise.resolve({}),
        }),
      ).rejects.toThrow("404");
      expect(mocks.review).toHaveBeenCalledWith(siteId);
      expect(mocks.assets).not.toHaveBeenCalled();
    },
  );
  it("only requests assets on the images page", async () => {
    mocks.site.mockResolvedValue({ settings: { title: "Example" } });
    await Settings(input);
    expect(mocks.assets).not.toHaveBeenCalled();
    await Images(input);
    expect(mocks.assets).toHaveBeenCalledExactlyOnceWith(siteId);
    expect(mocks.pages).toHaveBeenCalledTimes(1);
  });
});
