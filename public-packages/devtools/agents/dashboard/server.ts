import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";

import { inventory, toggle, type Workspace } from "./inventory.ts";
import { report } from "./report.ts";
import { listView, type Page, reportView, shell } from "./view.ts";

export async function serve(page: Page, ws: Workspace, days: number, open: boolean) {
  const token = randomBytes(32).toString("hex");
  let host = "";
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const fail = (status: number) => res.writeHead(status).end();
    if (req.url !== "/" || req.headers.host !== host) return fail(404);
    if (req.method === "GET") {
      const nonce = randomBytes(18).toString("hex");
      res.setHeader(
        "Content-Security-Policy",
        `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
      );
      return res
        .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
        .end(shell(page, nonce, days));
    }
    if (
      req.method !== "POST" ||
      req.headers.origin !== `http://${host}` ||
      req.headers["x-devtools"] !== token ||
      req.headers["content-type"] !== "application/json"
    )
      return fail(403);
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1024) return fail(413);
      }
      const { page: kind, days: period, id, enabled } = JSON.parse(body);
      if (![1, 7, 30].includes(period)) return fail(400);
      let html = "";
      if (kind === "ai-report" && id === undefined) {
        html = reportView(await report(ws, period));
      } else if (kind === "skills" || kind === "agents") {
        if (id === undefined) html = listView(kind, inventory(kind, ws));
        else if (typeof id === "string" && typeof enabled === "boolean")
          toggle(kind, ws, id, enabled);
        else return fail(400);
      } else return fail(400);
      return res
        .writeHead(200, { "Content-Type": "application/json" })
        .end(JSON.stringify({ cwd: ws.cwd, html }));
    } catch {
      return fail(409);
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Cannot determine local port");
  host = `127.0.0.1:${address.port}`;
  const url = `http://${host}/#${token}`;
  console.log(`Devtools · Ctrl+C to stop\n${url}`);
  if (open) {
    const opener =
      process.platform === "darwin"
        ? "open"
        : process.platform === "win32"
          ? "explorer.exe"
          : "xdg-open";
    const child = spawn(opener, [url], { stdio: "ignore" });
    child.on("error", () => console.warn("Open the local URL above in your browser."));
    child.unref();
  }
  return server;
}
