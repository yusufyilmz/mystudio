import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { createInterface } from "node:readline";

import { clean, inside, type Workspace } from "./inventory.ts";

// Standard API USD per million tokens, excluding tools, batch and special tiers.
// https://platform.claude.com/docs/en/about-claude/pricing
// https://developers.openai.com/api/docs/pricing
function rates(model: string) {
  const name = model.replace(/-\d{8}$/, "");
  if (/^claude-opus-4-[5678]$/.test(name)) return [5, 25] as const;
  if (/^claude-sonnet-4(-[56])?$/.test(name)) return [3, 15] as const;
  if (name === "claude-haiku-4-5") return [1, 5] as const;
  if (name === "gpt-5.3-codex") return [1.75, 14] as const;
  if (name === "gpt-5.4") return [2.5, 15] as const;
  if (name === "gpt-5.5") return [5, 30] as const;
  return undefined;
}

const count = (n: unknown) => (typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : 0);
const record = (obj: unknown): Record<string, unknown> =>
  obj && typeof obj === "object" ? (obj as Record<string, unknown>) : {};

async function* logs(dir: string, onError: () => void, depth = 0): AsyncGenerator<string> {
  if (depth > 6) return;
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") onError();
      return [];
    },
  )) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* logs(path, onError, depth + 1);
    else if (entry.isFile() && entry.name.endsWith(".jsonl")) yield path;
  }
}

function totals() {
  return { cached: 0, cost: 0, events: 0, input: 0, output: 0, unknown: 0, writes: 0 };
}

export async function report(ws: Workspace, days: number, now = Date.now()) {
  const cutoff = now - days * 86400000;
  const total = totals();
  const models = new Map<string, ReturnType<typeof totals>>();
  const sessions = new Set<string>();
  const seen = new Set<string>();
  const latest = new Map<string, { model: string; time: number; context: number; limit: number }>();
  const daily = Array.from({ length: days }, () => 0);
  let skipped = 0;
  async function scan(file: string, provider: string) {
    if ((await stat(file)).mtimeMs < cutoff) return;
    let cwd = "";
    let model = "";
    let session = file;
    let previous = "";
    const lines = createInterface({
      crlfDelay: Number.POSITIVE_INFINITY,
      input: createReadStream(file),
    });
    for await (const line of lines) {
      if (
        !line.includes('"usage"') &&
        !line.includes('"session_meta"') &&
        !line.includes('"turn_context"') &&
        !line.includes('"token_count"')
      )
        continue;
      let event: Record<string, unknown>;
      try {
        event = record(JSON.parse(line));
      } catch {
        skipped++;
        continue;
      }
      const payload = record(event.payload);
      const claude = provider === "Claude";
      let usage: Record<string, unknown>;
      let limit = 0;
      if (claude) {
        if (event.type !== "assistant" || typeof event.cwd !== "string") continue;
        cwd = event.cwd;
        const message = record(event.message);
        usage = record(message.usage);
        model = String(message.model ?? "unknown");
        session = String(event.sessionId || file);
        if (!inside(ws.cwd, cwd)) continue;
        const key = message.id && JSON.stringify([message.id, event.requestId]);
        if (typeof key === "string") {
          if (seen.has(key)) continue;
          seen.add(key);
        }
      } else {
        if (event.type === "session_meta" || event.type === "turn_context") {
          if (typeof payload.cwd === "string") cwd = payload.cwd;
          if (typeof payload.model === "string") model = payload.model;
          if (event.type === "session_meta") session = String(payload.id || file);
          continue;
        }
        if (event.type !== "event_msg" || payload.type !== "token_count") continue;
        const info = record(payload.info);
        const signature = JSON.stringify(info.total_token_usage);
        if (signature && signature === previous) continue;
        previous = signature;
        usage = record(info.last_token_usage);
        limit = count(info.model_context_window);
      }
      const time = Date.parse(String(event.timestamp));
      if (
        !Number.isFinite(time) ||
        time < cutoff ||
        time > now ||
        !isAbsolute(cwd) ||
        !inside(ws.cwd, cwd)
      )
        continue;
      const cached = count(claude ? usage.cache_read_input_tokens : usage.cached_input_tokens);
      const input = Math.max(0, count(usage.input_tokens) - (claude ? 0 : cached));
      const writes = count(usage.cache_creation_input_tokens);
      const hour = Math.min(writes, count(record(usage.cache_creation).ephemeral_1h_input_tokens));
      const output = count(usage.output_tokens);
      const tokens = input + cached + writes + output;
      if (!tokens) continue;
      const name = clean(model || "unknown").slice(0, 100);
      const rate = rates(name);
      const key = `${provider} / ${name}`;
      const row = models.get(key) ?? totals();
      models.set(key, row);
      sessions.add(provider + session);
      for (const target of [total, row]) {
        target.events++;
        target.input += input;
        target.cached += cached;
        target.writes += writes;
        target.output += output;
        if (!rate) target.unknown++;
        else
          target.cost +=
            (rate[0] * (input + cached * 0.1 + writes * 1.25 + hour * 0.75) + rate[1] * output) /
            1e6;
      }
      const day = Math.min(days - 1, Math.floor((time - cutoff) / 86400000));
      daily[day] = (daily[day] ?? 0) + tokens;
      if ((latest.get(provider)?.time ?? 0) < time)
        latest.set(provider, { context: tokens, limit, model: name, time });
    }
  }
  for (const [provider, dir] of [
    ["Claude", join(ws.claude, "projects")],
    ["Codex", join(ws.codex, "sessions")],
  ] as const) {
    for await (const file of logs(dir, () => {
      skipped++;
    })) {
      try {
        await scan(file, provider);
      } catch {
        skipped++;
      }
    }
  }
  return {
    daily,
    days,
    latest: [...latest].map(([provider, row]) => ({ provider, ...row })),
    models: [...models].map(([name, row]) => ({ name, ...row })),
    sessions: sessions.size,
    skipped,
    total,
  };
}

export type Report = Awaited<ReturnType<typeof report>>;

export function money(row: Report["total"]) {
  if (row.events === row.unknown) return "Unavailable";
  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 4,
    style: "currency",
  }).format(row.cost);
}

export function printReport(data: Report) {
  const { total, sessions, days, latest, models } = data;
  console.log(`Last ${days} days · ${sessions} sessions · ${total.events} usage records`);
  if (!sessions) console.log("No matching usage recorded in local Claude or Codex logs.");
  console.log(
    `Estimated API cost ${money(total)} · ${total.unknown} unpriced records · ${data.skipped} skipped`,
  );
  console.log("Standard rates only. Subscription charges and tool fees are excluded.");
  for (const item of latest) {
    console.log(
      `${item.provider} · ${item.model} · last seen ${new Date(item.time).toLocaleString()}`,
    );
    console.log(
      `Last turn context estimate ${item.context} tokens` +
        (item.limit
          ? ` / ${item.limit} (${Math.round((item.context * 100) / item.limit)}%)`
          : " · limit unknown"),
    );
  }
  for (const row of models) {
    console.log(
      `${row.name} · ${money(row)} · ${row.input} fresh input · ${row.cached} cache reads · ${row.writes} writes · ${row.output} output`,
    );
  }
}
