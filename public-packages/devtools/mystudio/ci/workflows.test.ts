import { execFileSync, spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parse } from "yaml";

import { project } from "../../agents/skills/fixture.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { selectInputs } from "./prepare.ts";

function yaml(path: string) {
  return parse(readFileSync(join(repoRoot, path), "utf8"));
}

function versionFixture(fixture: ReturnType<typeof project>, env: NodeJS.ProcessEnv) {
  // Let the real CLI consume the note with the repo's public-package settings.
  fixture.write("package.json", '{"name":"fixture","private":true}');
  fixture.write("pnpm-workspace.yaml", 'packages: ["public-packages/*", "apps/*", "packages/*"]');
  fixture.write(".changeset/config.json", JSON.stringify(yaml(".changeset/config.json")));
  for (const [dir, name] of [
    ["apps/studio", "mystudio"],
    ["apps/stories", "storybook"],
  ]) {
    fixture.write(`${dir}/package.json`, JSON.stringify({ name, private: true, version: "1.0.0" }));
  }
  return spawnSync(join(repoRoot, "node_modules/.bin/changeset"), ["version"], {
    cwd: fixture.root,
    encoding: "utf8",
    env,
  });
}

describe("GitHub workflows", () => {
  it("isolates Changesets PRs, read-only validation and publishing on main", () => {
    const workflow = yaml(".github/workflows/publish.yml");
    expect(workflow.permissions).toEqual({});
    expect(workflow.on).toEqual({ push: { branches: ["main"] } });
    expect(workflow.concurrency).toBeUndefined();
    const ci = yaml(".github/workflows/ci.yml");
    expect(ci.on.push).toBeUndefined();
    expect(ci.jobs.publish).toBeUndefined();
    const { ci: caller, "select-mode": select, pack, publish, version } = workflow.jobs;
    expect(caller.uses).toBe("$/.github/workflows/ci.yml");
    expect(Object.keys(caller.secrets).sort()).toEqual([
      "CHROMATIC_PROJECT_TOKEN",
      "VERCEL_ORG_ID",
      "VERCEL_PROJECT_ID",
      "VERCEL_TOKEN",
    ]);
    expect(Object.keys(ci.on.workflow_call.secrets).sort()).toEqual(
      Object.keys(caller.secrets).sort(),
    );
    expect(caller.permissions.contents).toBe("read");
    expect(caller.permissions["pull-requests"]).toBe("read");
    expect(caller.permissions.pages).toBe("write");
    expect(caller.permissions["id-token"]).toBe("write");
    expect(caller.permissions.actions).toBe("write");
    expect(select.needs).toBe("ci");
    for (const job of [version, pack, publish]) {
      expect(job.if).toContain("!cancelled() && needs.select-mode.result == 'success'");
    }
    expect(publish.if).toContain("needs.pack.result == 'success'");
    expect(select.if).toContain("needs.ci.outputs.release == 'true'");
    expect(select.if).toContain("!github.event.forced");
    expect(select.if).toContain("!github.event.repository.private");
    expect(JSON.stringify(workflow)).not.toContain("gh run");
    expect(version.concurrency["cancel-in-progress"]).toBe(false);
    expect(publish.concurrency["cancel-in-progress"]).toBe(false);

    const merge = select.steps.find((step: { id?: string }) => step.id === "merge");
    expect(merge.if).toContain("github.event_name == 'push'");
    expect(merge.if).toContain("github.event.forced == false");
    expect(merge.run).toContain("commits/$GITHUB_SHA/pulls");
    expect(merge.run).toContain("--check-merge");
    expect(select.permissions).toEqual({ contents: "read", "pull-requests": "read" });
    expect(select.outputs.merge).toContain("steps.merge.outputs.merge");
    expect(version.if).toContain("github.event_name == 'push'");
    expect(version.if).toContain("github.ref == 'refs/heads/main'");
    expect(version.if).toContain("github.repository == 'yusufyilmz/mystudio'");
    expect(version.permissions).toEqual({ contents: "write", "pull-requests": "write" });
    const mode = select.steps.find((step: { id?: string }) => step.id === "mode");
    expect(mode?.uses).toMatch(/^changesets\/action\/select-mode@[a-f0-9]{40}$/);
    expect(merge.if).toContain("steps.mode.outputs.mode == 'publish'");
    expect(version.needs).toBe("select-mode");
    expect(pack.needs).toBe("select-mode");
    expect(pack.if).toContain("needs.select-mode.outputs.mode == 'publish'");
    expect(pack.if).toContain("needs.select-mode.outputs.merge == github.sha");
    expect(pack.if).toContain("needs.select-mode.outputs.releases != ''");
    expect(select.outputs.mode).toContain("steps.mode.outputs.mode");
    expect(version.if).toContain("needs.select-mode.outputs.mode == 'version'");
    expect(version.steps.at(-1).uses).toMatch(/^changesets\/action\/version@[a-f0-9]{40}$/);
    // Keep the skip instruction out of the PR title and the resulting merge commit.
    expect(version.steps.at(-1).with).toMatchObject({
      "commit-message": "chore: release shared packages [skip ci]",
      "pr-title": "chore: release shared packages",
      script: "pnpm changeset:version",
    });
    expect(JSON.stringify(version)).not.toMatch(/NPM_TOKEN|id-token|publish-script/);
    expect(JSON.stringify([select, pack])).not.toMatch(/secrets\.|id-token|NPM_TOKEN/);
    expect(JSON.stringify(workflow.jobs)).not.toMatch(
      /vitest run|typecheck|pnpm check:|pnpm changeset:status|release.node-test/,
    );
    expect(JSON.stringify([select, version])).not.toContain("test:publish");
    expect(pack.permissions).toEqual({ contents: "read" });
    expect(pack.steps).toContainEqual(
      expect.objectContaining({
        env: {
          NPM_RELEASE_DIR: expect.any(String),
          NPM_RELEASE_PACKAGES: expect.stringContaining("needs.select-mode.outputs.releases"),
        },
        run: "pnpm test:publish",
      }),
    );
    const checksums = pack.steps.find((s: { id?: string }) => s.id === "checksums");
    expect(checksums.run).toContain("sha512sum -- *.tgz");
    expect(publish.needs).toEqual(["select-mode", "pack"]);
    expect(publish.if).toContain("github.event_name == 'push'");
    expect(publish.if).toContain("needs.select-mode.outputs.merge == github.sha");
    expect(publish.if).toContain("github.ref == 'refs/heads/main'");
    expect(publish.if).toContain("github.repository == 'yusufyilmz/mystudio'");
    expect(publish.if).toContain("github.event.repository.private == false");
    expect(publish.if).toContain("needs.select-mode.outputs.releases != ''");
    expect(select.outputs.releases).toContain("steps.release.outputs.releases");
    const upload = pack.steps.find((step: { uses?: string }) =>
      step.uses?.startsWith("actions/upload-artifact@"),
    );
    expect(upload.with.name).toBe("npm-release");
    expect(pack.outputs.digest).toContain("steps.checksums.outputs.digest");
    expect(publish.steps).toContainEqual(
      expect.objectContaining({
        env: { DIGEST: expect.stringContaining("needs.pack.outputs.digest") },
      }),
    );
    expect(publish.environment).toBe("npm");
    expect(publish.permissions).toEqual({ contents: "read", "id-token": "write" });
    for (const job of [select, version, pack, publish]) {
      expect(job.steps[0].with["persist-credentials"]).toBe(false);
      // Only check out the event SHA. Never substitute the PR head or a moving ref.
      expect(job.steps[0].with.ref).toBeUndefined();
    }
    const last = publish.steps.at(-1);
    expect(last.run).toBe("node public-packages/devtools/mystudio/pack/release.mjs");
    expect(JSON.stringify(publish.steps.slice(0, -1))).not.toMatch(/secrets\.|NPM_TOKEN/);
    expect(last.env.NODE_AUTH_TOKEN).toContain("secrets.NPM_TOKEN");
    expect(last.env.NPM_RELEASE_MERGE).toContain("needs.select-mode.outputs.merge");
    expect(last.env.NPM_RELEASE_PACKAGES).toContain("needs.select-mode.outputs.releases");
  });

  it("routes version-only pushes to publishing before installation and verification", () => {
    const { jobs, on } = yaml(".github/workflows/ci.yml");
    const { prepare, quality, verify } = jobs;
    const steps: { id?: string; uses?: string; if?: string; run?: string }[] = prepare.steps;
    const route = steps.findIndex((step) => step.id === "route");
    const install = steps.findIndex((step) => step.uses === "$/.github/actions/setup-workspace");
    expect(route).toBeGreaterThan(0);
    expect(route).toBeLessThan(install);
    expect(steps[route]?.if).toContain("github.event_name == 'push'");
    expect(steps[route]?.run).toContain("--release-only");
    expect(prepare.outputs.releaseOnly).toContain("steps.route.outputs.releaseOnly");
    expect(steps[install]?.if).toBe("steps.route.outputs.releaseOnly != 'true'");
    expect(steps.find((step) => step.id === "plan")?.if).toBe(steps[install]?.if);
    expect(quality.if).toBe("needs.prepare.outputs.releaseOnly != 'true'");
    expect(verify.if).toContain("needs.prepare.outputs.releaseOnly != 'true'");
    expect(prepare.outputs.releaseOnly).toContain("steps.route.outcome == 'success'");
    expect(verify.steps[0].id).toBe("required");
    expect(verify.outputs.release).toContain(
      "steps.required.outcome == 'success' && needs.prepare.outputs.release == 'true'",
    );
    expect(on.workflow_call.outputs.release.value).toContain(
      "jobs.prepare.outputs.releaseOnly == 'true' || jobs.verify.outputs.release == 'true'",
    );
  });

  it("runs only release-specific checks after the full PR gates", () => {
    const { packages, quality, verify } = yaml(".github/workflows/ci.yml").jobs;
    expect(verify.needs).toContain("unit");
    expect(quality.steps).toContainEqual(expect.objectContaining({ run: "pnpm check:ci" }));
    expect(packages.needs).toEqual(["prepare", "verify"]);
    expect(packages.if).toContain("github.event_name == 'pull_request'");
    expect(packages.if).toContain("!github.event.pull_request.draft");
    expect(packages.if).toContain("needs.prepare.outputs.packages == 'true'");
    expect(packages.permissions).toEqual({ contents: "read" });
    expect(packages.steps[0].with["fetch-depth"]).toBe(0);
    expect(packages.steps.flatMap((step: { run?: string }) => step.run ?? [])).toEqual([
      "pnpm verify:changeset --since origin/main",
      "pnpm changeset:status --since origin/main",
      "node --test public-packages/devtools/mystudio/pack/release.node-test.mjs",
      "pnpm test:publish",
    ]);
  });

  it("only narrows checks for a complete documentation-only diff", ({ onTestFinished }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const git = (...args: string[]) =>
      execFileSync(
        "git",
        ["-c", "user.name=Fixture", "-c", "user.email=ci@example.test", ...args],
        { cwd: f.root, encoding: "utf8" },
      ).trim();
    git("init", "--quiet");
    const commit = (path: string) => {
      f.write(path, "example");
      git("add", path);
      git("commit", "-qm", "fixture", "--no-gpg-sign");
      return git("rev-parse", "HEAD");
    };
    const changed = (base: string, head: string) => selectInputs(f.root, base, head, true).packages;
    const base = commit("README.md");
    const docs = commit("docs/change.md");
    expect(changed(base, docs)).toBe(false);
    const instructions = commit(".agents/skills/example/SKILL.md");
    const readme = commit("apps/devstudio/README.md");
    expect(selectInputs(f.root, base, readme, true).docsOnly).toBe(true);
    expect(selectInputs(f.root, base, readme, true, true).docsOnly).toBe(false);
    expect(selectInputs(f.root, docs, instructions, false).docsOnly).toBe(true);
    expect(selectInputs(f.root, base, base, true).docsOnly).toBe(false);
    expect(selectInputs(f.root, "missing", docs, true).docsOnly).toBe(false);
    const plan = f.write("plan", "");
    execFileSync(process.execPath, [join(import.meta.dirname, "prepare.ts"), base, readme, plan], {
      cwd: f.root,
      env: { ...process.env, FULL_REVIEW: "false", GITHUB_EVENT_NAME: "pull_request" },
    });
    expect(readFileSync(plan, "utf8").split("\n")).toEqual(
      expect.arrayContaining([
        "docsOnly=true",
        "build=",
        "matrix=[]",
        "browser=false",
        "screenshots=false",
        "packages=false",
        "release=false",
        "studio=false",
        "pages=false",
      ]),
    );
    const code = commit("docs/script.ts");
    expect(selectInputs(f.root, readme, code, true).docsOnly).toBe(false);
    const more = commit("docs/more.md");
    expect(selectInputs(f.root, readme, more, true).docsOnly).toBe(false);
    expect(selectInputs(f.root, code, more, true).docsOnly).toBe(true);
    const pkg = commit("public-packages/ui/example.ts");
    expect(changed(base, commit("docs/after-package.md"))).toBe(true);
    git("mv", "public-packages/ui/example.ts", "docs/example.ts");
    expect(changed(pkg, commit("docs/other.md"))).toBe(true);
    expect(changed("missing", docs)).toBe(true);
    for (const file of [
      ".github/actions/setup-workspace/action.yml",
      ".changeset/bug.md",
      "public-packages/ui/docs/npm.md",
      "pnpm-lock.yaml",
    ]) {
      const previous = git("rev-parse", "HEAD");
      expect(selectInputs(f.root, previous, commit(file), true)).toMatchObject({
        docsOnly: false,
        packages: true,
      });
    }
  });

  it("only selects stable increases for packages in changesets consumed by the merge", ({
    onTestFinished,
  }) => {
    const { steps } = yaml(".github/workflows/publish.yml").jobs["select-mode"];
    const gate = steps.find((step: { id?: string }) => step.id === "release");
    expect(gate?.if).toBe("steps.merge.outputs.merge == github.sha");
    expect(gate.run).toContain("git rev-parse HEAD^1");
    const fixture = project();
    onTestFinished(fixture.cleanup);
    const env: NodeJS.ProcessEnv = {
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_AUTHOR_NAME: "Fixture",
      GIT_COMMITTER_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Fixture",
      HOME: fixture.root,
      NODE_ENV: "test",
      PATH: process.env.PATH,
    };
    const git = (...args: string[]) =>
      execFileSync("git", args, { cwd: fixture.root, encoding: "utf8", env }).trim();
    git("init", "--quiet");
    const empty = git("write-tree");
    const manifest = (name: string, version: string) =>
      fixture.write(
        `public-packages/${name}/package.json`,
        JSON.stringify({
          name: `@mystudio/${name}`,
          publishConfig: { access: "public" },
          version,
        }),
      );
    const check = (before: string, version?: string) => {
      if (version) manifest("ui", version);
      const parent = git("commit-tree", before, "-m", "before");
      git("update-ref", "HEAD", git("commit-tree", before, "-p", parent, "-m", "release"));
      const output = fixture.write("output", "");
      const result = spawnSync("bash", ["-eo", "pipefail", "-c", gate.run], {
        cwd: fixture.root,
        env: { ...env, GITHUB_OUTPUT: output, GITHUB_WORKSPACE: repoRoot },
      });
      return { output: readFileSync(output, "utf8").trim(), status: result.status };
    };
    const skip = { output: "releases=", status: 0 };
    expect(check(empty, "0.1.0")).toEqual(skip);
    for (const name of ["devtools", "services", "ui"]) manifest(name, "0.1.9");
    git("add", "public-packages");
    expect(check(git("write-tree"), "0.1.10")).toEqual(skip);
    fixture.write(".changeset/ui.md", '---\n"@mystudio/ui": patch\n---\n\nFix UI.\n');
    git("add", ".changeset");
    const previous = git("write-tree");
    expect(check(previous, "0.1.10")).toEqual(skip);
    manifest("ui", "0.1.9");
    const versioned = versionFixture(fixture, env);
    expect(versioned.status, versioned.stdout + versioned.stderr).toBe(0);
    const readPackage = (name: string) =>
      JSON.parse(readFileSync(join(fixture.root, "public-packages", name, "package.json"), "utf8"));
    expect(readPackage("ui")).toMatchObject({
      publishConfig: { access: "public" },
      version: "0.1.10",
    });
    expect(readPackage("services").version).toBe("0.1.9");
    expect(readFileSync(join(fixture.root, "public-packages/ui/CHANGELOG.md"), "utf8")).toContain(
      "Fix UI.",
    );
    expect(check(previous)).toEqual({ output: "releases=ui", status: 0 });
    // Replay the actual Changesets output, including the removed note.
    const base = git("rev-parse", "HEAD");
    git("add", "-A", "--", ".changeset/ui.md");
    const push = () => {
      git("add", "public-packages/ui");
      return git("commit-tree", git("write-tree"), "-p", base, "-m", "release");
    };
    const release = push();
    expect(selectInputs(fixture.root, base, release, false)).toMatchObject({
      release: true,
      releaseOnly: true,
    });
    expect(selectInputs(fixture.root, base, release, true).releaseOnly).toBe(false);
    expect(selectInputs(fixture.root, "missing", release, false).releaseOnly).toBe(false);
    const route = (head: string) => {
      const file = fixture.write("release-route", "");
      execFileSync(
        process.execPath,
        [join(import.meta.dirname, "prepare.ts"), base, head, file, "--release-only"],
        { cwd: fixture.root, env: { ...env, GITHUB_EVENT_NAME: "push" } },
      );
      return readFileSync(file, "utf8").trim();
    };
    expect(route(release)).toBe("releaseOnly=true");
    const plan = fixture.write("plan", "");
    execFileSync(process.execPath, [join(import.meta.dirname, "prepare.ts"), base, release, plan], {
      cwd: fixture.root,
      env: { ...env, GITHUB_EVENT_NAME: "push" },
    });
    expect(readFileSync(plan, "utf8").split("\n")).toEqual(
      expect.arrayContaining([
        "build=",
        "matrix=[]",
        "browser=false",
        "screenshots=false",
        "studio=false",
        "pages=false",
        "release=true",
      ]),
    );
    fixture.write(
      "public-packages/ui/package.json",
      JSON.stringify({ ...readPackage("ui"), main: "new.js" }),
    );
    expect(route(push())).toBe("releaseOnly=false");
    manifest("ui", "0.1.10");
    fixture.write("public-packages/ui/src/index.ts", "export {};");
    expect(selectInputs(fixture.root, base, push(), false).releaseOnly).toBe(false);
    manifest("services", "0.3.0");
    expect(check(previous, "0.1.9")).toEqual(skip);
    expect(check(previous, "0.1.8")).toEqual(skip);
    expect(check(previous, "0.1.10")).toEqual({ output: "releases=ui", status: 0 });
    expect(check(previous, "0.2.0-rc.1")).toEqual({ output: "", status: 1 });
    git("update-ref", "HEAD", git("commit-tree", empty, "-m", "no parent"));
    const missing = spawnSync("bash", ["-eo", "pipefail", "-c", gate.run], {
      cwd: fixture.root,
      env: { ...env, GITHUB_OUTPUT: fixture.write("output", ""), GITHUB_WORKSPACE: repoRoot },
    });
    expect(missing.status).not.toBe(0);
  });

  it("keeps browser and Storybook workflows reusable and caches CI tasks independently", () => {
    const files = readdirSync(join(repoRoot, ".github/workflows"))
      .filter((file) => /\.ya?ml$/.test(file))
      .sort();
    expect(files).toEqual(["ci.yml", "e2e.yml", "publish.yml", "storybook.yml"]);
    for (const file of ["e2e.yml", "storybook.yml"])
      expect(Object.keys(yaml(`.github/workflows/${file}`).on)).toEqual(["workflow_call"]);
    const { jobs } = yaml(".github/workflows/ci.yml");
    expect(jobs.prepare.steps[0].with["fetch-depth"]).toBe(0);
    expect(jobs.prepare.outputs.matrix).toContain("steps.plan.outputs.matrix");
    expect(jobs.quality.needs).toBe("prepare");
    expect(jobs.build.needs).toEqual(["prepare", "quality"]);
    expect(jobs.unit.strategy.matrix.include).toContain("fromJSON(needs.prepare.outputs.matrix)");
    expect(jobs.unit.needs).toEqual(["prepare", "quality", "build"]);
    expect(jobs.e2e.needs).toEqual(["prepare", "quality", "build", "fixtures"]);
    expect(jobs.screenshots.needs).toEqual(jobs.e2e.needs);
    expect(jobs.screenshots.if).toContain("needs.prepare.outputs.screenshots == 'true'");
    expect(jobs.screenshots.with.screenshots).toBe(true);
    expect(jobs.e2e.with.screenshots).toBeUndefined();
    expect(jobs.e2e.with.studio).toContain("needs.prepare.outputs.studioTests");
    expect(jobs.e2e.with.portfolio).toContain("needs.prepare.outputs.portfolio");
    for (const job of [jobs.quality, jobs.build, jobs.unit]) {
      expect(
        job.steps.find((s: { uses?: string }) => s.uses?.endsWith("setup-workspace")).with.turbo,
      ).toBeTruthy();
    }
    const cache = yaml(".github/actions/setup-workspace/action.yml").runs.steps.find(
      (s: { id?: string }) => s.id === "turbo",
    );
    expect(cache.with.path).toContain(".turbo/cache");
    expect(cache.with.key).toContain("inputs.turbo");
    expect(cache.with.key).toContain("github.sha");
    expect(cache.if).toContain("inputs.release == 'false'");
  });

  it("runs documentation tasks together alongside the required secret scan", () => {
    const { prepare, quality, secrets, verify } = yaml(".github/workflows/ci.yml").jobs;
    expect(prepare.outputs.docsOnly).toContain("steps.plan.outputs.docsOnly");
    expect(prepare.outputs.scan).toContain("steps.plan.outputs.docsOnly == 'true'");
    expect(secrets.needs).toBe("prepare");
    expect(secrets.if).toContain("needs.prepare.outputs.scan == 'true'");
    expect(verify.steps[0].env.EXPECT_SCAN).toContain("needs.prepare.outputs.scan");
    const commands = quality.steps.filter((step: { run?: string }) => step.run);
    const docs = commands.find((step: { if: string }) => step.if.includes("docsOnly == 'true'"));
    expect(docs.run).toContain("pnpm exec turbo run");
    for (const task of ["docs:tasks", "links", "skills", "catalogs", "design"]) {
      expect(docs.run).toContain(`'//#check:${task}'`);
    }
    expect(docs.run).not.toMatch(/check:ci|check:types|check:lint|check:duplicates/);
    for (const step of commands) {
      if (step !== docs) expect(step.if).toContain("docsOnly != 'true'");
    }
  });

  it("runs typechecks once in the static graph and separates app fixture caches", () => {
    expect(yaml("package.json").scripts["check:ci"]).toBe(
      "turbo run '//#check:ci:tasks' --env-mode=loose",
    );
    const { tasks } = yaml("turbo.json");
    expect(
      tasks["//#check:ci:tasks"].dependsOn.filter((id: string) => id === "//#check:types"),
    ).toHaveLength(1);
    expect(tasks["build:e2e"].outputs).toContain(".next/**");
    expect(tasks["build:e2e"].dependsOn).toContain("transit");
    const { fixtures } = yaml(".github/workflows/e2e.yml").jobs;
    const build = yaml(".github/workflows/ci.yml").jobs.fixtures;
    expect(JSON.stringify(build.steps)).toContain("devstudio#build:e2e");
    expect(JSON.stringify(fixtures.steps)).not.toContain("devstudio#build:e2e");
    const cache = (job: { steps: { uses?: string; with?: { turbo: string } }[] }) =>
      job.steps.find((step) => step.uses?.endsWith("setup-workspace"))?.with?.turbo;
    expect(cache(build)).toBe("fixtures");
    expect(cache(fixtures)).toContain("inputs.portfolio");
    expect(cache(fixtures)).toContain("fixture-portfolio");
  });

  it("only starts app journeys on pushes to main and shares the fixture build with screenshots", () => {
    const { jobs } = yaml(".github/workflows/ci.yml");
    const plan = jobs.prepare.steps.find((step: { id?: string }) => step.id === "plan");
    expect(plan.env.RUN_E2E).toContain(
      "github.event_name == 'push' && github.ref == 'refs/heads/main'",
    );
    expect(jobs.prepare.outputs.browser).toContain("steps.plan.outputs.browser");
    expect(jobs.fixtures.if).toContain(
      "needs.prepare.outputs.browser == 'true' || needs.prepare.outputs.screenshots == 'true'",
    );
    expect(jobs.e2e.if).toContain("needs.prepare.outputs.browser == 'true'");
    expect(jobs.browser.with).toEqual({
      screenshots: true,
      update_visual_baselines: expect.stringContaining("inputs.update_visual_baselines"),
    });
    expect(Object.keys(yaml(".github/workflows/e2e.yml").jobs)).toEqual(["fixtures", "visual"]);
  });

  it("keeps app E2E outside Verify and requires every selected screenshot check", () => {
    const { verify } = yaml(".github/workflows/ci.yml").jobs;
    expect(verify.needs).toEqual(["prepare", "quality", "secrets", "build", "unit", "screenshots"]);
    expect(JSON.stringify(verify.steps)).not.toMatch(/needs\.e2e|BROWSER/);
    const run = (env: Record<string, string>) =>
      spawnSync("bash", ["-eo", "pipefail", "-c", verify.steps[0].run], {
        env: {
          BUILD: "success",
          PREPARE: "success",
          QUALITY: "success",
          SCAN: "success",
          SHOTS: "success",
          UNIT: "success",
          ...env,
        },
      }).status;
    expect(run({})).toBe(0);
    for (const job of ["PREPARE", "QUALITY", "BUILD", "UNIT", "SHOTS", "SCAN"]) {
      expect(run({ [job]: "failure" })).not.toBe(0);
      expect(run({ [job]: "skipped" })).not.toBe(0);
    }
    expect(
      run({
        BUILD: "skipped",
        EXPECT_BUILD: "false",
        EXPECT_SCAN: "false",
        EXPECT_SHOTS: "false",
        EXPECT_UNIT: "false",
        SCAN: "skipped",
        SHOTS: "skipped",
        UNIT: "skipped",
      }),
    ).toBe(0);
  });

  it("groups version updates every other Monday after the cooldown", () => {
    const { updates } = yaml(".github/dependabot.yaml");
    const [npm, actions, docker] = updates;
    for (const entry of updates) {
      expect(entry.schedule).toEqual({
        cronjob: "0 9 * * mon%2",
        interval: "cron",
        timezone: "Europe/Madrid",
      });
      expect(entry["open-pull-requests-limit"]).not.toBe(0);
      expect(entry.cooldown["default-days"]).toBe(3);
    }
    expect(npm["package-ecosystem"]).toBe("npm");
    expect(npm.cooldown["semver-major-days"]).toBe(7);
    expect(npm.groups).toEqual({
      "development-dependencies": { "dependency-type": "development" },
      "production-dependencies": { "dependency-type": "production" },
    });
    expect(actions["package-ecosystem"]).toBe("github-actions");
    expect(actions.groups.actions.patterns).toEqual(["*"]);
    expect(docker["package-ecosystem"]).toBe("docker");
    expect(docker.directories).toEqual(["/.devcontainer", "/apps/devportfolio", "/apps/devstudio"]);
    expect(docker.groups.docker["group-by"]).toBe("dependency-name");
    expect(docker.ignore).toContainEqual({
      "dependency-name": "node",
      "update-types": ["version-update:semver-major"],
    });
  });

  it("selects affected fixtures and separates advisory checks from CI", () => {
    const { jobs } = yaml(".github/workflows/ci.yml");
    expect(jobs.e2e.uses).toBe("$/.github/workflows/e2e.yml");
    expect(jobs.e2e.with.journeys).toContain("needs.prepare.outputs.journeys");
    const fixtures = yaml(".github/workflows/e2e.yml").jobs.fixtures;
    const journeys = fixtures.steps.find(
      (step: { env?: Record<string, string> }) => step.env?.JOURNEYS,
    );
    expect(journeys.env.JOURNEYS).toContain("inputs.journeys");
    expect(journeys.run).toContain('"$JOURNEYS"');
    expect(jobs.prepare.outputs.health).toBeUndefined();
    const { tasks } = yaml("turbo.json");
    const required = tasks["//#check:ci:tasks"].dependsOn;
    expect(required).toContain("//#lint:docs");
    for (const group of ["//#health:pr:tasks", "//#quality:pr:tasks"]) {
      for (const check of tasks[group].dependsOn) expect(required).not.toContain(check);
    }
  });

  it("deploys the combined Pages artifact after verification and isolates Chromatic", () => {
    const { jobs } = yaml(".github/workflows/ci.yml");
    const { deploy, smoke, chromatic } = yaml(".github/workflows/storybook.yml").jobs;
    const publish = jobs["deploy-storybook"];
    expect(publish.needs).toEqual(["prepare", "verify"]);
    expect(publish.uses).toBe("$/.github/workflows/storybook.yml");
    expect(publish.permissions.pages).toBe("write");
    expect(deploy.if).toContain("inputs.deploy");
    expect(jobs.storybook.permissions?.pages).toBeUndefined();
    expect(jobs.build.env.STORYBOOK_SCOPE).toBe("combined");
    const upload = jobs.build.steps.find((s: { uses?: string }) =>
      s.uses?.startsWith("actions/upload-pages-artifact@"),
    );
    expect(upload.with.path).toBe("apps/storybook-app/storybook-static");
    for (const condition of [upload.if, publish.if, deploy.if]) {
      expect(condition).toContain("github.event_name == 'push'");
      expect(condition).toContain("github.ref == 'refs/heads/main'");
    }
    expect(publish.if).toContain("needs.prepare.outputs.pages");
    expect(JSON.stringify(smoke)).toContain("pnpm test:storybook");
    expect(JSON.stringify([smoke, deploy])).not.toMatch(/VERCEL_|build-storybook|build:verify/);
    expect(chromatic.if).toContain(
      "github.event.pull_request.head.repo.full_name == github.repository",
    );
    expect(chromatic.if).toContain("github.actor != 'dependabot[bot]'");
    expect(Object.keys(jobs.storybook.secrets)).toEqual(["CHROMATIC_PROJECT_TOKEN"]);
    expect(publish.secrets).toBeUndefined();
  });

  it("runs analysis and quality once a week, outside PR verification", () => {
    const { jobs, permissions, on } = yaml(".github/workflows/ci.yml");
    expect(permissions).toEqual({ contents: "read" });
    expect(jobs.checks).toBeUndefined();
    expect(jobs.comment).toBeUndefined();
    expect(on.workflow_dispatch.inputs.target.options).not.toContain("health");
    expect(on.schedule).toContainEqual({ cron: "17 9 * * 1", timezone: "Europe/Madrid" });
    expect(jobs.analysis.if).toContain(
      "github.event.schedule == '17 9 * * 1' || inputs.target == 'weekly'",
    );
    expect(jobs.analysis.needs).toBeUndefined();
    expect(
      jobs.analysis.steps.filter(
        (step: { uses?: string }) => step.uses === "$/.github/actions/setup-workspace",
      ),
    ).toHaveLength(1);
    expect(jobs.analysis.steps).toContainEqual(
      expect.objectContaining({ uses: "$/.github/actions/weekly" }),
    );
    expect(JSON.stringify(jobs)).not.toMatch(/check:health --|pr-comment/);
    const { steps } = yaml(".github/actions/weekly/action.yml").runs;
    const commands = steps.map((step: { run: string }) => step.run);
    expect(commands.filter((run: string) => run === "pnpm check:health")).toHaveLength(1);
    for (const id of yaml("turbo.json").tasks["//#health:tasks"].dependsOn) {
      expect(commands).not.toContain(`pnpm ${id.slice(3)}`);
    }
    const { secrets } = jobs;
    expect(secrets["continue-on-error"]).toBeFalsy();
    expect(secrets.steps).toContainEqual(
      expect.objectContaining({ uses: expect.stringMatching(/^gitleaks\//) }),
    );
  });

  it("fails ready pull requests on new duplicate code", () => {
    const { steps } = yaml(".github/workflows/ci.yml").jobs.quality;
    // The base branch must be present to compare against.
    expect(steps[0].with["fetch-depth"]).toBe(0);
    expect(steps).toContainEqual(
      expect.objectContaining({
        if: expect.stringContaining("!github.event.pull_request.draft"),
        run: "pnpm check:duplicates --baseline-from-ref origin/main --fail-on-new-clones",
      }),
    );
  });

  it("deploys Studio only from verified main and keeps manual verification read-only", () => {
    const { jobs } = yaml(".github/workflows/ci.yml");
    const deploy = jobs["deploy-studio"];
    expect(deploy.needs).toEqual(["prepare", "verify"]);
    expect(deploy.if).toContain("github.ref == 'refs/heads/main'");
    expect(deploy.if).toContain("inputs.target == 'studio'");
    expect(deploy.environment).toBe("production");
    const guard = deploy.steps.find((step: { id?: string }) => step.id === "newer");
    expect(guard.run).toContain('prepare.ts "$GITHUB_SHA" "$latest"');
    expect(deploy.steps.at(-1).if).toBe("steps.newer.outputs.studio == 'false'");
  });

  it("uses the workspace Playwright version for visual tests", () => {
    const version = yaml("pnpm-workspace.yaml").catalog["@playwright/test"];
    const { visual } = yaml(".github/workflows/e2e.yml").jobs;
    expect(visual.container.image).toBe(`mcr.microsoft.com/playwright:v${version}-noble`);
  });

  it("fails weekly analysis on required findings and missing results, and keeps recommendations advisory", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const { steps } = yaml(".github/actions/weekly/action.yml").runs;
    const gate = steps.find((step: { id?: string }) => step.id === "findings");
    expect(gate.run).toContain('weekly.ts >> "$GITHUB_STEP_SUMMARY"');
    const required = [
      "unused:deps",
      "unused:code",
      "duplicates",
      "depcheck",
      "workspaces:depcheck",
    ];
    const env: Record<string, string> = {};
    for (const [name, expression] of Object.entries<string>(gate.env)) {
      const id = /steps\.(\w+)\.outcome/.exec(expression)?.[1];
      expect(steps.some((step: { id?: string }) => step.id === id)).toBe(true);
      env[name] = "success";
    }
    const run = (names: string[], outcomes = {}, review = "") => {
      const checks = names.map((name) => ({
        findings: ["private source text"],
        name: `check:${name}`,
        status: name === review ? "review" : "pass",
      }));
      f.write("reports/health/latest.json", JSON.stringify({ checks }));
      return spawnSync(process.execPath, [join(import.meta.dirname, "weekly.ts")], {
        cwd: f.root,
        encoding: "utf8",
        env: { ...process.env, ...env, ...outcomes },
      });
    };
    const advisory = run([...required, "todos"], { OUTDATED: "failure" }, "todos");
    expect(advisory.status, advisory.stderr).toBe(0);
    expect(advisory.stdout).toContain("check:todos");
    expect(advisory.stdout).not.toContain("private source text");
    expect(run(required, {}, "duplicates").status).toBe(1);
    expect(run(required.slice(1)).status).toBe(1);
    for (const key of ["HEALTH", "COVERAGE", "UI_CATALOG", "SECURITY_PROD"]) {
      expect(run(required, { [key]: "failure" }).status).toBe(1);
    }
  });
});

describe("browser artifact retention", () => {
  it("allows review uploads to fail but keeps build inputs and requested baselines required", () => {
    const portfolio = yaml(".github/workflows/e2e.yml").jobs.fixtures;
    const { visual } = yaml(".github/workflows/e2e.yml").jobs;
    const build = yaml(".github/workflows/ci.yml").jobs.fixtures;
    expect(visual.if).toContain("inputs.screenshots");
    expect(portfolio.if).toContain("inputs.studio");
    const steps = [portfolio, build, visual].flatMap((job) => job.steps);
    const uploads = steps.filter((step) => step.uses?.startsWith("actions/upload-artifact@"));
    expect(uploads).toHaveLength(5);
    for (const step of uploads) {
      const optional = [
        "Retain fixture screenshots",
        "Upload visual report page",
        "Upload visual diffs",
      ].includes(step.name);
      expect(Boolean(step["continue-on-error"]), step.name).toBe(optional);
      if (optional) expect(step.with["retention-days"]).toBe(1);
    }
  });

  it("limits scheduled deletes to old browser reports across all pages", () => {
    const workflow = yaml(".github/workflows/ci.yml");
    expect(workflow.jobs.cleanup.if).toContain("github.event.schedule == '23 3 * * *'");
    expect(workflow.jobs.cleanup.permissions).toEqual({ actions: "write" });
    const pages = [
      ["mydevportfolio-browser", "studio-build", "npm-release", "visual-baselines"],
      [
        "visual-report-attempt-1.html",
        "visual-diffs-attempt-2",
        "playwright-report-attempt-10",
        "blob-report-1",
        "visual-diffs-attempt-3-backup",
        "mydevportfolio-browser",
      ],
    ].map((names, page) => ({
      artifacts: names.map((name, index) => ({
        created_at: page && index === 5 ? "2099-01-01T00:00:00Z" : "2020-01-01T00:00:00Z",
        expired: false,
        id: page * 10 + index + 1,
        name,
      })),
    }));
    const script = `
      gh() {
        if [[ "$*" == "api --paginate repos/local/test/actions/artifacts?per_page=100" ]]; then
          echo "$PAGES"
        else
          echo "$*"
        fi
      }
      ${workflow.jobs.cleanup.steps[0].run}
    `;
    const output = execFileSync("bash", ["-c", script], {
      encoding: "utf8",
      env: {
        GITHUB_REPOSITORY: "local/test",
        PAGES: pages.map((page) => JSON.stringify(page)).join("\n"),
        PATH: process.env.PATH,
      },
    });
    expect(output.trim().split("\n")).toEqual(
      [1, 11, 12, 13, 14].map(
        (id) => `api --method DELETE repos/local/test/actions/artifacts/${id}`,
      ),
    );
  });
});
