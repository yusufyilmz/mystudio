import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const src = path.resolve(import.meta.dirname, "..");
const variantsStory =
  /^export (?:const|function) (?:\w*AllVariants|AllProps|Variants|VariantMatrix|VariantStates|Gallery)\b/m;
// Section galleries retain their original exported names so existing Storybook URLs stay valid.
function hasVariants(source: string) {
  if (variantsStory.test(source)) return true;
  const rows =
    /^export const \w+: Story = \{\s*\.\.\.SectionStoryGallery\(meta, \[([\s\S]*?)\]\),\s*name: "All variants",/m.exec(
      source,
    )?.[1];
  return (
    !!rows && new Set([...rows.matchAll(/^\s*\["([^"]+)",/gm)].map((match) => match[1])).size >= 2
  );
}

// Nothing a story could show: an image the server renders, and scripts that only search engines read.
const notShown = new Set([
  "seo/ArticleSchema.tsx",
  "seo/JsonLd.tsx",
  "seo/SiteSchema.tsx",
  "seo/share-image.tsx",
]);

const files = globSync("**/*.{ts,tsx}", { cwd: src }).filter((file) => !file.includes(".test."));
const stories = files.filter((file) => file.endsWith(".stories.tsx"));
const read = (file: string) => readFileSync(path.join(src, file), "utf8");

function resolve(from: string, specifier: string) {
  const base = path.join(path.dirname(from), specifier);
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find(
    (file) => existsSync(path.join(src, file)) && statSync(path.join(src, file)).isFile(),
  );
}

function shownByStories() {
  const seen = new Set<string>();
  const queue = [...stories];
  for (let file = queue.pop(); file; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const [, specifier] of read(file).matchAll(/(?:from|import\()\s*"(\.[^"]+)"/g)) {
      const next = specifier && resolve(file, specifier);
      if (next) queue.push(next);
    }
  }
  return seen;
}

describe("story coverage", () => {
  it("gives every story file a variants story", () => {
    expect(stories.filter((file) => !hasVariants(read(file)))).toEqual([]);
  });

  it("requires distinct labeled rows for a gallery exported under its original name", () => {
    const gallery = (rows: string) =>
      `export const Default: Story = { ...SectionStoryGallery(meta, [\n${rows}\n]), name: "All variants", };`;
    const example = '["Preview", Preview],';
    expect(hasVariants(gallery(example))).toBe(false);
    expect(hasVariants(gallery(`${example}\n${example}`))).toBe(false);
    expect(hasVariants(gallery(`${example}\n["Published", Published],`))).toBe(true);
  });

  it("shows every component in a story", () => {
    const seen = shownByStories();
    const missing = files.filter(
      (file) =>
        file.endsWith(".tsx") && !/fixture/i.test(file) && !seen.has(file) && !notShown.has(file),
    );

    expect(missing).toEqual([]);
  });
});
