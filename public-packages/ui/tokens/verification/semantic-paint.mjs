// Playwright serializes this function, so keep its helpers inside the function.
export function checkThemePaint({ expected, roles, themes, modes }, view = window) {
  const { document } = view;
  const getComputedStyle = view.getComputedStyle.bind(view);
  const scopes = Array.from(document.querySelectorAll(".theme-scope"));
  const count = themes.length * modes.length;
  const requireMatch = (value, message) => {
    if (!value) throw new Error(message);
  };
  requireMatch(
    count === 44 && scopes.length === count && roles.length === 24,
    "Incomplete fixture",
  );
  const keyOf = (scope) =>
    [scope.dataset.theme, scope.dataset.mode, scope.dataset.brand ?? "none"].join("/");

  // Read unpremultiplied CSSOM channels. A canvas readback would quantize translucent borders.
  function channels(color) {
    const srgb = color.startsWith("color(srgb ");
    requireMatch(srgb || /^rgba?\(/.test(color), `Unexpected painted color ${color}`);
    const [r, g, b, alpha = 1] = color
      .replace(/^(?:rgba?\(|color\(srgb )/, "")
      .slice(0, -1)
      .split(/[, /]+/)
      .map(Number);
    return srgb ? [r, g, b, alpha] : [r / 255, g / 255, b / 255, alpha];
  }

  function compare(scope) {
    const key = keyOf(scope);
    const colors = expected?.[key];
    const style = getComputedStyle(scope);
    const swatches = scope.querySelectorAll("[data-core-role]");
    requireMatch(!expected || colors, `Missing resolver context ${key}`);
    requireMatch(swatches.length === roles.length, `Missing swatches in ${key}`);
    const paint = [];
    for (const [index, swatch] of swatches.entries()) {
      const role = roles[index];
      const label = `${key} --${role}`;
      requireMatch(swatch.dataset.coreRole === role, `Missing swatch ${label}`);
      requireMatch(style.getPropertyValue(`--${role}`).trim(), `Undefined ${label}`);
      const color = getComputedStyle(swatch).backgroundColor;
      paint.push(color);
      if (!colors) continue;
      const rgba = channels(color);
      // Chromium serializes color(srgb ...) to six significant digits.
      const agrees = rgba.every((channel, i) => Math.abs(channel - colors[role][i]) <= 0.000001);
      requireMatch(agrees, `${label}: expected ${colors[role].join(" ")}, painted ${color}`);
    }
    return paint.join(";");
  }

  const checked = new Set();
  function readMatrix(brand) {
    for (const scope of scopes) {
      requireMatch((scope.dataset.brand ?? "none") === brand, "Unexpected brand");
      checked.add(keyOf(scope));
    }
    return scopes.map(compare).join("|");
  }
  const initial = readMatrix("none");
  for (const scope of scopes) scope.dataset.brand = "blue";
  const blue = readMatrix("blue");
  requireMatch(checked.size === 2 * count, "Duplicate theme scopes");
  requireMatch(blue !== initial, "Explicit Blue had no effect");
  for (const scope of scopes) delete scope.dataset.brand;
  requireMatch(readMatrix("none") === initial, "Removing Blue changed the original paint");

  const studio = scopes.find((scope) => keyOf(scope) === "studio/dark/none");
  function expectFailure(check, reason) {
    try {
      check();
    } catch (error) {
      if (error.message.includes(reason)) return;
      throw error;
    }
    throw new Error(`Mutation went undetected: ${reason}`);
  }
  if (expected) {
    studio.style.setProperty("--warning-text", "transparent");
    expectFailure(() => compare(studio), "studio/dark/none --warning-text");
    studio.style.removeProperty("--warning-text");
    compare(studio);
  }

  const hero = (node) => getComputedStyle(node).getPropertyValue("--hero-surface").trim();
  const snapshot = (node) => {
    const style = getComputedStyle(node);
    return [...roles, "hero-surface"].map((role) => style.getPropertyValue(`--${role}`)).join("|");
  };
  const root = snapshot(document.documentElement);
  for (const theme of ["winter", "royal-indigo"]) {
    const parent = document.createElement("section");
    parent.dataset.theme = theme;
    parent.dataset.mode = "dark";
    const preview = studio.cloneNode(true);
    const portal = studio.cloneNode(true);
    const sibling = document.createElement("span");
    parent.append(preview, sibling);
    document.querySelector("main").append(parent);
    document.body.append(portal);
    const before = snapshot(parent);
    requireMatch(hero(parent) && hero(sibling) === hero(parent), `Missing ${theme} hero`);
    const checkIsolation = () => {
      requireMatch(!hero(preview) && !hero(portal), `${theme} hero leaked`);
      requireMatch(compare(preview) === compare(portal), `${theme} portal paint`);
      requireMatch(
        snapshot(parent) === before && snapshot(sibling) === before,
        `${theme} parent changed`,
      );
      requireMatch(snapshot(document.documentElement) === root, "Root changed");
    };
    checkIsolation();
    preview.style.setProperty("--hero-surface", "inherit");
    expectFailure(checkIsolation, `${theme} hero leaked`);
    preview.style.removeProperty("--hero-surface");
    preview.dataset.brand = "blue";
    portal.dataset.brand = "blue";
    checkIsolation();
    delete preview.dataset.brand;
    delete portal.dataset.brand;
    checkIsolation();
    parent.remove();
    portal.remove();
  }
  return {
    brandRemovalRestored: true,
    isolatedPortalPairs: 2,
    resetLeakDetected: true,
    semanticContexts: expected ? checked.size : 0,
    semanticDriftDetected: Boolean(expected),
    semanticPaintComparisons: expected ? checked.size * roles.length : 0,
  };
}
