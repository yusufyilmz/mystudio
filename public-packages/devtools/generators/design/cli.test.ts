import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { runCli } from "../../testing/support/run-cli.ts";

const cli = join(import.meta.dirname, "cli.ts");
let project: string;
const file = (name: string) => join(project, name);
function write(name: string, contents: string) {
  mkdirSync(dirname(file(name)), { recursive: true });
  writeFileSync(file(name), contents);
}
const read = () => readFileSync(file("DESIGN.md"), "utf8");
const run = (...args: string[]) => runCli(cli, ["--root", project, ...args]);
/** A real process, to cover the entry file itself. */
const spawn = (...args: string[]) =>
  spawnSync(process.execPath, [cli, "--root", project, ...args], { encoding: "utf8" });

const css = `:root { --spacing: 0.25rem; --spacing-md: 1rem; --radius-md: calc(0.375rem * 2); --radius-full: 9999px; --ink: rgb(11 17 27); }
[data-mode="light"] { --background: #ffffff; --primary: light-dark(#111111, #eeeeee); }
[data-mode="dark"] { --background: var(--ink); --primary: light-dark(#111111, #eeeeee); }
`;
const design = {
  colors: ["background", "primary"],
  css: "styles/app.css",
  rounded: ["md", "full"],
  spacing: ["unit", "md"],
  themes: { "": { mode: "light" }, dark: { mode: "dark" } },
};
const guide = `---
name: Market
components:
  button:
    backgroundColor: "{colors.primary}"
---

# Market design

Own words stay.
`;
const config = (changes: object = {}) =>
  write("repo-cli.json", JSON.stringify({ design: { ...design, ...changes } }));

describe("DESIGN.md values", () => {
  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "design-values-"));
    write("styles/app.css", css);
    write("DESIGN.md", guide);
    config();
  });
  afterEach(() => rmSync(project, { force: true, recursive: true }));

  it("previews and checks both guides, preserves prose and rejects broken references before writing", async () => {
    const source = join(import.meta.dirname, "../../../ui/src");
    for (const dir of ["styles/tokens", "effects"]) {
      cpSync(join(source, dir), file(dir), {
        filter: (path) => path.endsWith(".css") || statSync(path).isDirectory(),
        recursive: true,
      });
    }
    const reference = {
      css: [
        "styles/tokens/appearance/*.css",
        "styles/tokens/effects/*.css",
        "styles/tokens/motion.css",
        "effects/**/*.css",
      ],
      file: "docs/theme-reference.md",
    };
    write(
      "repo-cli.json",
      JSON.stringify({
        design: {
          ...design,
          motion: { enter: { duration: "100ms" } },
          reference,
          typography: { body: { fontSize: "16px" } },
        },
        hostModules: { themeOptions: "./options.cjs" },
      }),
    );
    write(
      "options.cjs",
      `module.exports = {
      appearanceOptions: {theme: ["studio"], mode: ["light","dark"], border: ["thin"], shadow: ["soft"], animation: ["smooth"], transition: ["base"], "effect-intensity": ["none","subtle","balanced","expressive"]},
      interfaceThemePresets: {studio: {border: "thin"}},
      appearanceAttributeName: key => "data-" + key
    }`,
    );
    const marker = (name: string, id: string) =>
      `<!-- mystudio:${name}:begin id=${id} -->\n<!-- mystudio:${name}:end id=${id} -->`;
    const initial = `${guide}\n${marker("design.md", "theme")}\n`;
    write("DESIGN.md", initial);
    const original = [
      "# Reference",
      "Own prose.",
      ...["options", "appearance", "animations", "presets"].map((id) =>
        marker("theme-reference.md", id),
      ),
    ].join("\n\n");
    write(reference.file, original);
    const readReference = () => readFileSync(file(reference.file), "utf8");
    const preview = await run("--dry-run");
    expect(preview.status, preview.stderr).toBe(0);
    expect(preview.stdout).toContain("Own prose.");
    expect(read()).toBe(initial);
    expect(readReference()).toBe(original);
    const result = await run();
    expect(result.status, result.stderr).toBe(0);
    const generated = readReference();
    expect(generated).toContain("Own prose.");
    expect(generated).toContain("data-border");
    expect(generated).toContain("--shadow-md");
    expect(read()).toContain("Own words stay.");
    expect((await run("--check")).status).toBe(0);
    const timing = "styles/tokens/appearance/timing.css";
    const sourceTiming = readFileSync(file(timing), "utf8");
    write(
      timing,
      sourceTiming.replace(/--transition-smooth: [^;]+;/, "--transition-smooth: 417ms;"),
    );
    expect((await run("--check")).status).toBe(1);
    expect(readReference()).toBe(generated);
    write(timing, sourceTiming);
    const stale = generated.replace("--shadow-md", "--obsolete");
    write(reference.file, stale);
    const check = await runCli(join(import.meta.dirname, "../../checks/design/cli.ts"), [
      "--root",
      project,
    ]);
    expect(check.status).toBe(1);
    expect(check.stderr).toContain(reference.file);
    expect(readReference()).toBe(stale);
    write("DESIGN.md", `${initial}\n[Old](docs/theme-reference.md#retired)\n`);
    const before = read();
    expect((await run()).status).toBe(2);
    expect(read()).toBe(before);
    expect(readReference()).toBe(stale);
    write("DESIGN.md", initial);
    write(reference.file, original.replace(marker("theme-reference.md", "appearance"), ""));
    expect((await run()).stderr).toContain("appearance");
    expect(read()).toBe(initial);
  });

  it("fills marked header blocks with computed values for each theme", async () => {
    const result = await run();
    expect(result.status, result.stderr).toBe(0);
    const text = read();
    expect(text).toContain(`colors:
  # mystudio:design.md:begin id=colors
  background: "#ffffff"
  primary: "#111111"
  background-dark: "#0b111b"
  primary-dark: "#eeeeee"
  # mystudio:design.md:end id=colors
`);
    expect(text).toContain("  unit: 4px\n  md: 16px\n");
    expect(text).toContain("  md: 12px\n  full: 9999px\n");
    expect(text).toContain("name: Market\ncomponents:\n");
    expect(text.endsWith("---\n\n# Market design\n\nOwn words stay.\n")).toBe(true);
  });

  it("reports drift without writing, and keeps hand-written entries beside a block", async () => {
    expect((await run("--check")).status).toBe(1);
    expect((await run("--dry-run")).stdout).toContain("background-dark");
    expect(read()).toBe(guide);
    await run();
    write("DESIGN.md", read().replace("colors:\n", 'colors:\n  own: "#123456"\n'));
    expect((await run("--check")).status).toBe(0);
    write("DESIGN.md", read().replace('background: "#ffffff"', 'background: "#000000"'));
    expect((await run("--check")).status).toBe(1);
    expect((await run()).status).toBe(0);
    expect(read()).toContain('own: "#123456"');
    write("styles/app.css", css.replace("#ffffff", "#fafafa"));
    expect((await run("--check")).status).toBe(1);
  });

  it("reads several stylesheets and themes written against the root element", () => {
    write(
      "styles/portfolio.css",
      ':root[data-portfolio-theme="studio"] { --background: #090f1a; }\n',
    );
    config({
      css: ["styles/app.css", "styles/portfolio.css"],
      themes: {
        "": { mode: "light" },
        portfolio: { mode: "light", "portfolio-theme": "studio" },
      },
    });
    const result = spawn();
    expect(result.status, result.stderr).toBe(0);
    expect(read()).toContain('background-portfolio: "#090f1a"');
    expect(read()).toContain('background: "#ffffff"');
  });

  it("generates CSS-backed type and timing roles without changing manual siblings or prose", async () => {
    config({
      motion: { enter: { duration: "--enter", timingFunction: "--curve" } },
      typography: { body: { fontFamily: '"Example", serif', fontSize: "--body", fontWeight: 400 } },
    });
    write("styles/app.css", `${css}:root { --body: 1rem; --enter: 200ms; --curve: ease-out; }`);
    write(
      "DESIGN.md",
      guide.replace("components:", "typography:\n  custom: {fontSize: 13px}\ncomponents:"),
    );
    const result = await run();
    expect(result.status, result.stderr).toBe(0);
    expect(read()).toContain("fontSize: 16px");
    expect(read()).toContain("duration: 200ms");
    expect(read()).toContain("timingFunction: ease-out");
    expect(read()).toContain("custom: {fontSize: 13px}");
    expect(read().endsWith("Own words stay.\n")).toBe(true);
    expect((await run("--check")).status).toBe(0);
    write("styles/app.css", `${css}:root { --body: 1rem; --enter: 0.3s; --curve: ease-out; }`);
    expect((await run("--check")).status).toBe(1);
    expect(read()).toContain("duration: 200ms");
    expect((await run()).status).toBe(0);
    expect(read()).toContain("duration: 300ms");
    expect(read()).toContain("custom: {fontSize: 13px}");
    expect(read().endsWith("Own words stay.\n")).toBe(true);
  });

  it.each([
    [{ motion: { enter: { duration: "--missing" } } }, "--missing"],
    [{ motion: { enter: { duration: "fast" } } }, "duration"],
    [{ typography: { label: { fontSize: "orange" } } }, "fontSize"],
    [{ typography: { label: { fontWeight: 1100 } } }, "fontWeight"],
    [{ maxTokens: -1 }, "budget"],
  ])("rejects invalid role or budget %s", async (changes, reason) => {
    config(changes);
    const result = await run();
    expect(result.status).toBe(2);
    expect(result.stderr).toContain(reason);
    expect(read()).toBe(guide);
  });

  it("rejects dropped settings instead of keeping a stale category", async () => {
    await run();
    const before = read();
    config({ spacing: [] });
    expect((await run("--check")).stderr).toContain("design.spacing");
    expect(read()).toBe(before);
  });

  it("resolves nested color aliases and skips comments", async () => {
    write(
      "DESIGN.md",
      guide
        .replace(
          "components:",
          'colors:\n  light: {ink: "#fff"}\n  label: "{colors.light.ink}"\n# {colors.retired}\ncomponents:',
        )
        .replace("    backgroundColor:", '    textColor: "{colors.label}"\n    backgroundColor:'),
    );
    expect((await run()).status).toBe(0);
  });

  it("warns on budgets without corrupting dry-run output or failing checks", async () => {
    config({ maxBytes: 40, maxTokens: 10 });
    const result = await run("--dry-run");
    expect(result.status).toBe(0);
    expect(result.stderr).toContain("tokens");
    expect(result.stderr).toContain("bytes");
    expect(result.stdout.startsWith("---\n")).toBe(true);
    expect(read()).toBe(guide);
    await run();
    const check = await runCli(join(import.meta.dirname, "../../checks/design/cli.ts"), [
      "--root",
      project,
    ]);
    expect(check.status).toBe(0);
    expect(check.stderr).toContain("tokens");
  });

  it("accepts aliases and ignores example headings and links inside fences", async () => {
    write(
      "DESIGN.md",
      guide +
        "\n## Brand & Style\n\n## Colors\n\n[Top](#colors)\n\n~~~md\n## Colors\n[Example](#absent)\n~~~\n",
    );
    expect((await run()).status).toBe(0);
  });

  it.each([
    ["nested reference", '  textColor: "{colors.dark.ink}"', "colors.dark.ink"],
    ["low contrast", '  textColor: "#222"', "contrast"],
    ["reference cycle", '  textColor: "{components.button.textColor}"', "cycle"],
  ])("rejects %s before writing", async (_name, field, reason) => {
    const before = guide.replace("    backgroundColor:", `  ${field}\n    backgroundColor:`);
    write("DESIGN.md", before);
    const result = await run();
    expect(result.status).toBe(2);
    expect(result.stderr).toContain(reason);
    expect(read()).toBe(before);
  });

  it.each([
    ["## Layout\n\n## Colors", "order"],
    ["## Shapes\n\n## Shapes", "Duplicate"],
    ["[Missing](#gone)", "#gone"],
  ])("rejects invalid Markdown %s", async (body, reason) => {
    write("DESIGN.md", `${guide}\n${body}\n`);
    const result = await run();
    expect(result.status).toBe(2);
    expect(result.stderr).toContain(reason);
    expect(read()).toContain(body);
  });

  it.each([
    ["a token missing from the CSS", () => config({ colors: ["nothing"] }), "--nothing"],
    [
      "a name that is also written by hand",
      () =>
        write(
          "DESIGN.md",
          guide.replace("components:", 'colors:\n  background: "#000"\ncomponents:'),
        ),
      "background",
    ],
    [
      "a reference to a name that does not exist",
      () => write("DESIGN.md", guide.replace("colors.primary", "colors.ink")),
      "colors.ink",
    ],
    ["a missing header", () => write("DESIGN.md", "# Market design\n"), "header"],
    [
      "a broken marker",
      () =>
        write(
          "DESIGN.md",
          guide.replace(
            "components:",
            "colors:\n  # mystudio:design.md:begin id=colors\ncomponents:",
          ),
        ),
      "no end marker",
    ],
    ["missing settings", () => write("repo-cli.json", "{}"), "design"],
  ])("stops without writing on %s", async (_name, arrange, message) => {
    arrange();
    const before = read();
    const result = await run();
    expect(result.status).toBe(2);
    expect(result.stderr).toContain(message);
    expect(read()).toBe(before);
  });
});
