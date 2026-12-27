import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it, vi } from "vitest";

import { HomeHeader } from "./HomeHeader";

vi.mock("@/actions/account/save-account-locale", () => ({ saveAccountLocaleAction: vi.fn() }));
vi.mock("./PlatformHeader", () => ({
  PlatformHeader: ({ accountMenu, locale }: { accountMenu?: ReactNode; locale: string }) => (
    <div>
      {locale}
      {accountMenu}
    </div>
  ),
}));

const render = (signedIn: boolean) =>
  renderToStaticMarkup(
    <HomeHeader
      accountMenu={<button type="button">Profile menu</button>}
      action={{ href: "/studio", label: "Open", signedIn }}
      locale="tr"
    />,
  );

describe("HomeHeader", () => {
  it("passes the page language and shows a profile menu only when signed in", () => {
    expect(render(true)).toContain("Profile menu");
    expect(render(false)).toBe("<div>tr</div>");
  });
});
