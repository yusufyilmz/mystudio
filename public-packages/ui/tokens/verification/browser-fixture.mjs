export const viewport = { height: 720, width: 900 };
export const modes = ["light", "dark"];
export const densities = ["compact", "comfortable", "spacious"];
export const intensities = ["none", "subtle", "balanced", "expressive"];

export const matrix = modes.flatMap((mode) =>
  densities.flatMap((density) => intensities.map((intensity) => `${mode}-${density}-${intensity}`)),
);

// Snapshot of the public interface picker and its 24 core color roles for the adoption gate.
export const themes = [
  "platform",
  "studio",
  "paper",
  "graphite",
  "bloom",
  "gloom",
  "ink",
  "dune",
  "harbor",
  "minimal",
  "business",
  "ecommerce",
  "restaurant",
  "saas",
  "fitness",
  "editorial",
  "winter",
  "royal-indigo",
  "amarena",
  "riviera",
  "canopy",
  "kiln",
];
export const roles = [
  "background",
  "foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "card",
  "card-foreground",
  "muted",
  "muted-foreground",
  "popover",
  "popover-foreground",
  "accent",
  "accent-foreground",
  "border",
  "input",
  "ring",
  "destructive",
  "destructive-text",
  "warning",
  "warning-text",
  "info",
  "success",
  "success-text",
];

// Keep the expected matrix independent of the stylesheet and reject incomplete exports.
export function themeExpectations(contexts) {
  const expected = {};
  const brands = ["none", "blue"];
  const count = themes.length * modes.length * brands.length;
  for (const {
    context: { theme, mode, brand },
    tokens,
  } of contexts) {
    const key = `${theme}/${mode}/${brand}`;
    if (!themes.includes(theme) || !modes.includes(mode) || !brands.includes(brand))
      throw new Error(`Unexpected semantic context ${key}`);
    if (Object.hasOwn(expected, key)) throw new Error(`Duplicate semantic context ${key}`);
    expected[key] = {};
    for (const role of roles) {
      const color = tokens.get(`semantic.${role}`)?.value;
      if (
        color?.colorSpace !== "srgb" ||
        !Array.isArray(color.components) ||
        color.components.length !== 3
      )
        throw new Error(`Missing or invalid sRGB color for ${key} --${role}`);
      const rgba = [...color.components, color.alpha ?? 1];
      if (!rgba.every((channel) => Number.isFinite(channel) && channel >= 0 && channel <= 1))
        throw new Error(`Invalid sRGB channels for ${key} --${role}`);
      expected[key][role] = rgba;
    }
  }
  if (Object.keys(expected).length !== count)
    throw new Error(`Expected ${count} semantic contexts`);
  return expected;
}

export const themeMarkup = `
  <main class="theme-matrix">
  ${themes
    .flatMap((theme) =>
      modes.map(
        (mode) => `
    <section class="theme-scope" data-theme="${theme}" data-mode="${mode}">
      <div>${theme} ${mode}</div>
      <div class="theme-swatches">
        ${roles.map((role) => `<span data-core-role="${role}" style="background-color: var(--${role})"></span>`).join("")}
      </div>
    </section>
  `,
      ),
    )
    .join("")}
  </main>`;

export function readThemes() {
  const scopes = document.querySelectorAll(".theme-scope");
  return Object.fromEntries(
    Array.from(scopes, (scope) => {
      const properties = getComputedStyle(scope);
      const colors = Object.fromEntries(
        Array.from(scope.querySelectorAll("[data-core-role]"), (swatch) => {
          const role = swatch.dataset.coreRole;
          return [
            role,
            {
              rendered: getComputedStyle(swatch).backgroundColor,
              token: properties.getPropertyValue(`--${role}`).trim(),
            },
          ];
        }),
      );
      return [`${scope.dataset.theme}-${scope.dataset.mode}`, colors];
    }),
  );
}

const probe = (name, attributes = "") => `
  <section class="probe" data-case="${name}" ${attributes}>
    <span class="probe-paint">${name}</span>
    <span class="probe-utility p-10 rounded-md"></span>
    <span class="probe-optional"></span>
    <span class="probe-pattern artwork-pattern artwork-tile" data-slot="pattern"></span>
    <span class="probe-pattern artwork-tile" data-slot="card-pattern"></span>
  </section>`;

export const paintMarkup = `
  <main>
    ${matrix
      .map((name) => {
        const [mode, density, intensity] = name.split("-");
        return probe(
          name,
          `data-theme="studio" data-mode="${mode}" data-spacing="${density}" data-effect-intensity="${intensity}"`,
        );
      })
      .join("")}
    ${probe("blue", 'data-theme="studio" data-mode="dark" data-brand="blue"')}
    ${["cozy", "extra", "relaxed", "wide"].map((density) => probe(density, `data-spacing="${density}"`)).join("")}
    ${probe("scaled", 'data-radius="rounded" data-border="playful"')}
    ${probe("ease", 'data-ease="emphasized"')}
    ${["winter", "royal-indigo"]
      .map(
        (theme) => `
      <div data-theme="${theme}" data-mode="dark">
        ${probe(`${theme}-parent`)}
        ${probe(`${theme}-nested`, 'data-theme="studio" data-mode="dark" data-spacing="compact"')}
        ${probe(`${theme}-sibling`)}
      </div>`,
      )
      .join("")}
  </main>
  ${probe("detached", 'data-theme="studio" data-mode="dark" data-spacing="compact"')}
`;

export const motionMarkup = `
  <main data-theme="studio" data-mode="light" data-effect-intensity="balanced">
    <section data-slot="marquee" data-decorated="true" aria-label="Sample activities">
      <div data-slot="marquee-viewport">
        <div data-marquee data-paused="false" data-effect-allow-continuous="1">
          <div data-slot="marquee-items"><a href="#activity">Explore an activity</a><span>Sample</span></div>
          <div data-slot="marquee-items" data-marquee-copy inert>Sample</div>
        </div>
      </div>
      <button type="button" data-slot="button" aria-label="Pause animations">❚❚</button>
    </section>
    <section data-slot="marquee" aria-label="Local duration">
      <div data-slot="marquee-viewport">
        <div data-marquee data-effect-allow-continuous="1" data-local-track style="--marquee-duration: 7s">
          <div data-slot="marquee-items"><span>Local activity</span></div>
        </div>
      </div>
    </section>
  </main>`;

export const fixtureCss = `
  :root { font-family: Arial, sans-serif; font-size: 20px; }
  body { margin: 0; }
  .theme-matrix { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
  .theme-scope { padding: 4px; background: var(--background); color: var(--foreground); font-size: 10px; }
  .theme-swatches { display: grid; grid-template-columns: repeat(12, 1fr); gap: 2px; }
  .theme-swatches span { height: 6px; }
  main:has(.probe) { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .probe { padding: 4px; background: var(--background); color: var(--foreground); }
  .probe-paint {
    display: block;
    padding: var(--spacing-md);
    border-radius: var(--radius-m);
    background-color: var(--primary);
    color: var(--primary-foreground);
    font-size: 10px;
    box-shadow: 0 0 var(--effect-glow-blur) var(--effect-glow-color);
    transition-timing-function: var(--ease-in-out);
  }
  .probe-utility { display: block; width: 0; }
  .probe-optional { display: block; height: 5px; background: var(--hero-surface, var(--card)); }
  .probe-pattern {
    display: block;
    height: 8px;
    background-image: radial-gradient(var(--primary) 25%, transparent 25%);
  }
  [data-slot="marquee"] { padding: var(--spacing-md); background: var(--primary); color: var(--primary-foreground); }
  [data-slot="marquee-viewport"] { container-type: inline-size; overflow: clip; }
  [data-marquee] { display: flex; }
  [data-slot="button"]:focus-visible, a:focus-visible { outline: 2px solid currentColor; }
`;

export function readPaint() {
  const cases = Array.from(document.querySelectorAll("[data-case]"), (element) => {
    const painted = getComputedStyle(element.querySelector(".probe-paint"));
    const utility = getComputedStyle(element.querySelector(".probe-utility"));
    const pattern = getComputedStyle(element.querySelector('[data-slot="pattern"]'));
    const cardPattern = getComputedStyle(element.querySelector('[data-slot="card-pattern"]'));
    const optional = getComputedStyle(element.querySelector(".probe-optional"));
    const scope = getComputedStyle(element);
    const token = (name) => scope.getPropertyValue(`--${name}`).trim();
    return [
      element.dataset.case,
      {
        background: scope.backgroundColor,
        bigRadius: token("radius-full"),
        card: token("card"),
        cardPatternOpacity: cardPattern.opacity,
        designEasing: token("easing-emphasized"),
        easing: painted.transitionTimingFunction,
        fixedSpacing: utility.paddingTop,
        foreground: painted.color,
        glow: token("effect-glow-blur"),
        hero: token("hero-surface"),
        optional: optional.backgroundColor,
        paintedPadding: painted.paddingTop,
        paintedRadius: painted.borderTopLeftRadius,
        patternOpacity: pattern.opacity,
        patternSize: pattern.backgroundSize,
        primary: painted.backgroundColor,
        scaledRadius: utility.borderTopLeftRadius,
        shadow: painted.boxShadow,
        smallRadius: token("radius-s"),
        spacing: token("spacing-md"),
      },
    ];
  });
  return { cases: Object.fromEntries(cases), root: document.documentElement.dataset.theme };
}

export function readMotion() {
  const scope = getComputedStyle(document.querySelector("main"));
  const track = getComputedStyle(document.querySelector("[data-marquee]"));
  const local = getComputedStyle(document.querySelector("[data-local-track]"));
  const isActive = (style) =>
    style.animationName !== "none" && Number.parseFloat(style.animationDuration) > 0;
  const items = getComputedStyle(document.querySelector('[data-slot="marquee-items"]'));
  const button = getComputedStyle(document.querySelector("button"));
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 1;
  const context = canvas.getContext("2d");
  context.fillStyle = getComputedStyle(
    document.querySelector('[data-slot="marquee"]'),
  ).backgroundColor;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = button.backgroundColor;
  context.fillRect(0, 0, 1, 1);
  context.fillStyle = button.color;
  context.fillRect(1, 0, 1, 1);
  const rgba = context.getImageData(0, 0, 2, 1).data;
  const luminance = (offset) => {
    const [red, green, blue] = Array.from(rgba.slice(offset, offset + 3), (byte) => {
      const component = byte / 255;
      return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const surfaces = [luminance(0), luminance(4)].sort((left, right) => left - right);
  return {
    active: isActive(track),
    button: button.display !== "none",
    buttonContrast: (surfaces[1] + 0.05) / (surfaces[0] + 0.05),
    buttonPaint: Array.from(rgba.slice(0, 3)),
    coarse: matchMedia("(pointer: coarse)").matches,
    decorative: scope.getPropertyValue("--motion-decor").trim(),
    duration: track.animationDuration,
    functional: scope.getPropertyValue("--motion-scale").trim(),
    keyboard: document.activeElement?.matches(":focus-visible") ?? false,
    keyboardOutline: getComputedStyle(document.activeElement).outlineWidth,
    localActive: isActive(local),
    localDuration: local.animationDuration,
    multiplier: scope.getPropertyValue("--effect-duration-multiplier").trim(),
    pause: track.animationPlayState,
    pointer: scope.getPropertyValue("--effect-allow-pointer-effects").trim(),
    wrap: items.flexWrap,
  };
}
