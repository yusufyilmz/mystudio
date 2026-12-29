import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveCollection, saveCollectionEntry } from "./collections";

const mocks = vi.hoisted(() => ({ revalidate: vi.fn(), save: vi.fn(), saveEntry: vi.fn() }));
vi.mock(import("next/cache"), () => ({ revalidatePath: mocks.revalidate }));
vi.mock(import("@/lib/pageforge/access/builder-access"), () => ({
  requirePageForgeBuilder: vi.fn().mockResolvedValue({}),
}));
vi.mock(import("@internal/lib/services/pageforge-collections"), () => ({
  getPageForgeCollections: vi
    .fn()
    .mockResolvedValue({ save: mocks.save, saveEntry: mocks.saveEntry }),
}));

const siteId = "10000000-0000-4000-8000-000000000001";
const href = `/studio/sites/${siteId}/collections`;

function fields(values: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
}

describe("Collection navigation invalidation", () => {
  beforeEach(() => {
    mocks.revalidate.mockClear();
  });

  it("refreshes the collection list after a successful save", async () => {
    const form = fields({ kind: "post", revision: "0", slug: "notes", title: "Notes" });
    await expect(saveCollection(siteId, undefined, form)).rejects.toMatchObject({
      digest: expect.stringContaining(`${href}/notes?result=saved;`),
    });
    expect(mocks.revalidate).toHaveBeenCalledExactlyOnceWith(href, "layout");
  });

  it("refreshes the entry data and returns to the saved entry", async () => {
    const form = fields({
      body: "An update from the team",
      revision: "0",
      slug: "today",
      status: "draft",
      summary: "An update",
      tags: "",
      title: "Today",
    });
    await expect(saveCollectionEntry(siteId, "notes", undefined, form)).rejects.toMatchObject({
      digest: expect.stringContaining(`${href}/notes/today?result=saved;`),
    });
    expect(mocks.revalidate).toHaveBeenCalledExactlyOnceWith(href, "layout");
  });

  it("does not invalidate the layout on invalid form input", async () => {
    await expect(saveCollection(siteId, undefined, new FormData())).rejects.toMatchObject({
      digest: expect.stringContaining(`${href}?result=invalid;`),
    });
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });
});
