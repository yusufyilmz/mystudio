import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { PlatformHeader, type PlatformHeaderProps } from "./PlatformHeader";

const render = (props: Partial<PlatformHeaderProps>) =>
  renderToStaticMarkup(
    <PlatformHeader
      accountMenu={<button type="button">Profile menu</button>}
      locale="tr"
      signInHref="/login"
      {...props}
    />,
  );

describe("PlatformHeader", () => {
  it("passes the page language and shows a profile menu only when signed in", () => {
    const member = render({ signedIn: true });
    const guest = render({});
    expect(member).toContain("Dili değiştir");
    expect(guest).toContain("Dili değiştir");
    expect(member).toContain("Profile menu");
    expect(member).not.toContain("Giriş yap");
    expect(guest).not.toContain("Profile menu");
    expect(guest).toContain("Giriş yap");
  });

  it("uses in-page anchors only when the homepage is showing", () => {
    expect(render({ homePage: true, signedIn: false })).toContain('href="#examples"');
    expect(render({ homePage: false, signedIn: true })).toContain('href="/tr#examples"');
    expect(render({ signInHref: undefined })).not.toContain('href="/login"');
  });
});
