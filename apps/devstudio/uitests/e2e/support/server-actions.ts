import { readFile } from "node:fs/promises";

import { expect, type Page, type Route } from "@playwright/test";

// Next assigns new action IDs on each build.
export async function actionNames(): Promise<Record<string, { exportedName: string }>> {
  const manifest = JSON.parse(
    await readFile(".next/server/server-reference-manifest.json", "utf8"),
  );
  return manifest.node;
}

export async function expectSignedOutDenial(page: Page, action: string) {
  const id = Object.entries(await actionNames()).find(
    ([, entry]) => entry.exportedName === action,
  )?.[0];
  if (!id) throw new Error(`Missing server action: ${action}`);
  await page.context().clearCookies();
  // APIRequestContext bypasses the page's mocked actions.
  const response = await page.request.post(page.url(), {
    data: "[]",
    headers: {
      accept: "text/x-component",
      "content-type": "text/plain;charset=UTF-8",
      "next-action": id,
      origin: new URL(page.url()).origin,
    },
  });
  const result = await response.text();
  expect(result).toContain('"ok":false');
  expect(result).toContain('"status":403');
}

export async function trackProfileSaves(page: Page) {
  const actions = await actionNames();
  let saves = 0;
  page.on("request", (request) => {
    if (actions[request.headers()["next-action"] ?? ""]?.exportedName === "saveProfileAction")
      saves++;
  });
  return () => saves;
}

export async function mockCvActions(page: Page, extract: () => object) {
  const actions = await actionNames();
  await page.route(/\/edit(\?.*)?$/, (route) => {
    switch (actions[route.request().headers()["next-action"] ?? ""]?.exportedName) {
      case "cvImportStatusAction":
        return respondToAction(route, { enabled: true });
      case "cvImportExtractAction":
        return respondToAction(route, extract());
      default:
        return route.fallback();
    }
  });
}

// An action-only Flight response leaves the current route tree intact.
export function respondToAction(route: Route, result: object) {
  return route.fulfill({
    body: `0:${JSON.stringify({ a: { ok: true, ...result } })}\n`,
    contentType: "text/x-component",
  });
}
