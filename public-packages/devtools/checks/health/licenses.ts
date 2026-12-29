import { execFileSync } from "node:child_process";

import { result } from "./result.ts";

export function licenses(groups: Record<string, { name: string }[]>) {
  const common = new Set([
    "MIT",
    "ISC",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "Apache-2.0",
    "0BSD",
    "MIT-0",
    "Unlicense",
  ]);
  const issues = Object.entries(groups).flatMap(([license, packages]) =>
    common.has(license) ? [] : packages.map((pkg) => `${pkg.name} (${license})`),
  );
  return result(
    "licenses",
    issues.sort(),
    "Review licenses outside the common permissive list, including unknown and mixed licenses.",
  );
}

export function checkLicenses() {
  const json = execFileSync("pnpm", ["-r", "licenses", "list", "--json"], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  return licenses(JSON.parse(json));
}
