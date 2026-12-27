import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, it } from "vitest";

let root: string;
const file = (name: string) => join(root, name);
const read = (name: string) => readFileSync(file(name), "utf8");
const envFile = (name: string) => `apps/${name}/.env.development.local`;
const run = (...args: string[]) =>
  spawnSync(process.execPath, ["--import", "./mock.mjs", "supabase/dev.mjs", ...args], {
    cwd: root,
    encoding: "utf8",
    env: { NODE_ENV: "test", PATH: file("bin") },
  });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "shared-supabase-"));
  mkdirSync(file("supabase/.temp"), { recursive: true });
  copyFileSync(new URL("../../../../supabase/dev.mjs", import.meta.url), file("supabase/dev.mjs"));
  writeFileSync(file("supabase/.temp/project-ref"), "quepwjalwkfzxyqhtyby");
  for (const app of ["devstudio", "devportfolio", "future"]) {
    mkdirSync(file(`apps/${app}`), { recursive: true });
    writeFileSync(file(`apps/${app}/package.json`), "{}");
  }
  mkdirSync(file("bin"));
  writeFileSync(
    file("bin/supabase"),
    `#!/bin/sh
echo '{"keys":[{"type":"publishable","api_key":"fixture-public"},{"type":"secret","api_key":"fixture-private"}]}'
`,
    { mode: 0o700 },
  );

  writeFileSync(
    file("mock.mjs"),
    `
    import { writeFileSync } from "node:fs";
    globalThis.fetch = async (url, options) => {
      const account = JSON.parse(options.body);
      if (!url.endsWith("/auth/v1/admin/users") || options.headers.apikey !== "fixture-private" ||
          !account.email_confirm || account.app_metadata) throw new Error("Unexpected request");
      writeFileSync("created", options.body, {flag: "wx"});
      return {ok: true};
    };
  `,
  );
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

it("configures both apps and supports a named future app without exposing a server key", () => {
  expect(run("env").status).toBe(0);
  const studio = read(envFile("devstudio"));
  expect(studio).toBe(read(envFile("devportfolio")));
  expect(studio).toContain("PUBLISHABLE_KEY=fixture-public");
  expect(studio).toContain("LOCAL_TEST_LOGIN=false");
  expect(studio).not.toContain("fixture-private");
  expect(existsSync(file(envFile("future")))).toBe(false);
  expect(run("env", "future").status).toBe(0);
  expect(read(envFile("future"))).toBe(studio);
});

it("checks all destinations before writing and refuses a different linked project", () => {
  writeFileSync(file(envFile("devportfolio")), "CUSTOM=1");
  expect(run("env").status).toBe(1);
  expect(read(envFile("devportfolio"))).toBe("CUSTOM=1");
  expect(existsSync(file(envFile("devstudio")))).toBe(false);
  expect(run("migrate").status).toBe(1);
  writeFileSync(file("supabase/.temp/project-ref"), "unrelated");
  expect(run("users").status).toBe(1);
  expect(existsSync(file("created"))).toBe(false);
});

it("creates one confirmed account and keeps the password private on reruns", () => {
  const first = run("users");
  expect(first.status).toBe(0);
  const { email, password } = JSON.parse(read("created"));
  expect(read(".env.dev-accounts")).toBe(`TEST_EMAIL=${email}\nTEST_PASSWORD=${password}\n`);
  expect(statSync(file(".env.dev-accounts")).mode & 0o777).toBe(0o600);
  expect(first.stdout + first.stderr).not.toContain(password);
  expect(run("users").status).toBe(0);
});
