import { jsonObject, pointerParts } from "./token-json.ts";
import { validateDropShadow, validateFontFamily } from "./validate.ts";

function finite(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Expected a finite CSS number.");
  }
  return value;
}

export function shiftDecimal(value: number, places: number) {
  const [digits, exponent = "0"] = String(value).split("e");
  return finite(Number(`${digits}e${Number(exponent) + places}`));
}

function aliasPath(value: unknown) {
  if (typeof value === "string" && (value.includes("{") || value.includes("}"))) {
    const path = /^\{([^{}]+)\}$/.exec(value)?.[1];
    if (!path) throw new Error("Expected a complete token alias.");
    return path;
  }
  if (!jsonObject(value) || !Object.hasOwn(value, "$ref")) return undefined;
  if (typeof value.$ref !== "string" || !value.$ref.startsWith("#")) {
    throw new Error("Expected a local pointer alias.");
  }
  const pointer = pointerParts(value.$ref.slice(1), { pointer: "", source: "CSS token alias" });
  if (pointer.length < 2 || pointer.pop() !== "$value") {
    throw new Error("Expected an alias to a complete token value.");
  }
  return pointer.join(".");
}

function cssReference(path: string, pathsToCss: ReadonlyMap<string, string>) {
  const property = pathsToCss.get(path);
  if (!property?.startsWith("--")) throw new Error(`Alias "${path}" has no CSS property mapping.`);
  const escaped = property.replace(
    /[^\w-]/gu,
    (character) => `\\${character.codePointAt(0)?.toString(16)} `,
  );
  return `var(${escaped})`;
}

function unitValue(value: unknown, units: readonly string[]) {
  if (!jsonObject(value) || typeof value.unit !== "string" || !units.includes(value.unit)) {
    throw new Error(`Expected a CSS value in ${units.join(", ")}.`);
  }
  return `${finite(value.value)}${value.unit}`;
}

function cssCurve(value: unknown, allowLinear: boolean) {
  if (!Array.isArray(value) || value.length !== 4) {
    throw new Error("Expected four cubic Bézier coordinates.");
  }
  const points = value.map(finite).join(", ");
  return allowLinear && points === "0, 0, 1, 1" ? "linear" : `cubic-bezier(${points})`;
}

function colorByte(value: unknown) {
  const component = finite(value);
  const channel = Math.round(component * 255);
  if (component < 0 || component > 1 || Math.abs(component * 255 - channel) > 1e-8) {
    throw new Error("Expected an sRGB byte channel.");
  }
  return channel;
}

function cssColor(value: unknown, channels: boolean) {
  if (
    !jsonObject(value) ||
    value.colorSpace !== "srgb" ||
    !Array.isArray(value.components) ||
    value.components.length !== 3
  ) {
    throw new Error("Expected three sRGB components and alpha.");
  }
  const rgb = value.components.map(colorByte);
  const alpha = colorByte(value.alpha);
  if (channels) {
    if (alpha !== 255) throw new Error("RGB channel aliases cannot carry alpha.");
    return rgb.join(" ");
  }
  if (alpha !== 255) rgb.push(alpha);
  return `#${rgb.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function cssFontFamily(value: unknown) {
  const family = validateFontFamily(value, { pointer: "", source: "CSS font family" });
  const stack = typeof family === "string" ? [family] : family;
  return stack
    .map((name) =>
      /^[a-z_][\w-]*$/i.test(name) &&
      !/^(?:inherit|initial|unset|revert|revert-layer|default)$/i.test(name)
        ? name
        : JSON.stringify(name),
    )
    .join(", ");
}

function cssDropShadow(value: unknown) {
  const { offsetX, offsetY, blur, color } = validateDropShadow(value, {
    pointer: "",
    source: "CSS drop shadow",
  });
  const lengths = [offsetX, offsetY, blur].map(({ value, unit }) =>
    value === 0 && unit === "px" ? "0" : `${value}${unit}`,
  );
  const rgb = color.components.map((channel) => channel * 255).join(" ");
  return `${lengths.join(" ")} rgb(${rgb} / ${color.alpha})`;
}

export function formatCssValue(
  value: unknown,
  conversion: string,
  pathsToCss: ReadonlyMap<string, string>,
): string {
  const alias = aliasPath(value);
  if (alias) return cssReference(alias, pathsToCss);

  switch (conversion) {
    case "font-family":
      return cssFontFamily(value);
    case "drop-shadow":
      return cssDropShadow(value);
    case "preserve-unit":
      return unitValue(value, ["px", "rem", "ms", "s"]);
    case "duration-or-alias":
      return unitValue(value, ["ms", "s"]);
    case "identity":
      return String(finite(value));
    case "percent-ratio":
      return `${shiftDecimal(finite(value), 2)}%`;
    case "bezier-or-alias":
      return cssCurve(value, false);
    case "linear-bezier-or-alias":
      return cssCurve(value, true);
    case "hex-srgb":
    case "srgb":
      return cssColor(value, false);
    case "rgb-channels":
      return cssColor(value, true);
    default:
      throw new Error(`Unsupported literal CSS conversion "${conversion}".`);
  }
}
