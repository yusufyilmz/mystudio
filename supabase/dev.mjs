// Hosted development uses a single approved project. Local Supabase keeps its own commands.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const ref = "quepwjalwkfzxyqhtyby";
const url = `https://${ref}.supabase.co`;
const credentials = join(root, ".env.dev-accounts");
const marker = "# Written by pnpm supabase:env:dev";

function checkLink() {
  const temp = join(root, "supabase", ".temp");
  const project = join(temp, "project-ref");
  const metadata = join(temp, "linked-project.json");
  if (
    !existsSync(project) ||
    readFileSync(project, "utf8").trim() !== ref ||
    (existsSync(metadata) && JSON.parse(readFileSync(metadata, "utf8")).ref !== ref)
  ) {
    throw new Error("Link the mystudio project before using dev commands.");
  }
}

function apiKeys() {
  const result = spawnSync(
    "supabase",
    ["projects", "api-keys", "--project-ref", ref, "--reveal", "--output-format", "json"],
    { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  // CLI diagnostics and JSON errors can contain keys. Never forward either.
  try {
    if (result.status === 0) {
      const data = JSON.parse(result.stdout);
      const keys = Array.isArray(data) ? data : data.keys;
      if (Array.isArray(keys)) return keys;
    }
  } catch {
    // Report only a safe diagnostic below.
  }
  throw new Error("Could not read mystudio API keys. Check Supabase CLI login.");
}

function configureApps(apps) {
  const files = apps.map((app) => {
    const dir = join(root, "apps", app);
    if (
      !/^[a-z0-9][a-z0-9-]*$/.test(app) ||
      !lstatSync(dir, { throwIfNoEntry: false })?.isDirectory() ||
      !existsSync(join(dir, "package.json"))
    ) {
      throw new Error("Expected an app folder name under apps/.");
    }
    const file = join(dir, ".env.development.local");
    const stat = lstatSync(file, { throwIfNoEntry: false });
    const current = stat?.isFile() ? readFileSync(file, "utf8") : "";
    if (stat && !current.startsWith(`${marker}\n`)) {
      throw new Error(
        `Preserving existing ${file}. Configure its public Supabase settings manually.`,
      );
    }
    const extras = current
      .split("\n")
      .slice(1)
      .filter(
        (line) =>
          line &&
          !/^(NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY|LOCAL_TEST_LOGIN)=/.test(
            line,
          ),
      );
    return { extras, file };
  });
  const keys = apiKeys();
  const key = (keys.find((k) => k.type === "publishable") ?? keys.find((k) => k.name === "anon"))
    ?.api_key;
  if (!key || !/^[\w.-]+$/.test(key) || key.startsWith("sb_secret_")) {
    throw new Error("No public API key available.");
  }
  const lines = [
    marker,
    `NEXT_PUBLIC_SUPABASE_URL=${url}`,
    `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${key}`,
    "LOCAL_TEST_LOGIN=false",
  ];
  for (const { file, extras } of files)
    writeFileSync(file, [...lines, ...extras, ""].join("\n"), { mode: 0o600 });
  process.stdout.write(`Using mystudio for ${apps.join(", ")}. Restart any running dev servers.\n`);
}

async function createUser() {
  if (existsSync(credentials)) {
    process.stdout.write("Preserved .env.dev-accounts. No users or passwords changed.\n");
    return;
  }
  const key = apiKeys().find((k) => k.type === "secret")?.api_key;
  if (!key) throw new Error("No server secret key available for mystudio.");
  const email = `studio-${randomBytes(6).toString("hex")}@mystudio.test`;
  const password = `${randomBytes(24).toString("base64url")}-aA1!`;
  const response = await fetch(`${url}/auth/v1/admin/users`, {
    body: JSON.stringify({ email, email_confirm: true, password }),
    headers: { apikey: key, "Content-Type": "application/json" },
    method: "POST",
    redirect: "error",
  });
  if (!response.ok) throw new Error(`Test account creation failed (HTTP ${response.status}).`);
  writeFileSync(credentials, `TEST_EMAIL=${email}\nTEST_PASSWORD=${password}\n`, {
    flag: "wx",
    mode: 0o600,
  });
  process.stdout.write(
    "Created one confirmed user. Sign in with the details in .env.dev-accounts.\n",
  );
}

const [task, ...args] = process.argv.slice(2);
checkLink();
if (task === "env") configureApps(args.length ? args : ["devstudio", "devportfolio"]);
else if (task === "users" && !args.length) await createUser();
else if (task === "migrate" && args.length === 1 && ["--dry-run", "--apply"].includes(args[0])) {
  const options = args[0] === "--dry-run" ? ["--dry-run"] : [];
  const result = spawnSync("supabase", ["db", "push", "--linked", ...options], {
    cwd: root,
    stdio: "inherit",
  });
  process.exitCode = result.status ?? 1;
} else throw new Error("Use env [app ...], users, or migrate --dry-run|--apply.");
