import {
  chmodSync,
  linkSync,
  lstatSync,
  mkdtempSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative } from "node:path";

import { projectPath } from "../../shared/repository/project.ts";
import { type FixPlan, readSnapshot, type SnapshotFile, validateControls } from "./plan-fixes.ts";
import { createPathIndex } from "./real-case.ts";

type FileChange = {
  from: string;
  to: string;
  input: SnapshotFile;
  output: Buffer;
  temporary: string;
  removed: boolean;
  installed?: { dev: number; ino: number };
};

export function destinationFiles(plan: FixPlan) {
  const moves = new Map(plan.moves.map(({ from, to }) => [from, to]));
  return new Map([...plan.inputs.keys()].map((file) => [file, moves.get(file) ?? file]));
}

function editedBytes(file: string, input: SnapshotFile, edits: FixPlan["edits"]) {
  if (!edits.length) return input.bytes;
  let text = input.bytes.toString("utf8");
  if (!Buffer.from(text).equals(input.bytes)) throw new Error(`Invalid UTF-8 in ${file}`);
  let end = text.length;
  for (const edit of edits) {
    if (
      edit.start < 0 ||
      edit.end > end ||
      edit.start >= edit.end ||
      text.slice(edit.start, edit.end) !== edit.before
    )
      throw new Error(`Stale or overlapping import edits in ${file}`);
    text = text.slice(0, edit.start) + edit.after + text.slice(edit.end);
    end = edit.start;
  }
  return Buffer.from(text);
}

function checkSource(root: string, file: string, input: SnapshotFile) {
  const current = readSnapshot(root, file);
  if (!current.bytes.equals(input.bytes) || current.mode !== input.mode)
    throw new Error(`Source changed while planning: ${file}`);
}

function checkDestination(root: string, from: string, to: string) {
  projectPath(root, to);
  const index = createPathIndex(root);
  if (
    index
      .entries(dirname(to))
      .some(
        (entry) =>
          entry.name !== basename(from) && entry.name.toLowerCase() === basename(to).toLowerCase(),
      )
  )
    throw new Error(`Destination changed while planning: ${to}`);
}

function recover(root: string, change: FileChange) {
  const { from, to, temporary, installed, removed } = change;
  if (installed) {
    const target = projectPath(root, to);
    const stat = lstatSync(target, { throwIfNoEntry: false });
    if (stat) {
      const current = readSnapshot(root, to);
      if (
        stat.ino !== installed.ino ||
        stat.dev !== installed.dev ||
        current.mode !== change.input.mode ||
        !current.bytes.equals(change.output)
      )
        throw new Error(`A concurrent edit remains in ${to}`);
      unlinkSync(target);
    }
  }
  if (removed) linkSync(join(temporary, "original"), projectPath(root, from));
}

/** Install only verified destinations. Keep original file identities until verification succeeds. */
export function applyFixPlan<T>(root: string, plan: FixPlan, verify: () => T): T {
  const changes: FileChange[] = [];
  const keep = new Set<string>();
  const edits = new Map<string, FixPlan["edits"]>();
  for (const edit of plan.edits) {
    const existing = edits.get(edit.file) ?? [];
    existing.push(edit);
    edits.set(edit.file, existing);
  }
  try {
    validateControls(root, plan);
    for (const [from, to] of destinationFiles(plan)) {
      const input = plan.inputs.get(from);
      if (!input) throw new Error(`Missing plan input for ${from}`);
      checkSource(root, from, input);
      checkDestination(root, from, to);
      const output = editedBytes(from, input, edits.get(from) ?? []);
      const temporary = mkdtempSync(join(dirname(projectPath(root, from)), ".conventions-"));
      changes.push({ from, input, output, removed: false, temporary, to });
      const staged = join(temporary, "replacement");
      writeFileSync(staged, output, { flag: "wx" });
      chmodSync(staged, input.mode);
    }
    validateControls(root, plan);
    for (const change of changes) {
      const { from, to, input, temporary } = change;
      checkSource(root, from, input);
      checkDestination(root, from, to);
      renameSync(projectPath(root, from), join(temporary, "original"));
      change.removed = true;
      const staged = join(temporary, "replacement");
      const { dev, ino } = lstatSync(staged);
      linkSync(staged, projectPath(root, to));
      change.installed = { dev, ino };
    }
    return verify();
  } catch (error) {
    const failures: string[] = [];
    for (const change of changes.slice().reverse()) {
      try {
        recover(root, change);
      } catch {
        keep.add(change.temporary);
        failures.push(`${change.from} (original stored in ${relative(root, change.temporary)})`);
      }
    }
    const message = error instanceof Error ? error.message : String(error);
    if (failures.length)
      throw new Error(`${message}. Recovery incomplete for ${failures.join(", ")}`);
    throw new Error(message);
  } finally {
    for (const { temporary } of changes) {
      if (!keep.has(temporary)) rmSync(temporary, { force: true, recursive: true });
    }
  }
}
