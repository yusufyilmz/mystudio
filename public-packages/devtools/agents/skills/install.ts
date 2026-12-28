import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { generateInstalledCatalog, skillCatalogs } from "../../generators/catalog/installed.ts";
import { formatError } from "../../shared/helpers.ts";
import { logError, logInfo } from "../../shared/logger/log.ts";
import { projectPath } from "../../shared/repository/project.ts";
import { parseHeader } from "./frontmatter.ts";
import { lockClaimsFolder, readRegistryLockNames } from "./registry-lock.ts";

/** Skills other apps can install, with the files that work outside this repository. */
export const sharedSkills: Record<string, readonly string[]> = {
  "compact-context": ["SKILL.md"],
  "create-plan": [
    "SKILL.md",
    "references/plan-template.md",
    "scripts/mark-task.mjs",
    "workflows/plan-and-execute.md",
  ],
  "create-skill": [
    "SKILL.md",
    "references/authoring-standards.md",
    "references/testing-skills.md",
    "workflows/create-and-evaluate.md",
  ],
  "create-subagent": [
    "SKILL.md",
    "references/claude-agent-format.md",
    "scripts/scaffold-agent.mjs",
    "workflows/create-and-review.md",
  ],
  "design-implementation": [
    "SKILL.md",
    "agents/openai.yaml",
    "workflows/build-from-figma.md",
    "workflows/code-connect.md",
    "workflows/compare-and-sync.md",
  ],
  "design-review": [
    "SKILL.md",
    "agents/openai.yaml",
    "references/figma-craft.md",
    "references/library-organization.md",
    "references/property-sheet.md",
    "references/review-receipt.md",
    "references/visual-quality.md",
    "workflows/component-review.md",
    "workflows/create-component.md",
    "workflows/finishing-pass.md",
    "workflows/page-art-direction.md",
    "workflows/plan-work.md",
    "workflows/sections.md",
    "workflows/token-effect-audit.md",
    "workflows/variable-migration.md",
  ],
  "developing-page": [
    "SKILL.md",
    "references/app-layout.md",
    "references/backgrounds-and-effects.md",
    "workflows/generic-page.md",
  ],
  "manage-skills": ["SKILL.md"],
  "repo-development": ["SKILL.md", "agents/openai.yaml"],
  "repo-pr": ["SKILL.md"],
  "repo-review": ["SKILL.md"],
  "repo-storybook": ["SKILL.md"],
  "repo-ui": ["SKILL.md", "references/rendered-review.md"],
  "repo-workflow": ["SKILL.md"],
  "repository-lookup": ["SKILL.md", "references/commands.md", "workflows/search-and-stop.md"],
  "save-tokens": ["SKILL.md"],
  "using-mystudio-services": [
    "SKILL.md",
    "references/auth.md",
    "references/billing.md",
    "references/limits-and-cache.md",
    "references/notifications.md",
    "references/storage-and-user.md",
  ],
  "using-mystudio-ui": [
    "SKILL.md",
    "references/cards-and-buttons.md",
    "references/categories.md",
    "references/sections-and-layout.md",
    "references/theme.md",
    "workflows/change-theme-preference.md",
    "workflows/choose-control.md",
    "workflows/fix-missing-styles.md",
    "workflows/scope-preview.md",
  ],
};

/** The built-in manager and packed skills live beside the installer. Other sources are repo skills. */
export function skillSource(name: string) {
  const bundled = fileURLToPath(new URL(`./shared/${name}/`, import.meta.url));
  return fs.existsSync(bundled)
    ? bundled
    : fileURLToPath(new URL(`../../../../.agents/skills/${name}/`, import.meta.url));
}

/** The named skills and every shared skill their files link to, directly or through another one. */
function withLinkedSkills(names: string[]) {
  const all = new Set(names);
  // A Set iterates over entries added during the loop, so this follows links to any depth.
  for (const name of all) {
    const source = skillSource(name);
    for (const file of sharedSkills[name] ?? []) {
      const content = fs.readFileSync(path.join(source, file), "utf8");
      for (const [, linked = ""] of content.matchAll(/\]\((?:\.\.\/)+([a-z0-9-]+)\//g))
        if (linked in sharedSkills) all.add(linked);
    }
  }
  return [...all];
}

function selectSkills(root: string, names: string[], update: boolean, info = logInfo) {
  const available = Object.keys(sharedSkills);
  if (update) {
    if (names.length) throw new Error("Omit skill names when using --update.");
    // Only refresh existing entries. Following links here could re-enable disabled skills.
    const installed = available.filter((name) => {
      const relative = `.agents/skills/${name}/SKILL.md`;
      const entry = projectPath(root, relative);
      if (!fs.statSync(entry, { throwIfNoEntry: false })?.isFile()) return false;
      if (fs.existsSync(`${entry}.devtools-disabled`))
        throw new Error(
          `Both enabled and disabled copies exist for ${relative}. Resolve the conflict first.`,
        );
      if (parseHeader(fs.readFileSync(entry, "utf8")).fields?.get("name") !== name)
        throw new Error(
          `Cannot update ${relative}: expected the skill name "${name}" in frontmatter.`,
        );
      return true;
    });
    if (!installed.length) info("No installed shared skills to update.");
    return installed;
  }
  if (!names.length)
    throw new Error(`Name a skill to install or pass --update. Available: ${available.join(", ")}`);
  const unknown = names.filter((name) => !available.includes(name));
  if (unknown.length)
    throw new Error(`Unknown skill: ${unknown.join(", ")}. Available: ${available.join(", ")}`);

  const selected = withLinkedSkills(names);
  const linked = selected.filter((name) => !names.includes(name));
  if (linked.length) info(`Also installing ${linked.join(", ")}: the named skills link to them.`);
  return selected;
}

export interface InstallOptions {
  dryRun?: boolean;
  force?: boolean;
  update?: boolean;
}

/** Validate every destination before the first write, including nested resources and catalogs. */
function planSkill(root: string, name: string) {
  if (
    readRegistryLockNames(path.join(root, "skills-lock.json")).some((key) =>
      lockClaimsFolder(key, name),
    )
  )
    throw new Error(
      `Skill ${name} belongs to the external provider lock. Shared installation would overwrite it.`,
    );
  const source = skillSource(name);
  const relative = path.join(".agents", "skills", name);
  const disabled = projectPath(root, path.join(relative, "SKILL.md.devtools-disabled"));
  if (fs.lstatSync(disabled, { throwIfNoEntry: false }))
    throw new Error(`Skill ${name} is disabled. Enable it before reinstalling shared files.`);
  const changed: { content: string; destination: string }[] = [];
  const edited: string[] = [];
  let needsDesign = false;
  for (const file of sharedSkills[name] ?? []) {
    const content = fs.readFileSync(path.join(source, file), "utf8");
    const destination = projectPath(root, path.join(relative, file));
    needsDesign ||= content.includes("/DESIGN.md)");
    if (fs.existsSync(destination)) {
      if (fs.readFileSync(destination, "utf8") === content) continue;
      edited.push(file);
    }
    changed.push({ content, destination });
  }

  // In the source repository the workspace catalog generator owns these files.
  const catalog =
    path.resolve(source) === path.join(root, relative) ? undefined : skillCatalogs[name];
  if (catalog) projectPath(root, catalog.output);
  return { catalog, changed, edited, name, needsDesign, relative };
}

type InstallReporter = { info: typeof logInfo; error: typeof logError };

function applySkill(
  root: string,
  plan: ReturnType<typeof planSkill>,
  dryRun: boolean,
  reporter: InstallReporter,
) {
  const { catalog, changed, name, relative } = plan;
  const action = dryRun ? "Would write" : "Wrote";
  for (const { content, destination } of changed) {
    if (!dryRun) {
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, content);
    }
    reporter.info(`${action} ${path.relative(root, destination)}`);
  }
  if (catalog) {
    try {
      const { stale } = generateInstalledCatalog(root, catalog, dryRun);
      for (const file of stale) reporter.info(`${action} ${file}`);
      if (stale.length) return true;
    } catch (error) {
      reporter.error(`No catalog for ${name}. ${formatError(error)}`);
      return false;
    }
  }
  if (!changed.length) reporter.info(`Up to date: ${relative}`);
  return true;
}

/** Only listed files are replaceable. Keep host notes and other project files in every mode. */
export function installSkills(
  rootDir: string,
  names: string[],
  { dryRun = false, force = false, update = false }: InstallOptions = {},
  reporter: InstallReporter = { error: logError, info: logInfo },
): number {
  const root = fs.realpathSync(rootDir);
  const plans = selectSkills(root, names, update, reporter.info).map((name) =>
    planSkill(root, name),
  );
  let failed = false;
  for (const plan of plans) {
    if (plan.edited.length && !force && !update) {
      reporter.error(
        `Kept ${plan.relative}: ${plan.edited.join(", ")} differs from the shared version. Move local notes to references/host.md, then use --force.`,
      );
      failed = true;
      continue;
    }
    if (!applySkill(root, plan, dryRun, reporter)) failed = true;
  }
  if (plans.some((plan) => plan.needsDesign) && !fs.existsSync(path.join(root, "DESIGN.md")))
    reporter.info(
      "The skills link to DESIGN.md at the project root. Add this app's design guide there.",
    );
  return failed ? 1 : 0;
}

export function previewSharedInstall(rootDir: string, names: string[]) {
  const root = fs.realpathSync(rootDir);
  return selectSkills(root, names, false, () => {}).map((name) => {
    const plan = planSkill(root, name);
    if (plan.edited.length)
      throw new Error(
        `Kept ${plan.relative}: shared files differ. Review local edits before using CLI --force.`,
      );
    const catalogFiles = plan.catalog
      ? generateInstalledCatalog(root, plan.catalog, true).stale
      : [];
    return {
      files: [
        ...plan.changed.map(({ destination }) => path.relative(root, destination)),
        ...catalogFiles,
      ],
      name,
    };
  });
}
