import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { workspace } from "../dashboard/inventory.ts";

export function skillFixture() {
  const home = mkdtempSync(join(realpathSync(tmpdir()), "devtools-skills-"));
  function write(path: string, text = "# Sample") {
    const file = join(home, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    return file;
  }
  write("repo/.git/HEAD", "");
  write("repo/app/.fixture", "");
  const ws = {
    ...workspace(join(home, "repo/app"), home),
    claude: join(home, ".claude"),
    codex: join(home, ".codex"),
    systemSkills: join(home, "system/skills"),
  };
  return { cleanup: () => rmSync(home, { force: true, recursive: true }), write, ws };
}
