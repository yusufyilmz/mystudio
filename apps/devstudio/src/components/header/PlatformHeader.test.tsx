import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { PlatformHeader } from "./PlatformHeader";

const render = (signedIn: boolean) =>
  renderToStaticMarkup(
    <PlatformHeader
      accountMenu={<button type="button">Profile menu</button>}
      homeAction={{ href: signedIn ? "/studio" : "/login", signedIn }}
      locale="tr"
    />,
  );

describe("PlatformHeader", () => {
  it("passes the page language and shows a profile menu only when signed in", () => {
    expect(render(true)).toContain("Dili değiştir");
    expect(render(false)).toContain("Dili değiştir");
    expect(render(true)).toContain("Profile menu");
    expect(render(true)).not.toContain("Giriş yap");
    expect(render(false)).not.toContain("Profile menu");
    expect(render(false)).toContain("Giriş yap");
  });
});
