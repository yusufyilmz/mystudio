import type { SkillScope, Workspace } from "../dashboard/inventory.ts";
import {
  pathMatchesSkill,
  previewSkillOperations,
  resolveScope,
  type SkillSelection,
} from "./management.ts";
import { plainObject } from "./registry-lock.ts";

function planField(row: Record<string, unknown>, key: string, index: number) {
  const value = row[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !value.trim() || /\p{Cc}/u.test(value))
    throw new Error(`Invalid plan row ${index}: ${key} must be a non-empty string.`);
  return value;
}

type PlanRow = SkillSelection | (Omit<SkillSelection, "action"> & { action: "keep" });

export function parseCleanupPlan(input: unknown): PlanRow[] {
  if (
    !plainObject(input) ||
    !Array.isArray(input.skills) ||
    (input.summary !== undefined && !plainObject(input.summary))
  )
    throw new Error("Invalid cleanup plan: expected an object with a skills array.");

  return input.skills.flatMap((row: unknown, offset: number): PlanRow[] => {
    const index = offset + 1;
    if (!plainObject(row)) throw new Error(`Invalid plan row ${index}: expected an object.`);
    const name = planField(row, "name", index);
    const id = planField(row, "id", index);
    const path = planField(row, "path", index);
    const selector = id ?? name;
    if (!selector) throw new Error(`Invalid plan row ${index}: provide a name or ID.`);
    let scope: SkillScope | undefined;
    try {
      scope = resolveScope({ scope: planField(row, "scope", index) });
    } catch {
      throw new Error(`Invalid plan row ${index}: invalid scope.`);
    }
    const action = row.action === "delete" ? "remove" : row.action;
    if (action !== "keep" && action !== "enable" && action !== "disable" && action !== "remove")
      throw new Error(`Invalid plan row ${index}: unsupported action.`);
    return [
      {
        action,
        by: id ? "id" : "name",
        expectedName: id ? name : undefined,
        path,
        scope,
        selector,
      },
    ];
  });
}

export function resolveCleanupPlan(ws: Workspace, plan: PlanRow[], scope?: SkillScope) {
  const selections: SkillSelection[] = [];
  const keep: Omit<SkillSelection, "action">[] = [];
  for (const selection of plan) {
    if (selection.action === "keep") keep.push(selection);
    else {
      if (scope && selection.scope && selection.scope !== scope)
        throw new Error("A plan row conflicts with the requested scope.");
      selections.push({ ...selection, scope: selection.scope ?? scope });
    }
  }
  const operations = previewSkillOperations(ws, selections);
  for (const row of keep) {
    const overlap = operations.some(
      (target) =>
        (row.by === "id" ? target.id === row.selector : target.name === row.selector) &&
        (!row.scope || row.scope === target.scope) &&
        (!row.path || pathMatchesSkill(target, row.path)),
    );
    if (overlap) throw new Error("A keep row conflicts with another action for the same skill.");
  }
  return operations;
}
