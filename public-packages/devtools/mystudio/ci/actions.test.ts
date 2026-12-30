import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parse } from "yaml";

import { repoRoot } from "../../shared/repository/repository.ts";

type Step = { uses?: string; run?: string; with?: Record<string, unknown> };

function yaml(path: string) {
  return parse(readFileSync(join(repoRoot, path), "utf8"));
}

const workspace = "$/.github/actions/setup-workspace";
const chromium = "$/.github/actions/setup-chromium";
const restore = "$/.github/actions/restore-studio-build";

describe("shared workflow actions", () => {
  it("keeps all tracked symlinks resolvable when GitHub unpacks the action repository", () => {
    // The runner unpacks the whole repository before it can start a single action.
    const index = execFileSync("git", ["ls-files", "--stage", "-z"], {
      cwd: repoRoot,
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
    });
    const links = index.split("\0").filter((line) => line.startsWith("120000 "));
    const paths = links.map((line) => line.slice(line.indexOf("\t") + 1));
    expect(paths.filter((path) => !existsSync(join(repoRoot, path)))).toEqual([]);
  });

  it.each([
    workspace,
    chromium,
    restore,
    "$/.github/actions/pr-comment",
    "$/.github/actions/weekly",
    "$/.github/actions/deploy-studio",
    "$/.github/actions/verify-storybook",
    "$/public-packages/devtools/ci",
  ])("pins every external action and specifies the shell in %s", (path) => {
    const { runs } = yaml(`${path.slice(2)}/action.yml`);
    expect(runs.using).toBe("composite");
    for (const step of runs.steps) {
      if (step.uses) expect(step.uses).toMatch(/@[a-f0-9]{40}$/);
      else expect(step.shell).toBe("bash");
    }
  });

  it("loads the CI module from the pinned action before workspace installation", () => {
    const { runs, outputs } = yaml("public-packages/devtools/ci/action.yml");
    expect(outputs.module.value).toMatch(/^\$\{\{ steps\.entry\.outputs\.module \}\}$/);
    expect(runs.steps[0].id).toBe("entry");
    expect(runs.steps).toHaveLength(1);
    expect(runs.steps[0].run).toContain('test -f "$GITHUB_ACTION_PATH/affected.ts"');
    expect(runs.steps[0].run).toContain("module=%s/affected.ts");
    expect(runs.steps[0].run).toContain('>> "$GITHUB_OUTPUT"');
    expect(runs.steps[0].run).not.toContain("GITHUB_ENV");
  });

  it("uses the workspace pins and keeps release installs uncached and script-free", () => {
    const { inputs, runs } = yaml(".github/actions/setup-workspace/action.yml");
    const [pnpm, node, normal, release] = runs.steps;
    expect(inputs.release.default).toBe("false");
    expect(yaml("package.json").packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+$/);
    expect(pnpm.uses).toMatch(/^pnpm\/action-setup@/);
    expect(pnpm.with).toEqual({ cache: false });
    expect(node.uses).toMatch(/^actions\/setup-node@/);
    expect(node.with).toEqual({
      cache: expect.stringContaining("inputs.release == 'false' && 'pnpm' || ''"),
      "node-version-file": ".nvmrc",
      "package-manager-cache": false,
    });
    expect(normal).toMatchObject({
      if: "inputs.release == 'false'",
      run: "pnpm install --frozen-lockfile",
    });
    expect(release).toMatchObject({
      if: "inputs.release != 'false'",
      run: "pnpm install --frozen-lockfile --ignore-scripts",
    });
    const workflow = yaml(".github/workflows/publish.yml");
    const ci = yaml(".github/workflows/ci.yml");
    for (const job of [
      ci.jobs.packages,
      workflow.jobs["select-mode"],
      workflow.jobs.version,
      workflow.jobs.pack,
    ]) {
      expect(job.steps).toContainEqual(
        expect.objectContaining({ uses: workspace, with: { release: "true" } }),
      );
    }
    expect(workflow.jobs.publish.steps.some((step: Step) => step.uses === workspace)).toBe(false);
  });

  it("installs system dependencies on browser cache hits and the browser on misses", () => {
    const { inputs, runs } = yaml(".github/actions/setup-chromium/action.yml");
    expect(inputs.cache.default).toBe("false");
    expect(runs.steps).toMatchObject([
      { id: "browsers", if: "inputs.cache == 'true'", with: { path: "~/.cache/ms-playwright" } },
      {
        if: "steps.browsers.outputs.cache-hit != 'true'",
        run: "pnpm exec playwright install --with-deps chromium",
      },
      {
        if: "steps.browsers.outputs.cache-hit == 'true'",
        run: "pnpm exec playwright install-deps chromium",
      },
    ]);
  });

  it("restores the same fixture archive for journeys and screenshots", () => {
    const { e2e, visual, fixtures } = yaml(".github/workflows/e2e.yml").jobs;
    const build = yaml(".github/workflows/ci.yml").jobs.fixtures;
    expect(e2e.steps).toContainEqual(
      expect.objectContaining({ uses: chromium, with: { cache: "true" } }),
    );
    expect(visual.steps.some((step: Step) => step.uses === chromium)).toBe(false);
    const archive = build.steps.find((step: Step) =>
      step.uses?.startsWith("actions/upload-artifact@"),
    );
    const [download, extract] = yaml(".github/actions/restore-studio-build/action.yml").runs.steps;
    expect(download.with.name).toBe(archive.with.name);
    expect(extract.run).toBe(`tar -xf ${archive.with.path} -C apps/devstudio`);
    for (const job of [e2e, visual, fixtures]) {
      expect(job.steps).toContainEqual(expect.objectContaining({ uses: restore }));
    }
  });

  it("checks out the repository before each workspace install and keeps Chromatic optional", () => {
    for (const file of ["ci", "storybook", "e2e", "publish"]) {
      const { jobs } = yaml(`.github/workflows/${file}.yml`);
      for (const { steps = [] } of Object.values<{ steps?: Step[] }>(jobs)) {
        const setup = steps.findIndex((step) => step.uses === workspace);
        const browser = steps.findIndex((step) => step.uses === chromium);
        if (setup < 0 && browser < 0) continue;
        expect(setup).toBeGreaterThan(0);
        if (browser >= 0) expect(setup).toBeLessThan(browser);
        expect(steps.slice(0, setup)).toContainEqual(
          expect.objectContaining({ uses: expect.stringMatching(/^actions\/checkout@/) }),
        );
        expect(steps.filter((step) => step.uses === workspace)).toHaveLength(1);
        expect(steps.some((step) => step.run?.startsWith("pnpm install"))).toBe(false);
      }
    }
    const { chromatic } = yaml(".github/workflows/storybook.yml").jobs;
    expect(chromatic.steps).toContainEqual(
      expect.objectContaining({ if: "env.CHROMATIC_PROJECT_TOKEN != ''", uses: workspace }),
    );
  });
});
