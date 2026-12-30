import { readFileSync } from "node:fs";

import { mergeBase, resolveCommit } from "./affected.ts";
import { pullRequestBase } from "./base.ts";
import { runScripts } from "./scripts.ts";

const zeroSha = /^0+$/;

type ResolveRef = (ref: string) => string | undefined;

/** Git supplies the actual remote ref on stdin, even if the tracking ref is stale. */
export function selectPushBase(
  input: string,
  head: string,
  remote: string,
  mergeBase: ResolveRef,
  resolveCommit: ResolveRef,
  branch = "main",
): { base: string | undefined } | { skip: true } {
  const branches = input
    .trim()
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .filter(
      ([, local, remoteRef]) =>
        remoteRef?.startsWith("refs/heads/") && local && !zeroSha.test(local),
    );
  if (branches.length === 0) return { skip: true };
  if (branches.some(([, local]) => local !== head)) {
    throw new Error(
      "Push branches from their checked-out commit so pre-push checks the correct code.",
    );
  }
  const bases = branches.map(([, , , previous]) => {
    if (!previous || zeroSha.test(previous)) return mergeBase(`refs/remotes/${remote}/${branch}`);
    // A force-push or missing history requires full checks, not a narrower diff.
    const commit = resolveCommit(previous);
    return commit && mergeBase(commit) === commit ? commit : undefined;
  });
  const first = bases[0];
  return { base: bases.every((base) => base === first) ? first : undefined };
}

export function runChangedChecks(
  scripts: string[],
  ref: string,
  { dryRun, hook }: { dryRun?: boolean; hook?: string },
): number {
  const head = resolveCommit("HEAD");
  if (!head) throw new Error("Cannot resolve HEAD for changed checks.");
  let base: string | undefined;
  if (hook) {
    const selection = selectPushBase(
      readFileSync(0, "utf8"),
      head,
      hook,
      mergeBase,
      resolveCommit,
      pullRequestBase().branch,
    );
    if ("skip" in selection) return 0;
    base = selection.base;
  } else {
    base = mergeBase(ref);
  }
  console.info(`Comparing with ${base ?? "nothing, so every check runs in full"}`);
  return runScripts(hook ? "pre-push" : "changed", scripts, { base, dryRun, head });
}
