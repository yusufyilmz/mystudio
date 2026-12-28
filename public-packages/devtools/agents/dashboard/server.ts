import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer, type RequestListener } from "node:http";
import { isDeepStrictEqual } from "node:util";

import { installSkills, previewSharedInstall } from "../skills/install.ts";
import {
  executeSkillOperations,
  previewSkillOperations,
  type SkillOperation,
} from "../skills/management.ts";
import {
  registry as defaultRegistry,
  enrichSkills,
  type SkillRegistry,
} from "../skills/registry.ts";
import {
  type ExternalInstall,
  installExternalSkills,
  type ProviderApi,
  previewExternalInstall,
  providerAgents,
  searchExternalSkills,
} from "../skills/registry-install.ts";
import { clean, inventory, toggle, type Workspace } from "./inventory.ts";
import { parseDashboardRequest } from "./protocol.ts";
import { report } from "./report.ts";
import { listView, type Page, reportView, shell } from "./view.ts";

const bodyLimit = 64 * 1024;

type PreviewTicket =
  | { kind: "remove"; operations: SkillOperation[] }
  | { kind: "shared-install"; names: string[]; preview: ReturnType<typeof previewSharedInstall> }
  | { kind: "external-install"; selection: ExternalInstall };
type Ticket = { expires: number } & PreviewTicket;

export function createDashboardHandler(
  ws: Workspace,
  {
    days,
    host,
    page,
    providerApi,
    registry = defaultRegistry,
    token,
  }: {
    host: () => string;
    page: Page;
    days: number;
    token: string;
    registry?: SkillRegistry;
    providerApi?: ProviderApi;
  },
): RequestListener {
  const previews = new Map<string, Ticket>();
  let installing = false;
  function remember(preview: PreviewTicket) {
    if (previews.size >= 24) {
      const first = previews.keys().next().value;
      if (first) previews.delete(first);
    }
    const confirmation = randomBytes(16).toString("hex");
    previews.set(confirmation, { ...preview, expires: Date.now() + 5 * 60_000 });
    return confirmation;
  }
  function take(confirmation: string) {
    const pending = previews.get(confirmation);
    previews.delete(confirmation);
    return pending && pending.expires >= Date.now() ? pending : undefined;
  }
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const fail = (status: number) => res.writeHead(status).end();
    const json = (status: number, data: object) =>
      res
        .writeHead(status, { "Content-Type": "application/json; charset=utf-8" })
        .end(JSON.stringify({ cwd: ws.cwd, ...data }));
    if (req.url !== "/" || req.headers.host !== host()) return fail(404);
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
      req.headers.origin !== `http://${host()}` ||
      req.headers["x-devtools"] !== token ||
      req.headers["content-type"] !== "application/json"
    )
      return fail(403);

    let input: unknown;
    try {
      if (Number(req.headers["content-length"]) > bodyLimit) return fail(413);
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += bytes.length;
        if (size > bodyLimit) {
          req.resume();
          return fail(413);
        }
        chunks.push(bytes);
      }
      input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      return fail(400);
    }
    const request = parseDashboardRequest(input);
    if (!request) return fail(400);
    try {
      if (request.action === "list") {
        const html =
          request.page === "ai-report"
            ? reportView(await report(ws, request.days))
            : request.page === "skills"
              ? listView(
                  "skills",
                  enrichSkills(inventory("skills", ws), ws, registry),
                  providerAgents(providerApi),
                )
              : listView("agents", inventory("agents", ws));
        return json(200, { html });
      }
      if (request.action === "legacy-toggle" && request.page === "agents") {
        toggle("agents", ws, request.id, request.enabled);
        return json(200, {});
      }

      if (request.action === "find")
        return json(200, {
          matches: await searchExternalSkills(request.query, request.owner, providerApi),
        });
      if (installing)
        return json(409, {
          message: "An installation is in progress. Try again when it finishes.",
        });
      if (request.action === "shared-preview") {
        if (ws.root === ws.home)
          throw new Error("Project and User scope overlap here. Choose a project folder.");
        const preview = previewSharedInstall(ws.root, request.names);
        return json(200, {
          confirmation: remember({ kind: "shared-install", names: request.names, preview }),
          preview,
        });
      }
      if (request.action === "external-preview") {
        const preview = await previewExternalInstall(ws, request.selection, providerApi);
        return json(200, {
          confirmation: remember({ kind: "external-install", selection: request.selection }),
          preview,
        });
      }
      if (request.action === "shared-install" || request.action === "external-install") {
        const pending = take(request.confirmation);
        if (!pending || pending.kind !== request.action)
          return json(409, {
            message: "The install preview expired. Preview the selection again.",
          });
        installing = true;
        try {
          if (pending.kind === "shared-install") {
            const current = previewSharedInstall(ws.root, pending.names);
            if (!isDeepStrictEqual(current, pending.preview))
              return json(409, {
                message: "The shared files changed. Preview the selection again.",
              });
            const errors: string[] = [];
            const code = installSkills(
              ws.root,
              pending.names,
              {},
              { error: (message) => errors.push(clean(String(message))), info: () => {} },
            );
            if (code !== 0)
              return json(409, {
                message: errors.join(" ") || "Shared installation was incomplete.",
              });
            return json(200, {
              results: current.map(({ files, name }) => ({
                name,
                status: files.length ? "changed" : "unchanged",
              })),
            });
          }
          return json(200, {
            results: await installExternalSkills(ws, pending.selection, providerApi),
          });
        } finally {
          installing = false;
        }
      }

      const ids = request.action === "legacy-toggle" ? [request.id] : request.ids;
      const action =
        request.action === "legacy-toggle"
          ? request.enabled
            ? "enable"
            : "disable"
          : request.action === "remove-preview"
            ? "remove"
            : request.action;
      const operations = previewSkillOperations(
        ws,
        ids.map((selector) => ({ action, by: "id", selector })),
      );
      if (request.action === "remove-preview") {
        const results = executeSkillOperations(ws, operations, { dryRun: true, registry });
        if (results.some(({ status }) => status === "failed")) return json(409, { results });
        return json(200, { confirmation: remember({ kind: "remove", operations }), results });
      }
      if (request.action === "remove") {
        const pending = take(request.confirmation);
        if (pending?.kind !== "remove" || !isDeepStrictEqual(pending.operations, operations))
          return json(409, {
            message: "The remove preview expired or changed. Preview the current selection again.",
          });
      }
      const results = executeSkillOperations(ws, operations, {
        confirmed: request.action === "remove",
        registry,
      });
      return json(200, { results });
    } catch (error) {
      return json(409, {
        message: error instanceof Error ? clean(error.message) : "Unable to update skills.",
      });
    }
  };
}

export async function serve(page: Page, ws: Workspace, days: number, open: boolean) {
  const token = randomBytes(32).toString("hex");
  let host = "";
  const server = createServer(createDashboardHandler(ws, { days, host: () => host, page, token }));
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
