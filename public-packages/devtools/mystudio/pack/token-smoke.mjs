import { equal, match } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";

import { packCandidate } from "./candidate.mjs";

const { values } = parseArgs({
  options: { offline: { type: "boolean" }, "prior-ui": { type: "string" } },
});
const root = resolve(import.meta.dirname, "../../../..");
const { packageManager } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const scratch = mkdtempSync(join(tmpdir(), "mystudio-token-consumer-"));
const consumer = join(scratch, "consumer");
const env = {
  HOME: process.env.HOME,
  npm_config_globalconfig: join(scratch, "global.npmrc"),
  npm_config_userconfig: join(scratch, "user.npmrc"),
  PATH: process.env.PATH?.split(delimiter)
    .filter((entry) => entry && !resolve(entry).startsWith(`${root}${sep}`))
    .join(delimiter),
};
const commands = ["audit", "validate", "export", "diff", "generate"];

function packageArchive(name) {
  const stage = join(scratch, name);
  mkdirSync(stage);
  const pkg = packCandidate(join(root, "public-packages", name), stage);
  const archive = join(stage, "package.tgz");
  return { archive, bytes: statSync(archive).size, pkg };
}

const cssAndMotionProbe = `
import { deepEqual, match, ok } from "node:assert/strict";
import { readFile, realpath } from "node:fs/promises";
import { dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { compile } from "@tailwindcss/node";
import { motionDurations, motionEasings } from "@mystudio/ui/motion";
import { appearanceAttributes, cleanThemePreferences } from "@mystudio/ui/theme/appearance";

const root = await realpath(join(import.meta.dirname, "node_modules"));
for (const path of ["@mystudio/ui/foundation.css", "@mystudio/ui/tokens.css"]) {
  const entry = await realpath(fileURLToPath(import.meta.resolve(path)));
  ok(entry.startsWith(root + sep), path + " must resolve to the installed archive");
  const compiler = await compile(await readFile(entry, "utf8"), {
    base: dirname(entry),
    onDependency() {},
  });
  const css = compiler.build(["p-10", "rounded-md"]);
  match(css, /--spacing-md: 1rem/, path);
  match(css, /--transition-base: 200ms/, path);
  match(css, /\\.p-10\\s*\\{/, path);
}

deepEqual(motionDurations, { base: 200, fast: 150, medium: 300, slow: 500, smooth: 400 });
deepEqual(motionEasings.emphasized, [0.34, 1.56, 0.64, 1]);
const saved = cleanThemePreferences({
  mode: "system",
  theme: "studio",
  spacing: "relaxed",
  radius: "circle",
  transition: "elastic",
  animation: "base",
  ease: "emphasized",
  "effect-duration-multiplier": "0",
});
deepEqual(saved, {
  mode: "system",
  theme: "studio",
  spacing: "spacious",
  radius: "pill",
  transition: "bouncy",
  animation: "smooth",
  ease: "emphasized",
  "effect-duration-multiplier": "0",
});
const { attributes } = appearanceAttributes(saved);
deepEqual(attributes, {
  "data-spacing": "spacious",
  "data-radius": "pill",
  "data-transition": "bouncy",
  "data-animation": "smooth",
  "data-ease": "emphasized",
  "data-effect-duration-multiplier": "0",
});
`;

function installConsumer(dir, dependencies) {
  mkdirSync(dir);
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({
      dependencies,
      name: "mystudio-token-consumer",
      packageManager,
      private: true,
      type: "module",
    }),
  );
  const version = execFileSync("pnpm", ["--version"], { cwd: dir, encoding: "utf8", env }).trim();
  equal(`pnpm@${version}`, packageManager, "Use the same pnpm version as the repository");
  execFileSync(
    "pnpm",
    [
      "install",
      "--ignore-workspace",
      "--ignore-scripts",
      "--no-frozen-lockfile",
      values.offline ? "--offline" : "--prefer-offline",
    ],
    { cwd: dir, env, stdio: ["ignore", 2, 2] },
  );
}

function checkUi(dir) {
  writeFileSync(join(dir, "verify.mjs"), cssAndMotionProbe);
  execFileSync(process.execPath, ["verify.mjs"], { cwd: dir, env, stdio: "inherit" });
}

function archiveDependency(dir, archive) {
  return `file:${relative(dir, archive)}`;
}

function checkPrior(archive, dependencies) {
  const prior = join(scratch, "rollback-consumer");
  const pkg = JSON.parse(
    execFileSync("tar", ["-xOzf", archive, "package/package.json"], { encoding: "utf8" }),
  );
  equal(pkg.name, "@mystudio/ui");
  equal(pkg.version, "6.0.3");
  installConsumer(prior, { ...dependencies, [pkg.name]: archiveDependency(prior, archive) });
  checkUi(prior);
  return { bytes: statSync(archive).size, package: pkg.name, version: pkg.version };
}

try {
  const ui = packageArchive("ui");
  const tools = packageArchive("devtools");
  const peers = ["next", "react", "react-dom", "@tailwindcss/node"];
  const peerDependencies = Object.fromEntries(
    peers.map((name) => [name, ui.pkg.devDependencies[name]]),
  );
  installConsumer(consumer, {
    ...peerDependencies,
    [ui.pkg.name]: archiveDependency(consumer, ui.archive),
    [tools.pkg.name]: archiveDependency(consumer, tools.archive),
  });
  const bin = join(consumer, "node_modules", ".bin", "devtools");
  for (const command of commands) {
    const help = execFileSync(bin, ["tokens", command, "--help"], {
      cwd: consumer,
      encoding: "utf8",
      env,
    });
    match(help, new RegExp(`Usage: devtools tokens ${command}\\b`));
  }
  checkUi(consumer);
  const rollback = values["prior-ui"]
    ? checkPrior(resolve(values["prior-ui"]), peerDependencies)
    : undefined;
  process.stdout.write(
    `${JSON.stringify(
      {
        appearance: "@mystudio/ui/theme/appearance",
        archives: [ui, tools].map(({ bytes, pkg }) => ({
          bytes,
          package: pkg.name,
          version: pkg.version,
        })),
        cliCommands: commands,
        motion: "@mystudio/ui/motion",
        rollback,
        stylesheets: ["@mystudio/ui/foundation.css", "@mystudio/ui/tokens.css"],
        toolchain: { node: process.versions.node, packageManager },
      },
      null,
      2,
    )}\n`,
  );
} finally {
  rmSync(scratch, { force: true, recursive: true });
}
