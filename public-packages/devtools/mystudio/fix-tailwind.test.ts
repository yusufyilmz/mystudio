import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { classConverter, fixTailwind, rewriteClasses } from "./fix-tailwind.ts";

describe("fix:tailwind", () => {
  it("uses the UI theme and leaves unrelated strings, dynamic values and conditions alone", async () => {
    const convert = await classConverter();
    const source = [
      'const text = "p-[4px]"; // w-[1rem]',
      'const variants = cva("flex-shrink-0", { variants: { size: { sm: "p-[4px]" } }, defaultVariants: { size: "p-[4px]" } });',
      'const card = <Card title="p-[4px]" bodyClassName="[&>[role=checkbox]]:translate-y-[2px]"',
      ` className={cn("gap-s  w-[1rem]", size === "p-[4px]" && "p-[4px]", { "mt-[4px]": enabled }, t("p-[4px]"), \`p-[4px] \${color}\`)} />;`,
    ].join("\n");
    const result = rewriteClasses(source, "Card.tsx", convert);
    expect(result).toBe(
      source
        .replace("flex-shrink-0", "shrink-0")
        .replace('sm: "p-[4px]"', 'sm: "p-1"')
        .replace("[&>[role=checkbox]]:translate-y-[2px]", "*:[[role=checkbox]]:translate-y-0.5")
        .replace("gap-s  w-[1rem]", "gap-s  w-4")
        .replace('&& "p-[4px]"', '&& "p-1"')
        .replace("mt-[4px]", "mt-1"),
    );
    expect(rewriteClasses(result, "Card.tsx", convert)).toBe(result);
  });

  it("previews, scopes writes and skips test files", async ({ onTestFinished }) => {
    const root = mkdtempSync(join(tmpdir(), "tailwind-fix-"));
    onTestFinished(() => rmSync(root, { force: true, recursive: true }));
    execFileSync("git", ["init", "-q"], { cwd: root });
    const folder = "apps/site/src";
    mkdirSync(join(root, folder, "cards"), { recursive: true });
    const source = 'const item = <div className="p-[4px]" />;\n';
    const files = ["cards/Item.tsx", "cards/Item.test.tsx", "Other.tsx"];
    for (const file of files) writeFileSync(join(root, folder, file), source);
    const contents = () => files.map((file) => readFileSync(join(root, folder, file), "utf8"));
    const convert = await classConverter();
    await fixTailwind(root, [], true, convert);
    expect(contents()).toEqual([source, source, source]);
    await fixTailwind(root, [`${folder}/cards`], false, convert);
    expect(contents()).toEqual([source.replace("p-[4px]", "p-1"), source, source]);
  });
});
