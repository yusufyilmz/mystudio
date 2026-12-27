import { renderToStaticMarkup } from "react-dom/server";

import { expect, it, vi } from "vitest";

import { RouteOverlay } from "./RouteOverlay";

const pathname = vi.hoisted(() => vi.fn());
vi.mock(import("next/navigation"), () => ({ usePathname: pathname }));

it.each([
  ["/login", "/tr"],
  ["/studio/chat", "/studio/account"],
])("hides the retained %s slot after navigation to %s", (path, next) => {
  const slot = <RouteOverlay path={path}>Overlay</RouteOverlay>;
  pathname.mockReturnValue(path);
  expect(renderToStaticMarkup(slot)).toBe("Overlay");
  pathname.mockReturnValue(next);
  expect(renderToStaticMarkup(slot)).toBe("");
});
