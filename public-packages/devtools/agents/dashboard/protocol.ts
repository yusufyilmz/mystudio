import type { ExternalInstall } from "../skills/registry-install.ts";
import { plainObject } from "../skills/registry-lock.ts";
import type { Page } from "./view.ts";

const idShape = /^[0-9a-f]{12}$/;
const ticketShape = /^[0-9a-f]{32}$/;
type Context = { days: number; page: Page };

export type DashboardRequest = Context &
  (
    | { action: "list" }
    | { action: "legacy-toggle"; id: string; enabled: boolean }
    | { action: "enable" | "disable" | "remove-preview"; ids: string[] }
    | { action: "remove"; ids: string[]; confirmation: string }
    | { action: "find"; query: string; owner?: string }
    | { action: "shared-preview"; names: string[] }
    | { action: "external-preview"; selection: ExternalInstall }
    | { action: "shared-install"; confirmation: string }
    | { action: "external-install"; confirmation: string }
  );

function hasOnly(value: Record<string, unknown>, ...keys: string[]) {
  return Object.keys(value).every((key) => key === "page" || key === "days" || keys.includes(key));
}

function text(value: unknown, limit: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= limit &&
    !/\p{Cc}/u.test(value)
  );
}

function names(value: unknown, max = 50): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= max &&
    value.every((name: unknown) => text(name, 128))
  );
}

function installRequest(
  value: Record<string, unknown>,
  context: Context,
): DashboardRequest | undefined {
  const { action } = value;
  if (
    action === "find" &&
    hasOnly(value, "action", "query", "owner") &&
    text(value.query, 100) &&
    (value.owner === undefined || text(value.owner, 39))
  )
    return { ...context, action, owner: value.owner, query: value.query };
  if (action === "shared-preview" && hasOnly(value, "action", "names") && names(value.names))
    return { ...context, action, names: value.names };
  if (
    action === "external-preview" &&
    hasOnly(value, "action", "agents", "scope", "skills", "source") &&
    text(value.source, 500) &&
    names(value.skills) &&
    names(value.agents) &&
    (value.scope === "project" || value.scope === "global")
  )
    return {
      ...context,
      action,
      selection: {
        agents: value.agents,
        scope: value.scope,
        skills: value.skills,
        source: value.source,
      },
    };
  if (
    (action === "shared-install" || action === "external-install") &&
    hasOnly(value, "action", "confirmation") &&
    typeof value.confirmation === "string" &&
    ticketShape.test(value.confirmation)
  )
    return { ...context, action, confirmation: value.confirmation };
  return undefined;
}

export function parseDashboardRequest(value: unknown): DashboardRequest | undefined {
  if (
    !plainObject(value) ||
    (value.page !== "skills" && value.page !== "agents" && value.page !== "ai-report") ||
    (value.days !== 1 && value.days !== 7 && value.days !== 30)
  )
    return;
  const context: Context = { days: value.days, page: value.page };
  if (value.action === undefined) {
    if (hasOnly(value)) return { ...context, action: "list" };
    if (
      value.page !== "ai-report" &&
      hasOnly(value, "id", "enabled") &&
      typeof value.id === "string" &&
      idShape.test(value.id) &&
      typeof value.enabled === "boolean"
    )
      return { ...context, action: "legacy-toggle", enabled: value.enabled, id: value.id };
    return;
  }
  if (value.action === "list" && hasOnly(value, "action")) return { ...context, action: "list" };
  if (value.page !== "skills") return;
  const install = installRequest(value, context);
  if (install) return install;
  if (
    !Array.isArray(value.ids) ||
    !value.ids.length ||
    value.ids.length > 500 ||
    !value.ids.every((id: unknown) => typeof id === "string" && idShape.test(id))
  )
    return;
  const ids = [...new Set(value.ids as string[])];
  if (
    (value.action === "enable" ||
      value.action === "disable" ||
      value.action === "remove-preview") &&
    hasOnly(value, "action", "ids")
  )
    return { ...context, action: value.action, ids };
  if (
    value.action === "remove" &&
    hasOnly(value, "action", "ids", "confirmation") &&
    typeof value.confirmation === "string" &&
    ticketShape.test(value.confirmation)
  )
    return { ...context, action: value.action, confirmation: value.confirmation, ids };
  return undefined;
}
