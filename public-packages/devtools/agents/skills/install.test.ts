import fs from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { skillCatalogs } from "../../generators/catalog/installed.ts";
import { runCli } from "../../testing/support/run-cli.ts";
import { project } from "./fixture.ts";
import { previewSharedInstall, sharedSkills } from "./install.ts";

const cli = join(import.meta.dirname, "cli.ts");
const names = Object.keys(sharedSkills);
const ui = ".agents/skills/using-mystudio-ui";

function app() {
  const f = project();
  onTestFinished(f.cleanup);
  f.write("package.json", "{}");
  for (const { marker, package: name } of Object.values(skillCatalogs)) {
    f.write(`node_modules/${name}/package.json`, '{"version":"1.0.0"}');
    f.write(
      `node_modules/${name}/CATALOG.md`,
      `<!-- BEGIN:${marker} -->\n\n${"Long row. ".repeat(3000)}\n\n<!-- END:${marker} -->\n`,
    );
  }
  return {
    ...f,
    exists: (file: string) => fs.existsSync(join(f.root, file)),
    install: (...args: string[]) => runCli(cli, ["install", ...args], { cwd: f.root }),
    read: (file: string) => fs.readFileSync(join(f.root, file), "utf8"),
    validate: () => runCli(cli, ["validate"], { cwd: f.root }),
  };
}

describe("skills install", () => {
  it("rejects the retired save-tokens skill without writing files", async () => {
    const f = app();
    expect((await f.install("save-tokens")).status).toBe(1);
    expect(f.exists(".agents")).toBe(false);
  });

  it("installs manage-skills on its own without pulling in authoring skills", async () => {
    const f = app();
    const result = await f.install("manage-skills");
    expect(result.status, result.stderr).toBe(0);
    expect(fs.readdirSync(join(f.root, ".agents/skills"))).toEqual(["manage-skills"]);
    expect((await f.validate()).status).toBe(0);
  });

  it("previews and updates only installed shared skills and their catalogs", async () => {
    const f = app();
    expect((await f.install("using-mystudio-ui", "repo-review")).status).toBe(0);
    const review = ".agents/skills/repo-review/SKILL.md";
    const original = f.read(review);
    f.write(review, `${original}\nOld instructions.\n`);
    f.write(`${ui}/references/theme.md`, "old theme\n");
    f.write(`${ui}/references/host.md`, "project notes\n");
    f.write("node_modules/@mystudio/ui/package.json", '{"version":"1.2.0"}');
    f.write(".agents/skills/custom/SKILL.md", "private\n");
    f.write(".agents/skills/repo-pr/SKILL.md.devtools-disabled", "disabled\n");
    f.write(".agents/skills/create-plan/references/host.md", "notes only\n");

    const preview = await f.install("--update", "--dry-run");
    expect(preview.status, preview.stderr).toBe(0);
    expect(preview.stdout).toContain(`Would write ${review}`);
    expect(preview.stdout).toContain(`Would write ${ui}/references/CATALOG.md`);
    expect(f.read(review)).toContain("Old instructions");
    expect(f.read(`${ui}/references/theme.md`)).toBe("old theme\n");
    expect(f.read(`${ui}/references/CATALOG.md`)).toContain("@mystudio/ui@1.0.0");

    const update = await f.install("--update");
    expect(update.status, update.stderr).toBe(0);
    expect(f.read(review)).toBe(original);
    expect(f.read(`${ui}/references/theme.md`)).not.toBe("old theme\n");
    expect(f.read(`${ui}/references/CATALOG.md`)).toContain("@mystudio/ui@1.2.0");
    expect(f.read(`${ui}/references/host.md`)).toBe("project notes\n");
    expect(f.read(".agents/skills/custom/SKILL.md")).toBe("private\n");
    expect(f.read(".agents/skills/repo-pr/SKILL.md.devtools-disabled")).toBe("disabled\n");
    expect(f.exists(".agents/skills/repo-pr/SKILL.md")).toBe(false);
    expect(f.exists(".agents/skills/create-plan/SKILL.md")).toBe(false);
    expect(f.exists(".agents/skills/using-mystudio-services")).toBe(false);
    const repeat = await f.install("--update");
    expect(repeat.status).toBe(0);
    expect(repeat.stdout).not.toContain("Wrote");
  });

  it("does nothing in an empty project and rejects names with --update", async () => {
    const f = app();
    const empty = await f.install("--update");
    expect(empty.status, empty.stderr).toBe(0);
    expect(empty.stdout).toContain("No installed shared skills");
    expect((await f.install("repo-ui", "--update")).status).toBe(1);
    expect(f.exists(".agents")).toBe(false);
  });

  it("does not reactivate disabled dependencies when updating linked skills", async () => {
    const f = app();
    expect((await f.install("compact-context")).status).toBe(0);
    const disabled = ".agents/skills/create-skill/SKILL.md";
    fs.renameSync(join(f.root, disabled), join(f.root, `${disabled}.devtools-disabled`));
    const result = await f.install("--update");
    expect(result.status, result.stderr).toBe(0);
    expect(f.exists(disabled)).toBe(false);
    expect(f.exists(`${disabled}.devtools-disabled`)).toBe(true);
  });

  it("keeps conflicting or unrelated entries in folders with shared names", async () => {
    const f = app();
    const entry = ".agents/skills/repo-review/SKILL.md";
    f.entry(
      "repo-review",
      "private review\n",
      "name: internal-review\ndescription: Private review",
    );
    const mismatch = await f.install("--update");
    expect(mismatch.status).toBe(1);
    expect(mismatch.stderr).toContain(entry);
    expect(f.read(entry)).toContain("private review");

    f.entry("repo-review", "keep both\n");
    f.write(`${entry}.devtools-disabled`, "disabled\n");
    const conflict = await f.install("--update");
    expect(conflict.status).toBe(1);
    expect(conflict.stderr).toContain(entry);
    expect(f.read(entry)).toContain("keep both");
    expect(f.read(`${entry}.devtools-disabled`)).toBe("disabled\n");
  });

  it("reports a missing installed package catalog during updates and succeeds after repair", async () => {
    const f = app();
    expect((await f.install("using-mystudio-ui")).status).toBe(0);
    const catalog = "node_modules/@mystudio/ui/CATALOG.md";
    const content = f.read(catalog);
    fs.unlinkSync(join(f.root, catalog));
    const result = await f.install("--update");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("No catalog for using-mystudio-ui");
    f.write(catalog, content);
    expect((await f.install("--update")).status).toBe(0);
  });

  it("refuses symlinked destinations before overwriting local files", async () => {
    const f = app();
    const other = f.write("other.md", "local\n");
    f.entry("repo-review");
    const entry = join(f.root, ".agents/skills/repo-review/SKILL.md");
    fs.unlinkSync(entry);
    fs.symlinkSync(other, entry);
    const result = await f.install("--update");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("symlink");
    expect(f.read("other.md")).toBe("local\n");
  });

  it("checks linked resources before changing an earlier skill in the batch", async () => {
    const f = app();
    f.entry("repo-review", "keep until safe\n");
    f.entry("using-mystudio-ui");
    const other = f.write("other/theme.md", "local\n");
    fs.symlinkSync(join(f.root, "other"), join(f.root, ui, "references"), "junction");

    const result = await f.install("--update");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("symlink");
    expect(f.read(".agents/skills/repo-review/SKILL.md")).toContain("keep until safe");
    expect(fs.readFileSync(other, "utf8")).toBe("local\n");
  });

  it("installs the named skills without repository-only files", () => {
    const f = app();
    expect(f.run("./cli.ts", "install", ...names).status).toBe(0);
    for (const [name, files] of Object.entries(sharedSkills)) {
      const installed = fs
        .readdirSync(join(f.root, ".agents/skills", name), {
          recursive: true,
          withFileTypes: true,
        })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          relative(join(f.root, ".agents/skills", name), join(entry.parentPath, entry.name)),
        )
        .sort();
      expect(installed).toEqual(
        [...files, ...(name in skillCatalogs ? ["references/CATALOG.md"] : [])].sort(),
      );
    }
  });

  it("keeps this repository out of the general skills", async () => {
    const f = app();
    await f.install(...names);
    for (const [name, files] of Object.entries(sharedSkills)) {
      if (name in skillCatalogs || name === "developing-page") continue;
      for (const file of files)
        expect(f.read(`.agents/skills/${name}/${file}`), `${name}/${file}`).not.toMatch(
          /(?<![@-])mystudio|PageForge|Mezatonline|devstudio|public-packages/i,
        );
    }
  });

  it("also installs the skills a named skill links to", async () => {
    const f = app();
    const result = await f.install("compact-context");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Also installing");
    expect(fs.readdirSync(join(f.root, ".agents/skills")).sort()).toEqual([
      "compact-context",
      "create-skill",
    ]);
  });

  it("validates each skill installed on its own", async () => {
    for (const name of names) {
      const f = app();
      f.write("DESIGN.md", "# Design\n");
      expect((await f.install(name)).status, name).toBe(0);
      const result = await f.validate();
      expect(result.stdout + result.stderr, name).toContain("0 errors, 0 warnings");
    }
  }, 120_000);

  it("passes validation once the app has a design guide", async () => {
    const f = app();
    expect((await f.install(...names)).stdout).toContain("DESIGN.md");
    expect((await f.validate()).status).toBe(1);
    f.write("DESIGN.md", "# Design\n");
    const complete = await f.validate();
    expect(complete.stdout + complete.stderr).toContain("0 errors, 0 warnings");
    expect(complete.status).toBe(0);
    expect((await f.install(...names)).stdout).not.toContain("DESIGN.md");
  });

  it("installs the skill but fails when the package has no catalog", async () => {
    const f = app();
    fs.rmSync(join(f.root, "node_modules/@mystudio/services/CATALOG.md"));
    const result = await f.install("using-mystudio-services");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("@mystudio/services@1.0.0 does not include a catalog");
    expect(f.exists(".agents/skills/using-mystudio-services/SKILL.md")).toBe(true);
  });

  it("refreshes the catalog after a package update", async () => {
    const f = app();
    await f.install("using-mystudio-ui");
    f.write("node_modules/@mystudio/ui/package.json", '{"version":"1.1.0"}');
    expect((await f.install("using-mystudio-ui")).status).toBe(0);
    expect(f.read(`${ui}/references/CATALOG.md`)).toContain("@mystudio/ui@1.1.0");
  });

  it("lists the available names and writes nothing without one", async () => {
    const f = app();
    const result = await f.install();
    expect(result.status).toBe(1);
    for (const name of names) expect(result.stderr).toContain(name);
    expect(f.exists(".agents")).toBe(false);
  });

  it("installs only the named skill and rejects an unknown one before writing", async () => {
    const f = app();
    const unknown = await f.install("using-mystudio-ui", "repo-sections");
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toContain("repo-sections");
    expect(f.exists(".agents")).toBe(false);
    expect((await f.install("using-mystudio-ui")).status).toBe(0);
    expect(fs.readdirSync(join(f.root, ".agents/skills"))).toEqual(["using-mystudio-ui"]);
  });

  it("writes nothing on a dry run", async () => {
    const f = app();
    const result = await f.install("using-mystudio-ui", "--dry-run");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(`Would write ${ui}/SKILL.md`);
    expect(f.exists(".agents")).toBe(false);
  });

  it("changes nothing when run again", async () => {
    const f = app();
    await f.install(...names);
    const result = await f.install(...names);
    expect(result.status).toBe(0);
    expect(result.stdout).not.toContain("Wrote");
  });

  it("keeps an edited skill whole until forced, and never replaces the host file", async () => {
    const f = app();
    f.write(`${ui}/SKILL.md`, "local edit\n");
    f.write(`${ui}/references/evaluation.md`, "local cases\n");
    const kept = await f.install(...names);
    expect(kept.status).toBe(1);
    expect(kept.stdout + kept.stderr).toContain("--force");
    expect(f.read(`${ui}/SKILL.md`)).toBe("local edit\n");
    expect(f.exists(`${ui}/references/host.md`)).toBe(false);
    // Other skills are still installed.
    expect(f.exists(".agents/skills/developing-page/SKILL.md")).toBe(true);

    f.write(`${ui}/references/host.md`, "# Our notes\n");
    expect((await f.install("using-mystudio-ui", "--force")).status).toBe(0);
    expect(f.read(`${ui}/SKILL.md`)).toContain("name: using-mystudio-ui");
    expect(f.read(`${ui}/references/host.md`)).toBe("# Our notes\n");
    expect(f.read(`${ui}/references/evaluation.md`)).toBe("local cases\n");
  });
});

describe("shared installation preview", () => {
  it("reports selected files without writing and protects a disabled entry", () => {
    const f = app();
    expect(previewSharedInstall(f.root, ["manage-skills"])).toMatchObject([
      { files: [".agents/skills/manage-skills/SKILL.md"], name: "manage-skills" },
    ]);
    expect(f.exists(".agents/skills/manage-skills")).toBe(false);
    f.write(".agents/skills/manage-skills/SKILL.md.devtools-disabled", "# Disabled");
    expect(() => previewSharedInstall(f.root, ["manage-skills"])).toThrow(/disabled/i);
    expect(f.exists(".agents/skills/manage-skills/SKILL.md")).toBe(false);
  });
  it("preserves an external lock-tracked copy with a shared name during updates", async () => {
    const f = app();
    const entry = ".agents/skills/manage-skills/SKILL.md";
    const original = "---\nname: manage-skills\n---\n# External instructions";
    f.write(entry, original);
    f.write("skills-lock.json", '{"version":1,"skills":{"manage-skills":{"source":"owner/repo"}}}');
    expect((await f.install("--update")).status).toBe(1);
    expect(f.read(entry)).toBe(original);
  });
});
