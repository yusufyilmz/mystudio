import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parse } from "yaml";

import { project } from "../../agents/skills/fixture.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { deploymentSelection } from "./changes.ts";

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
    expect(Object.keys(workflow.on)).toEqual(["push"]);
    expect(workflow.on.push.branches).toEqual(["main"]);
    expect(workflow.on.push.paths).toContain(".changeset/**");
    expect(workflow.concurrency["cacel-in-prognress"]).toBe(false);

    const { "select-mode": select, pack, publish, version } = workflow.jobs;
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
    expect(pack.permissions).toEqual({ actions: "read", checks: "read", contents: "read" });
    const ci = pack.steps.find((step: { run?: string }) => step.run?.includes("gh run list"));
    expect(ci.run).toContain('--workflow ci.yml --branch main --event push --commit "$GITHUB_SHA"');
    expect(ci.run).toContain('gh run watch "$run_id" --exit-status');
    expect(pack.steps).toContainEqual(
      expect.objectContaining({
        env: { NPM_RELEASE_DIR: expect.any(String) },
        run: "pnpm test:publish",
      }),
    );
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
    expect(pack.steps.indexOf(ci)).toBeLessThan(pack.steps.indexOf(upload));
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

  it("runs only release-specific checks after the full PR gates", () => {
    const { packages, quality, unit, verify } = yaml(".github/workflows/ci.yml").jobs;
    expect(verify.needs).toContain("unit");
    expect(unit.steps).toContainEqual(expect.objectContaining({ run: "pnpm test" }));
    expect(quality.steps).toContainEqual(expect.objectContaining({ run: "pnpm check:ci" }));
    expect(quality.outputs.packages).toContain("steps.packages.outputs.changed");
    expect(packages.needs).toEqual(["verify", "quality"]);
    expect(packages.if).toContain("github.event_name == 'pull_request'");
    expect(packages.if).toContain("!github.event.pull_request.draft");
    expect(packages.if).toContain("needs.quality.outputs.packages == 'true'");
    expect(packages.permissions).toEqual({ contents: "read" });
    expect(packages.steps[0].with["fetch-depth"]).toBe(0);
    expect(packages.steps.flatMap((step: { run?: string }) => step.run ?? [])).toEqual([
      "pnpm verify:changeset --since origin/main",
      "pnpm changeset:status --since origin/main",
      "node --test public-packages/devtools/mystudio/pack/release.node-test.mjs",
      "pnpm test:publish",
    ]);
  });

  it("includes earlier package changes, renames and unavailable history", ({ onTestFinished }) => {
    const { quality } = yaml(".github/workflows/ci.yml").jobs;
    const select = quality.steps.find((step: { id?: string }) => step.id === "packages");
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
    const changed = (base: string, head: string) => {
      const output = f.write("output", "");
      const result = spawnSync("bash", ["-eo", "pipefail", "-c", select.run], {
        cwd: f.root,
        env: { BASE: base, GITHUB_OUTPUT: output, HEAD_SHA: head, PATH: process.env.PATH },
      });
      expect(result.status).toBe(0);
      return readFileSync(output, "utf8").trim();
    };
    const base = commit("README.md");
    const docs = commit("docs/change.md");
    expect(changed(base, docs)).toBe("changed=false");
    const pkg = commit("public-packages/ui/example.ts");
    expect(changed(base, commit("docs/more.md"))).toBe("changed=true");
    git("mv", "public-packages/ui/example.ts", "docs/example.ts");
    expect(changed(pkg, commit("docs/other.md"))).toBe("changed=true");
    expect(changed("missing", docs)).toBe("changed=true");
    for (const file of [
      ".github/actions/setup-workspace/action.yml",
      ".changeset/bug.md",
      "pnpm-lock.yaml",
    ]) {
      const previous = git("rev-parse", "HEAD");
      expect(changed(previous, commit(file))).toBe("changed=true");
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

  it("reuses typechecks separately and publishes large build caches only from main", () => {
    const { build, quality, unit, secrets } = yaml(".github/workflows/ci.yml").jobs;
    const types = quality.steps.find(
      (step: { name: string }) => step.name === "Cache Turbo typechecks",
    );
    expect(quality.env.TURBO_CACHE_MAX_AGE).toBe("1d");
    expect(build.env.TURBO_CACHE_MAX_AGE).toBe("1d");
    expect(types.with.path).toBe(".turbo/cache");
    expect(types.with.key).toContain("github.sha");
    expect(types.with["restore-keys"]).toContain("turbo-types");
    expect(JSON.stringify([unit, secrets])).not.toContain(".turbo/cache");
    const restore = build.steps.find((step: { id: string }) => step.id === "build_cache");
    const save = build.steps.find((step: { uses?: string }) =>
      step.uses?.startsWith("actions/cache/save@"),
    );
    expect(restore.uses).toMatch(/^actions\/cache\/restore@[a-f0-9]{40}$/);
    expect(restore.with.path.trim().split("\n")).toEqual([
      ".turbo/cache",
      "apps/devstudio/.next/cache/turbopack",
      "apps/devportfolio/.next/cache/turbopack",
    ]);
    expect(restore.with.key).toContain("steps.bucket.outputs.day");
    expect(restore.with.key).not.toContain("github.sha");
    expect(restore.with["restore-keys"]).toContain("turbo-build");
    expect(save.with.path).toBe(restore.with.path);
    expect(save.with.key).toContain("steps.build_cache.outputs.cache-primary-key");
    expect(save.if).toContain("github.event_name == 'push'");
    expect(save.if).toContain("github.ref == 'refs/heads/main'");
    expect(save.if).toContain("steps.build_cache.outputs.cache-hit != 'true'");
    const index = build.steps.findIndex(
      (step: { run: string }) => step.run === "pnpm build:verify",
    );
    expect(build.steps.indexOf(restore)).toBeLessThan(index);
    expect(build.steps.indexOf(save)).toBeGreaterThan(index);
  });

  it("builds production and Storybook together and requires both builds and unit tests", () => {
    const { jobs } = yaml(".github/workflows/ci.yml");
    expect(jobs.build.steps).toContainEqual(expect.objectContaining({ run: "pnpm build:verify" }));
    expect(jobs.storybook).toBeUndefined();
    expect(jobs.unit.steps).toContainEqual(expect.objectContaining({ run: "pnpm test" }));
    expect(yaml("package.json").scripts.test).toBe("vitest run");
    expect(jobs.verify.needs).toEqual(["unit", "build"]);
    const gate = jobs.verify.steps[0];
    expect(gate.env).toEqual({
      BUILD_RESULT: expect.stringContaining("needs.build.result"),
      UNIT_RESULT: expect.stringContaining("needs.unit.result"),
    });
    const verify = (unit: string, build: string) =>
      spawnSync("bash", ["-e", "-c", gate.run], {
        env: { ...process.env, BUILD_RESULT: build, UNIT_RESULT: unit },
      }).status;
    expect(verify("success", "success")).toBe(0);
    expect(verify("failure", "success")).toBe(1);
    expect(verify("success", "failure")).toBe(1);
  });

  it("groups routine npm and Actions updates every other Monday", () => {
    const config = yaml(".github/dependabot.yaml");
    expect(config["multi-ecosystem-groups"]).toEqual({
      dependencies: {
        schedule: { cronjob: "0 9 * * mon%2", interval: "cron", timezone: "Europe/Madrid" },
      },
    });
    expect(
      config.updates.map((update: Record<string, string>) => update["package-ecosystem"]),
    ).toEqual(["npm", "github-actions"]);
    for (const entry of config.updates) {
      expect(entry["multi-ecosystem-group"]).toBe("dependencies");
      expect(entry.patterns).toEqual(["*"]);
      expect(entry.schedule).toBeUndefined();
    }
  });

  it("starts automatic reviews after Verify and code quality, with independent explicit reruns", () => {
    const ci = yaml(".github/workflows/ci.yml");
    const { on, jobs, concurrency } = yaml(".github/workflows/pr-health.yml");
    expect(ci.on.pull_request.types).not.toContain("labeled");
    expect(ci.jobs.review.needs).toEqual(["verify", "quality"]);
    expect(ci.jobs.review.uses).toBe("$/.github/workflows/pr-health.yml");
    expect(ci.jobs.review.if).toContain("github.event.action == 'ready_for_review'");
    expect(ci.jobs.review.if).not.toContain("synchronize");
    expect(ci.jobs["browser-mydevportfolio"]).toBeUndefined();
    expect(on).toHaveProperty("workflow_call");
    expect(on.pull_request.types).toEqual([
      "labeled",
      "synchronize",
      "converted_to_draft",
      "closed",
    ]);
    expect(concurrency.group).toContain("github.event.label.name != 'ci:full'");
    expect(concurrency["cancel-in-progress"]).toBe(true);
    expect(jobs.select.if).toContain("!github.event.pull_request.draft");
    expect(jobs.select.if).toContain(
      "github.event.action == 'labeled' && github.event.label.name == 'ci:full'",
    );
    expect(jobs.select.if).not.toMatch(/synchronize|pull_request.labels/);
    expect(jobs.select.steps.at(-1).env.FULL_REVIEW).toContain("github.event.action == 'labeled'");
    expect(jobs["browser-mydevportfolio"].if).toContain("needs.select.outputs.portfolio");
    const journeys = jobs["browser-mydevportfolio"].steps.find(
      (step: { env?: { JOURNEYS?: string } }) => step.env?.JOURNEYS,
    );
    expect(journeys.env.JOURNEYS).toContain("needs.select.outputs.journeys");
    expect(journeys.if).toContain("steps.hosts.outcome == 'success'");
    expect(journeys.run).toContain('"$JOURNEYS"');
    expect(jobs.checks.if).toContain("needs.select.outputs.health");
    expect(jobs.checks.if).toContain("workflow_dispatch");
    const { tasks } = yaml("turbo.json");
    const required = tasks["//#check:ci:tasks"].dependsOn;
    expect(required).toContain("//#lint:docs");
    for (const group of ["//#health:pr:tasks", "//#quality:pr:tasks"]) {
      for (const check of tasks[group].dependsOn) expect(required).not.toContain(check);
    }
  });

  it("deploys only the combined site built by CI on matching verified main pushes", () => {
    const { jobs } = yaml(".github/workflows/ci.yml");
    const pages = yaml(".github/workflows/deploy-storybook.yml");
    const publish = jobs["deploy-storybook"];
    expect(Object.keys(pages.on)).toEqual(["workflow_call"]);
    expect(publish.needs).toEqual(["verify", "build"]);
    expect(publish.uses).toBe("$/.github/workflows/deploy-storybook.yml");
    expect(pages.jobs.deploy.permissions.pages).toBe("write");
    expect(pages.jobs.deploy.needs).toBeUndefined();
    expect(pages.jobs.smoke).toBeUndefined();
    expect(jobs.build.env.STORYBOOK_SCOPE).toBe("combined");
    const upload = jobs.build.steps.find((step: { uses?: string }) =>
      step.uses?.startsWith("actions/upload-pages-artifact@"),
    );
    expect(upload.with.path).toBe("apps/storybook-app/storybook-static");
    for (const condition of [upload.if, publish.if, pages.jobs.deploy.if]) {
      expect(condition).toContain("github.event_name == 'push'");
      expect(condition).toContain("github.ref == 'refs/heads/main'");
    }
    expect(upload.if).toContain("steps.pages.outputs.storybook == 'true'");
    expect(publish.if).toContain("needs.build.outputs.storybook == 'true'");
    const review = yaml(".github/workflows/pr-health.yml").jobs;
    expect(review.storybook.uses).toBe("$/.github/workflows/test-storybook.yml");
    expect(review.storybook.if).toBe(
      "github.event.action == 'labeled' && github.event.label.name == 'ci:full'",
    );
    expect(review.storybook.secrets).toBeUndefined();
    const smoke = yaml(".github/workflows/test-storybook.yml");
    expect(JSON.stringify(smoke)).toContain("pnpm test:storybook");
    expect(JSON.stringify([smoke, review, pages])).not.toMatch(
      /VERCEL_|build-storybook|build:verify/,
    );
    const visual = yaml(".github/workflows/chromatic-ui.yml");
    expect(visual.on.push.branches).toEqual(["main"]);
    expect(
      visual.jobs.chromatic.steps.find((step: { name: string }) => step.name === "Checkout").with
        .ref,
    ).toContain("github.event.pull_request.head.sha");
    expect(review.chromatic.if).toContain(
      "github.event.pull_request.head.repo.full_name == github.repository",
    );
    expect(review.chromatic.if).toContain("github.actor != 'dependabot[bot]'");
    expect(Object.keys(review.chromatic.secrets)).toEqual(["CHROMATIC_PROJECT_TOKEN"]);
  });

  it("reports both advisory checks in one commit-linked comment and keeps secret scanning strict", () => {
    const { jobs, permissions } = yaml(".github/workflows/pr-health.yml");
    expect(permissions).toEqual({ contents: "read" });
    expect(jobs.checks.if).toContain("!github.event.pull_request.draft");
    expect(jobs.checks["continue-on-error"]).toBe(true);
    for (const [id, run] of [
      ["health", 'pnpm check:health --pr --github-output "$GITHUB_OUTPUT"'],
      ["audit", 'pnpm check:health --audit --pr --github-output "$GITHUB_OUTPUT"'],
    ] as const) {
      expect(jobs.checks.steps).toContainEqual(
        expect.objectContaining({ "continue-on-error": true, id, run }),
      );
      expect(jobs.checks.outputs[id]).toContain(`steps.${id}.outputs.summary`);
      expect(jobs.comment.env.REPORT).toContain(`needs.checks.outputs.${id} || 'Incomplete`);
    }
    expect(jobs.comment["continue-on-error"]).toBe(true);
    expect(jobs.comment.env.REPORT).toContain("github.event.pull_request.head.sha");
    expect(jobs.comment.steps).toContainEqual(
      expect.objectContaining({
        uses: "./.github/actions/pr-comment",
        with: { body: expect.stringContaining("env.REPORT"), id: "pr-quality" },
      }),
    );
    const { secrets } = yaml(".github/workflows/ci.yml").jobs;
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

  it("offers only manual deployments that have a deploy job", () => {
    const { on, jobs } = yaml(".github/workflows/ci.yml");
    for (const application of on.workflow_dispatch.inputs.application.options) {
      const selected = deploymentSelection(
        "workflow_dispatch",
        { inputs: { application } },
        "",
        ".",
      );
      const targets = Object.entries(selected).filter(([, value]) => value === true);
      expect(targets.length).toBeGreaterThan(0);
      for (const [target] of targets) expect(jobs[`deploy-${target}`]).toBeDefined();
    }
  });

  it("uses the workspace Playwright version for visual tests", () => {
    const version = yaml("pnpm-workspace.yaml").catalog["@playwright/test"];
    const { visual } = yaml(".github/workflows/e2e.yml").jobs;
    expect(visual.container.image).toBe(`mcr.microsoft.com/playwright:v${version}-noble`);
  });

  it("passes weekly checks only when every required step succeeded", () => {
    const { steps } = yaml(".github/workflows/weekly.yml").jobs.analysis;
    const gate = steps.find((step: { id?: string }) => step.id === "findings");
    const active = new Set(steps.map((step: { id?: string }) => step.id));
    const env: Record<string, string> = {};
    for (const [name, expression] of Object.entries<string>(gate.env)) {
      // Linux bash rejects other names; the older bash on macOS lets them through.
      expect(name).toMatch(/^[A-Z_]+$/);
      const id = /steps\.(\w+)\.outcome/.exec(expression)?.[1];
      env[name] = id && active.has(id) ? "success" : "";
    }
    const run = (outcomes: Record<string, string>) =>
      spawnSync("bash", ["-eo", "pipefail", "-c", gate.run], {
        env: { ...process.env, GITHUB_OUTPUT: "/dev/null", ...outcomes },
      }).status;
    expect(run(env)).toBe(0);
    expect(run({ ...env, COVERAGE: "failure" })).toBe(1);
  });
});

describe("browser artifact retention", () => {
  it("allows review uploads to fail but keeps build inputs and requested baselines required", () => {
    const portfolio = yaml(".github/workflows/pr-health.yml").jobs["browser-mydevportfolio"];
    const { build, e2e, report, visual } = yaml(".github/workflows/e2e.yml").jobs;
    const steps = [portfolio, build, e2e, report, visual].flatMap((job) => job.steps);
    const uploads = steps.filter((step) => step.uses?.startsWith("actions/upload-artifact@"));
    expect(uploads).toHaveLength(7);
    for (const step of uploads) {
      const optional = [
        "Retain fixture screenshots",
        "Upload HTML report",
        "Upload visual report page",
        "Upload visual diffs",
      ].includes(step.name);
      expect(Boolean(step["continue-on-error"]), step.name).toBe(optional);
      if (optional) expect(step.with["retention-days"]).toBe(1);
    }
  });

  it("limits scheduled deletes to old browser reports across all pages", () => {
    const workflow = yaml(".github/workflows/cleanup-artifacts.yml");
    expect(Object.keys(workflow.on)).toEqual(["schedule"]);
    expect(workflow.permissions).toEqual({ actions: "write" });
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
