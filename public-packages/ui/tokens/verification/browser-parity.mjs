import { deepEqual, equal, notEqual, ok } from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { chromium } from "@playwright/test";
import { compile } from "@tailwindcss/node";

import {
  modes as colorModes,
  fixtureCss,
  matrix,
  motionMarkup,
  paintMarkup,
  readMotion,
  readPaint,
  readThemes,
  roles,
  themeExpectations,
  themeMarkup,
  themes,
  viewport,
} from "./browser-fixture.mjs";
import { checkThemePaint } from "./semantic-paint.mjs";

const styles = resolve(import.meta.dirname, "../../src/styles");
const { values } = parseArgs({
  options: {
    baseline: { type: "string" },
    candidate: { type: "string" },
    "candidate-foundation": { type: "string" },
    cssom: { type: "string" },
    "save-baseline": { type: "string" },
    "self-test": { type: "boolean" },
    themes: { type: "string" },
  },
});

async function foundation() {
  const source = await readFile(resolve(styles, "foundation.css"), "utf8");
  const compiler = await compile(source, { base: styles, onDependency() {} });
  return compiler.build(["p-10", "rounded-md"]);
}

// Splice candidate declarations in their original cascade positions. A late overlay
// can hide regressions on scoped rules, so every property must match exactly one rule.
function applyCandidate(candidate) {
  const overlay = new CSSStyleSheet();
  overlay.replaceSync(candidate);
  const original = [...document.styleSheets[0].cssRules];
  if (!overlay.cssRules.length) throw new Error("Candidate contains no CSS rules.");
  for (const rule of overlay.cssRules) {
    if (!(rule instanceof CSSStyleRule))
      throw new Error(`Unsupported candidate rule: ${rule.cssText}`);
    for (const property of rule.style) {
      const matching = original.filter(
        (existing) =>
          existing instanceof CSSStyleRule &&
          existing.selectorText === rule.selectorText &&
          [...existing.style].includes(property),
      );
      if (matching.length !== 1) {
        throw new Error(
          `${rule.selectorText} ${property} has ${matching.length} baseline declarations.`,
        );
      }
      matching[0].style.setProperty(
        property,
        rule.style.getPropertyValue(property),
        rule.style.getPropertyPriority(property),
      );
    }
  }
}

async function newFixture(browser, css, overlay, markup, options = {}) {
  const page = await browser.newPage({ deviceScaleFactor: 1, viewport, ...options });
  try {
    await page.route("**/*", (request) => request.abort());
    await page.setContent(
      `<!doctype html><html data-theme="studio" data-mode="light"><head><meta charset="utf-8"></head><body>${markup}</body></html>`,
    );
    await page.addStyleTag({ content: css });
    await page.addStyleTag({ content: fixtureCss });
    if (overlay !== undefined) await page.evaluate(applyCandidate, overlay);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    return page;
  } catch (error) {
    await page.close();
    throw error;
  }
}

async function capturePaint(browser, css, overlay) {
  const page = await newFixture(browser, css, overlay, paintMarkup);
  try {
    const values = await page.evaluate(readPaint);
    const pixels = await page.screenshot({ animations: "disabled", fullPage: true });
    const nested = page.locator('[data-case="winter-nested"]');
    await nested.evaluate((element) => {
      element.dataset.theme = "winter";
    });
    const switched = await page.evaluate(readPaint);
    equal(switched.root, values.root);
    deepEqual(switched.cases["winter-parent"], values.cases["winter-parent"]);
    deepEqual(switched.cases["winter-sibling"], values.cases["winter-sibling"]);
    deepEqual(switched.cases.detached, values.cases.detached);
    equal(switched.cases["winter-nested"].optional, values.cases["winter-parent"].optional);
    await nested.evaluate((element) => {
      element.dataset.theme = "studio";
    });
    deepEqual(await page.evaluate(readPaint), values, "Reset must restore first paint");
    return { pixels, values };
  } finally {
    await page.close();
  }
}

async function captureThemes(browser, css, overlay) {
  const page = await newFixture(browser, css, overlay, themeMarkup);
  try {
    const pixels = await page.screenshot({ animations: "disabled", fullPage: true });
    const values = await page.evaluate(readThemes);
    return {
      checks: await page.evaluate(checkThemePaint, themeInput),
      pixels,
      values,
    };
  } finally {
    await page.close();
  }
}

function assertThemeMatrix(result) {
  equal(themes.length, 22);
  equal(roles.length, 24);
  equal(Object.keys(result).length, 44);
  for (const theme of themes) {
    for (const mode of colorModes) {
      const colors = result[`${theme}-${mode}`];
      equal(Object.keys(colors).length, roles.length);
      for (const role of roles) {
        ok(colors[role]?.token, `${theme} ${mode} defines --${role}`);
      }
    }
  }
}

function assertPaint({ cases, root }) {
  equal(root, "studio");
  equal(cases["light-comfortable-balanced"].primary, "rgb(9, 64, 116)");
  equal(cases["light-comfortable-balanced"].paintedPadding, "20px");
  equal(cases["light-comfortable-balanced"].glow, "20px");
  equal(cases["light-comfortable-balanced"].patternSize, "20px 20px");
  equal(cases["light-comfortable-balanced"].patternOpacity, "0.09");
  equal(cases["light-comfortable-balanced"].cardPatternOpacity, "0.35");
  equal(cases["light-comfortable-none"].patternOpacity, "0");
  equal(cases["dark-compact-subtle"].primary, "rgb(23, 192, 253)");
  equal(cases["dark-compact-subtle"].paintedPadding, "15px");
  equal(cases["dark-compact-subtle"].glow, "8px");
  equal(cases.blue.primary, "rgb(3, 60, 248)");
  equal(cases.blue.background, "rgb(5, 9, 17)");
  for (const density of ["cozy", "extra", "relaxed", "wide"]) {
    equal(cases[density].paintedPadding, "25px", density);
    equal(cases[density].fixedSpacing, "50px", density);
  }
  equal(cases.scaled.smallRadius, "8px");
  equal(cases.scaled.paintedRadius, "16px");
  equal(cases.scaled.bigRadius, "9999px");
  equal(cases.scaled.scaledRadius, "11.25px");
  equal(cases.ease.easing, "cubic-bezier(0.34, 1.56, 0.64, 1)");
  equal(cases.ease.designEasing, "cubic-bezier(0.4, 0, 0.6, 1)");
  for (const theme of ["winter", "royal-indigo"]) {
    const parent = cases[`${theme}-parent`];
    const nested = cases[`${theme}-nested`];
    const sibling = cases[`${theme}-sibling`];
    notEqual(nested.optional, parent.optional);
    ok(parent.hero);
    equal(nested.hero, "");
    equal(nested.optional, cases.detached.optional);
    equal(nested.primary, cases.detached.primary);
    equal(nested.paintedPadding, cases.detached.paintedPadding);
    equal(sibling.optional, parent.optional);
  }
}

const setScope = (page, values) =>
  page.locator("main").evaluate((element, properties) => {
    for (const [name, value] of Object.entries(properties)) element.dataset[name] = value;
  }, values);

async function captureMotion(browser, css, overlay, scenario) {
  const device = scenario === "coarse" ? { hasTouch: true, isMobile: true } : {};
  const reducedMotion = scenario === "reduced" ? "reduce" : "no-preference";
  const page = await newFixture(browser, css, overlay, motionMarkup, { reducedMotion, ...device });
  try {
    await setScope(
      page,
      {
        coarse: {},
        dark: { mode: "dark" },
        decorative: { animation: "none" },
        functional: { transition: "none" },
        normal: {},
        reduced: {},
        zero: { effectDurationMultiplier: "0" },
      }[scenario],
    );
    const initial = await page.evaluate(readMotion);
    if (scenario !== "normal" && scenario !== "dark") {
      await setScope(page, { theme: "winter" });
      return { initial, themeSwitch: await page.evaluate(readMotion) };
    }
    const button = page.getByRole("button", { name: "Pause animations" });
    await button.evaluate((element) => {
      element.addEventListener("click", () => {
        const track = document.querySelector("[data-marquee]");
        track.dataset.paused = track.dataset.paused === "true" ? "false" : "true";
      });
    });
    await button.click();
    const paused = await page.evaluate(readMotion);
    await button.click();
    const resumed = await page.evaluate(readMotion);
    await page.keyboard.press("Shift+Tab");
    return { initial, keyboard: await page.evaluate(readMotion), paused, resumed };
  } finally {
    await page.close();
  }
}

const motionCases = ["normal", "dark", "functional", "decorative", "zero", "reduced", "coarse"];

function assertMotion(results) {
  const { normal, dark, functional, decorative, zero, reduced, coarse } = results;
  for (const playback of [normal, dark]) {
    equal(playback.initial.active, true);
    equal(playback.initial.duration, "18s");
    equal(playback.initial.localDuration, "7s");
    equal(playback.initial.localActive, true);
    equal(playback.initial.wrap, "nowrap");
    equal(playback.initial.button, true);
    ok(
      playback.initial.buttonContrast >= 3,
      "The painted icon must contrast with its composite surface",
    );
    equal(playback.paused.pause, "paused");
    equal(playback.resumed.pause, "running");
    equal(playback.keyboard.keyboard, true);
    equal(playback.keyboard.keyboardOutline, "2px");
    equal(playback.keyboard.active, false);
    equal(playback.keyboard.localActive, true);
  }
  notEqual(normal.initial.buttonPaint.join(), dark.initial.buttonPaint.join());
  for (const disabled of [functional, decorative, zero, reduced]) {
    equal(disabled.initial.active, false);
    equal(disabled.initial.localActive, false);
    equal(disabled.themeSwitch.localActive, false);
    equal(disabled.initial.wrap, "wrap");
    equal(disabled.themeSwitch.active, false);
    equal(disabled.initial.button, false);
  }
  equal(functional.initial.functional, "0");
  equal(decorative.initial.decorative, "0");
  equal(zero.initial.multiplier, "0");
  equal(zero.themeSwitch.multiplier, "0");
  equal(reduced.initial.functional, "0");
  equal(reduced.initial.decorative, "0");
  equal(coarse.initial.coarse, true);
  equal(coarse.initial.pointer, "0");
}

const themeInput = { modes: colorModes, roles, themes };
if (values.themes) {
  const { resolveTokens } = await import("@mystudio/devtools/tokens/resolve");
  themeInput.expected = themeExpectations(resolveTokens(resolve(values.themes)));
}

// Run the same swatch checks against an independently compiled sheet without
// launching a browser. This path makes no claims about pixels or animation.
if (values.cssom) {
  if (!values.themes || Object.keys(values).some((key) => !["themes", "cssom"].includes(key))) {
    throw new Error("Use --cssom <compiled CSS> with --themes <resolver> only.");
  }
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM(
    `<!doctype html><html data-theme="studio" data-mode="light"><head></head><body>${themeMarkup}</body></html>`,
  );
  try {
    for (const css of [await readFile(values.cssom, "utf8"), fixtureCss]) {
      const style = window.document.createElement("style");
      style.textContent = css;
      window.document.head.append(style);
    }
    process.stdout.write(`${JSON.stringify(checkThemePaint(themeInput, window))}\n`);
  } finally {
    window.close();
  }
  process.exit(0);
}

const modes = [values.candidate, values["candidate-foundation"], values["self-test"]].filter(
  Boolean,
);
if (modes.length !== 1) {
  throw new Error(
    "Choose one of --candidate <overlay>, --candidate-foundation <compiled CSS>, or --self-test.",
  );
}
const baseline = values.baseline ? await readFile(values.baseline, "utf8") : await foundation();
if (values["save-baseline"]) await writeFile(values["save-baseline"], baseline, { flag: "wx" });
const candidate = values["candidate-foundation"]
  ? await readFile(values["candidate-foundation"], "utf8")
  : baseline;
const overlay = values.candidate ? await readFile(values.candidate, "utf8") : undefined;
const componentCss = await readFile(resolve(styles, "../effects/marquee/marquee.css"), "utf8");
const patternCss = await readFile(resolve(styles, "../effects/background/background.css"), "utf8");

const browser = await chromium.launch();
try {
  const original = await capturePaint(browser, `${baseline}\n${patternCss}`);
  assertPaint(original.values);
  const next = await capturePaint(browser, `${candidate}\n${patternCss}`, overlay);
  deepEqual(next.values, original.values, "Computed and painted styles differ");
  ok(next.pixels.equals(original.pixels), "Chromium pixels differ");
  const beforeThemes = await captureThemes(browser, baseline);
  assertThemeMatrix(beforeThemes.values);
  const nextThemes = await captureThemes(browser, candidate, overlay);
  deepEqual(nextThemes.checks, beforeThemes.checks, "Public theme checks differ");
  deepEqual(nextThemes.values, beforeThemes.values, "Computed public theme roles differ");
  ok(nextThemes.pixels.equals(beforeThemes.pixels), "Public theme swatches differ");

  const motion = async (css, patch) =>
    Object.fromEntries(
      await Promise.all(
        motionCases.map(async (scenario) => [
          scenario,
          await captureMotion(browser, css, patch, scenario),
        ]),
      ),
    );
  const before = await motion(`${baseline}\n${componentCss}`);
  assertMotion(before);
  deepEqual(
    await motion(`${candidate}\n${componentCss}`, overlay),
    before,
    "Motion behavior differs",
  );
  const drift = await capturePaint(
    browser,
    `${baseline}\n${patternCss}`,
    '[data-spacing="compact"] { --spacing-md: 0.875rem; }',
  );
  notEqual(
    drift.values.cases["dark-compact-subtle"].paintedPadding,
    original.values.cases["dark-compact-subtle"].paintedPadding,
  );
  ok(
    !drift.pixels.equals(original.pixels),
    "The compact spacing mutation must change rendered pixels",
  );
  const restored = await capturePaint(browser, `${baseline}\n${patternCss}`);
  deepEqual(restored.values, original.values, "Rollback must restore computed and painted styles");
  ok(restored.pixels.equals(original.pixels), "Rollback must restore rendered pixels");
  process.stdout.write(
    `${JSON.stringify(
      {
        chromium: browser.version(),
        contexts: matrix.length,
        coreThemeRoles: roles.length,
        matchingPixels: true,
        mode: values["self-test"] ? "baseline self-test" : "candidate comparison",
        motionCases: motionCases.length,
        paintedCases: Object.keys(original.values.cases).length,
        publicThemeModes: themes.length * colorModes.length,
        ...nextThemes.checks,
        rollbackRestored: true,
        rootFontSize: "20px",
        spacingDriftDetected: true,
        viewport,
      },
      null,
      2,
    )}\n`,
  );
} finally {
  await browser.close();
}
