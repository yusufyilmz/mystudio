import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { ConventionsConfig } from "../checks/conventions/config.ts";
import { repoRoot } from "./repository/repository.ts";

export interface SkillSettings {
  optionalAliases?: string[];
  requiredAliases?: string[];
  retiredPackages?: Record<string, string>;
}

export interface SecuritySettings {
  allowedPublishRegistries?: string[];
  forbiddenDependencies?: string[];
  forbiddenFiles?: string[];
}

export interface DesignSettings {
  colors?: string[];
  /** Stylesheets that define the tokens, relative to the project root, in import order. */
  css: string | string[];
  maxBytes?: number;
  maxTokens?: number;
  motion?: Record<string, Partial<Record<"duration" | "delay" | "timingFunction", string>>>;
  reference?: { file: string; css: string[] };
  rounded?: string[];
  spacing?: string[];
  /** Theme suffix to the data attributes that select it. "" is the default theme. */
  themes: Record<string, Record<string, string>>;
  typography?: Record<string, Record<string, string | number>>;
}

interface RepositorySettings {
  /** Package name to the Markdown file for its catalog, relative to the project root. */
  catalogOutputs?: Record<string, string>;
  catalogRenderer?: string;
  checkConfigDirectory?: string;
  checks?: Record<string, string>;
  conventions?: ConventionsConfig;
  design?: DesignSettings;
  exports?: Record<string, string[]>;
  figma?: { fileUrl: string; pages: string[]; register: string };
  generators?: {
    scope?: string;
    devToolsVersion?: string;
    packageDirectory?: string;
    componentDirectory?: string;
  };
  health?: {
    sources?: string[];
    accessibility?: string[];
    buildDirectory?: string;
    schemas?: string[];
    examples?: string[];
    /** Class prefixes that other libraries add at runtime, skipped by the unused CSS check. */
    externalClasses?: string[];
    keptCss?: string[];
  };
  hostManifest?: string;
  hostModules?: { themeOptions?: string };
  i18n?: { project?: string; files?: string[] };
  pr?: {
    /** Remote-tracking branch that pull requests target. Defaults to origin/main. */
    base?: string;
    /** Root script that runs before a commit is created. Defaults to verify:affected. */
    verify?: string;
  };
  security?: SecuritySettings;
  skills?: SkillSettings;
  /** Allowed top folders for each source root, such as packages/example/src. */
  sourceFolders?: Record<string, string[]>;
  staged?: {
    skipAgents?: string[];
    skipCatalogs?: string[];
  };
  storybook?: {
    roots?: Record<string, string>;
    prefixes?: Record<string, string>;
    titles?: Record<string, string>;
    directory?: string;
    workspaceDirs?: string[];
    exclude?: string[];
  };
  supabase?: { typesFile?: string; workdir?: string };
  uiModels?: {
    /** Map paths under uiSource to TypeScript sources relative to the project root. */
    files: Record<string, string>;
    imports?: Record<string, string>;
  };
  uiPackage?: string;
  uiSource?: string;
}

export function readSettings(root: string): RepositorySettings {
  const file = join(root, "repo-cli.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}

export const settings = readSettings(repoRoot);
