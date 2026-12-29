import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(async () => ({ error: null })),
  secret: crypto.randomUUID(),
}));
vi.mock(import("@/lib/jobs/get-config"), () => ({
  jobAlertConfig: () => ({ domain: "jobs.example.test", secret: mocks.secret }),
  jobStorageSettings: () => ({ serviceRoleKey: "test-placeholder", url: "https://example.test" }),
}));
vi.mock(
  import("@supabase/supabase-js"),
  () =>
    ({
      createClient: () => ({ rpc: mocks.rpc }),
    }) as any,
);

import { POST } from "@/app/api/jobs/linkedin/route";

function relay(body: object, token: string = mocks.secret) {
  return new Request("https://app.example.test/api/jobs/linkedin", {
    body: JSON.stringify(body),
    headers: { Authorization: `Bearer ${token}` },
    method: "POST",
  });
}

const address = crypto.randomUUID();
const email = {
  recipient: `alerts+${address}@jobs.example.test`,
  text: "See https://www.linkedin.com/comm/jobs/view/123?trk=alert",
  verifiedSender: "person@example.test",
};

describe("LinkedIn email relay endpoint", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects unsigned requests", async () => {
    expect((await POST(relay(email, "incorrect"))).status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("sends only normalized listing data to the database", async () => {
    expect((await POST(relay(email))).status).toBe(202);
    expect(mocks.rpc).toHaveBeenCalledWith("enqueue_linkedin_alert", {
      address_token: address,
      candidates: [
        {
          id: expect.stringMatching(/^[0-9a-f]{64}$/),
          listing: { sourceId: "123", title: "", url: "https://www.linkedin.com/jobs/view/123/" },
        },
      ],
      verified_sender: "person@example.test",
    });
  });
});
