import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { headers } from "next/headers";

const loopbackHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;

export async function readDevAccount() {
  if (process.env.NODE_ENV !== "development") return;

  const request = await headers();
  const host = request.get("host") ?? "";
  if (!loopbackHost.test(host) || !loopbackHost.test(request.get("x-forwarded-host") ?? host)) {
    return;
  }

  // The Studio dev server runs from apps/devstudio. The account file lives at the workspace root.
  const file = await readFile(resolve(process.cwd(), "../..", ".env.dev-accounts"), "utf8").catch(
    () => "",
  );
  const { TEST_EMAIL: email, TEST_PASSWORD: password } = parseEnv(file);
  return email && password ? { email, password } : undefined;
}
