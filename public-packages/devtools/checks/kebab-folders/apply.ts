import fs from "node:fs";
import path from "node:path";

import type { RenamePlan } from "./plan.ts";

function renameDirectory(directory: string, destination: string) {
  const parent = path.dirname(directory);
  const caseOnly =
    parent === path.dirname(destination) &&
    path.basename(directory).toLowerCase() === path.basename(destination).toLowerCase();

  if (caseOnly) {
    const temporary = path.join(parent, `.${path.basename(directory)}.kebab-tmp`);
    if (fs.lstatSync(temporary, { throwIfNoEntry: false }))
      throw new Error(`Temporary path already exists: ${temporary}`);
    fs.renameSync(directory, temporary);
    fs.renameSync(temporary, destination);
    return;
  }

  fs.renameSync(directory, destination);
}

export function applyRenamePlan(plan: RenamePlan): void {
  for (const edit of plan.edits) fs.writeFileSync(edit.file, edit.next);
  for (const rename of plan.renames) renameDirectory(rename.directory, rename.destination);
}
