import { deepEqual, equal, ok } from "node:assert/strict";
import { readFile, realpath } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const version = "1.5.0";
const { values } = parseArgs({
  options: {
    consumer: { type: "string" },
    resolver: { type: "string" },
    standalone: { type: "string" },
  },
});
if (!values.consumer || !values.resolver || !values.standalone) {
  throw new Error(
    "Provide --consumer <scratch dependency directory>, --resolver <file>, and --standalone <file>.",
  );
}

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));

function* references(value) {
  if (!value || typeof value !== "object") return;
  if (Object.hasOwn(value, "$ref")) yield value.$ref;
  for (const child of Object.values(value)) yield* references(child);
}

async function ensureLocalFiles(entry) {
  const root = dirname(await realpath(entry));
  const checked = new Set();

  async function check(path) {
    const file = await realpath(path);
    const fromRoot = relative(root, file);
    if (isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${sep}`)) {
      throw new Error(`Resolver reference is outside ${root}: ${path}`);
    }
    if (checked.has(file)) return;
    checked.add(file);
    for (const reference of references(await readJson(file))) {
      if (typeof reference !== "string" || /^[a-z][a-z0-9+.-]*:|[\\%?]/i.test(reference)) {
        throw new Error(`Expected a local reference in ${file}.`);
      }
      const [target] = reference.split("#");
      if (isAbsolute(target)) throw new Error(`Expected a relative reference in ${file}.`);
      if (target) await check(resolve(dirname(file), target));
    }
  }

  await check(entry);
}

function* standaloneEntries(group, path = []) {
  if (Object.hasOwn(group, "$value")) {
    yield [path.join("."), group.$value];
    return;
  }
  for (const [name, child] of Object.entries(group)) {
    if (!name.startsWith("$")) yield* standaloneEntries(child, [...path, name]);
  }
}

function expected(context, tokens) {
  const { mode, density, intensity } = context;
  const rem = { comfortable: 1, compact: 0.75, spacious: 1.25 }[density];
  const blur = { balanced: 20, expressive: 38, none: 0, subtle: 8 }[intensity];
  deepEqual(tokens["spacing.spacing-md"].$value, { unit: "rem", value: rem });
  deepEqual(tokens["effects.effect-glow-blur"].$value, { unit: "px", value: blur });
  deepEqual(tokens["radius.radius-m"].$value, { unit: "px", value: 8 });
  deepEqual(tokens["motion.transition-base"].$value, { unit: "ms", value: 200 });
  deepEqual(tokens["motion.easing-bouncy"].$value, [0.34, 1.56, 0.64, 1]);
  equal(tokens["motion.ease-in-out"].originalValue, "{motion.easing-standard}");
  const color = tokens["semantic.primary"].$value;
  equal(color.colorSpace, "srgb");
  equal(color.alpha, 1);
  deepEqual(
    color.components.map((unit) => Math.round(unit * 255)),
    mode === "light" ? [9, 64, 116] : [23, 192, 253],
  );
  equal(tokens["artwork.card-pattern-opacity"].$value, 0.35);

  equal(
    tokens["semantic.primary"].originalValue,
    mode === "light" ? "{palette.clr-cyan-300}" : "{palette.palette-studio-primary}",
  );
}

function assertAliases(tokens) {
  let count = 0;
  for (const { name, originalValue, $value } of Object.values(tokens)) {
    const alias = typeof originalValue === "string" && /^\{(.+)\}$/.exec(originalValue);
    if (!alias) continue;
    ok(tokens[alias[1]], `${name} must preserve ${originalValue}`);
    deepEqual($value, tokens[alias[1]].$value, name);
    count += 1;
  }
  return count;
}

const packageRoot = resolve(values.consumer, "node_modules/dispersa");
const pkg = await readJson(join(packageRoot, "package.json"));
equal(pkg.version, version, "Use the pinned independent reader");
const { resolveAllPermutations, resolveTokens } = await import(
  pathToFileURL(resolve(packageRoot, pkg.exports["."].import.default)).href
);

const resolver = resolve(values.resolver);
await ensureLocalFiles(resolver);
const standalone = await readJson(values.standalone);
deepEqual([...references(standalone)], [], "The standalone document uses token aliases only");
const documentTokens = await resolveTokens({
  resolutionOrder: [{ $ref: "#/sets/studio" }],
  sets: { studio: { sources: [standalone] } },
  version: "2025.10",
});

const permutations = await resolveAllPermutations(resolver);
equal(permutations.length, 24);
const inputs = permutations.map(({ modifierInputs }) => [
  modifierInputs.mode,
  modifierInputs.density,
  modifierInputs.intensity,
]);
equal(new Set(inputs.map((choices) => choices.join("/"))).size, 24);
const standaloneNames = [...standaloneEntries(standalone)];
equal(standaloneNames.length, Object.keys(documentTokens).length);
let aliases = 0;
let defaultTokens;

for (const { modifierInputs, tokens } of permutations) {
  expected(modifierInputs, tokens);
  deepEqual(Object.keys(tokens).sort(), Object.keys(documentTokens).sort());
  aliases += assertAliases(tokens);
  const { mode, density, intensity } = modifierInputs;
  if (mode === "light" && density === "comfortable" && intensity === "balanced")
    defaultTokens = tokens;
}
ok(defaultTokens, "The resolver covers the default Studio context");
for (const [name, authored] of standaloneNames) {
  deepEqual(documentTokens[name].originalValue, authored, name);
  deepEqual(documentTokens[name].originalValue, defaultTokens[name].originalValue, name);
  deepEqual(documentTokens[name].$type, defaultTokens[name].$type, name);
  deepEqual(documentTokens[name].$value, defaultTokens[name].$value, name);
}

process.stdout.write(
  `${JSON.stringify(
    {
      authoredAliasesVerified: aliases,
      consumer: `dispersa@${version}`,
      contexts: permutations.length,
      preservedUnits: ["rem", "px", "ms"],
      standaloneTokens: standaloneNames.length,
    },
    null,
    2,
  )}\n`,
);
