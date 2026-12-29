import {
  type CSSToken,
  TokenType as CssTokenType,
  isTokenWhiteSpaceOrComment,
  tokenize,
} from "@csstools/css-tokenizer";

import {
  isGenericFontFamily,
  type TokenType,
  validateDropShadow,
  validateFontFamily,
} from "./validate.ts";

const numberPattern = "[+-]?(?:\\d+\\.?\\d*|\\.\\d+)";
const plainNumber = new RegExp(`^${numberPattern}$`);
const dimension = new RegExp(`^(${numberPattern})(px|rem)$`);
const duration = new RegExp(`^(${numberPattern})(ms|s)$`);
const percentage = new RegExp(`^(${numberPattern})%$`);

function numeric(value: string) {
  if (plainNumber.test(value) && Number.isFinite(Number(value))) return Number(value);
  throw new Error(`Invalid CSS number "${value}".`);
}

export function sRgb(value: string) {
  const sizedHex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value)?.[1];
  if (sizedHex) {
    const hex =
      sizedHex.length <= 4 ? [...sizedHex].map((digit) => digit.repeat(2)).join("") : sizedHex;
    const bytes = [...hex.matchAll(/../g)].map(([byte]) => Number.parseInt(byte, 16) / 255);
    return { alpha: bytes[3] ?? 1, colorSpace: "srgb" as const, components: bytes.slice(0, 3) };
  }
  const channels = /^(?:rgb\(\s*)?(\d{1,3})[ ,]+(\d{1,3})[ ,]+(\d{1,3})(?:\s*\))?$/.exec(value);
  if (!channels || value.startsWith("rgb(") !== value.endsWith(")")) {
    throw new Error(`Unsupported CSS color "${value}".`);
  }
  const bytes = channels.slice(1).map(Number);
  if (bytes.some((value) => value > 255))
    throw new Error(`Invalid CSS color channel in "${value}".`);
  return { alpha: 1, colorSpace: "srgb" as const, components: bytes.map((byte) => byte / 255) };
}

const cssWide = /^(?:inherit|initial|unset|revert|revert-layer|default)$/i;

function parseFontName(tokens: CSSToken[]) {
  const [first] = tokens;
  if (first?.[0] === CssTokenType.String && tokens.length === 1) {
    const name = first[4].value;
    if (isGenericFontFamily(name))
      throw new Error(`Quoted generic font family "${name}" is ambiguous in DTCG.`);
    return name;
  }
  if (!tokens.length || !tokens.every((token) => token[0] === CssTokenType.Ident)) {
    throw new Error("Expected a literal CSS font family name.");
  }
  const name = tokens.map((token) => token[4].value).join(" ");
  if (cssWide.test(name)) throw new Error(`Unsupported CSS font family keyword "${name}".`);
  return name;
}

function fontFamily(value: string) {
  const reads = tokenize(
    { css: value },
    {
      onParseError() {
        throw new Error(`Invalid CSS font family "${value}".`);
      },
    },
  );
  const stack: string[] = [];
  let name: CSSToken[] = [];
  for (const token of reads) {
    if (isTokenWhiteSpaceOrComment(token)) continue;
    if (token[0] === CssTokenType.Comma || token[0] === CssTokenType.EOF) {
      stack.push(parseFontName(name));
      name = [];
    } else {
      name.push(token);
    }
  }
  return validateFontFamily(stack, { pointer: "", source: "CSS font family" });
}

const dropShadowPattern = new RegExp(
  String.raw`^(\S+)\s+(\S+)\s+(\S+)\s+rgb\(\s*(${numberPattern})\s+(${numberPattern})\s+(${numberPattern})\s*/\s*(${numberPattern})\s*\)$`,
  "i",
);

function cssAmount(value: string, pattern: RegExp) {
  const match = pattern.exec(value);
  return match?.[1] && match[2] ? { unit: match[2], value: numeric(match[1]) } : undefined;
}

function shadowDimension(value: string) {
  const match = dimension.exec(value);
  if (match?.[1] && match[2]) return { unit: match[2], value: numeric(match[1]) };
  if (plainNumber.test(value) && numeric(value) === 0) return { unit: "px", value: 0 };
  throw new Error(`Unsupported CSS drop shadow length "${value}".`);
}

function dropShadow(value: string) {
  const match = dropShadowPattern.exec(value);
  if (!match)
    throw new Error(`Expected a fixed CSS drop shadow with explicit sRGB alpha: "${value}".`);
  const [, offsetX = "", offsetY = "", blur = "", red = "", green = "", blue = "", alpha = ""] =
    match;
  const color = {
    alpha: numeric(alpha),
    colorSpace: "srgb",
    components: [red, green, blue].map((channel) => numeric(channel) / 255),
  };
  return validateDropShadow(
    {
      blur: shadowDimension(blur),
      color,
      offsetX: shadowDimension(offsetX),
      offsetY: shadowDimension(offsetY),
      spread: { unit: "px", value: 0 },
    },
    { pointer: "", source: "CSS drop shadow" },
  );
}

function cssNumber(value: string, conversion: string) {
  if (conversion !== "percent-ratio") return numeric(value);
  const match = percentage.exec(value);
  return match?.[1] === undefined ? undefined : numeric(match[1]) / 100;
}

function cssBezier(value: string, conversion: string) {
  if (value === "linear" && conversion === "linear-bezier-or-alias") return [0, 0, 1, 1];
  const parts = /^cubic-bezier\(([^()]*)\)$/.exec(value)?.[1]?.split(",");
  return parts?.length === 4 ? parts.map((component) => numeric(component.trim())) : undefined;
}

function convertLiteral(value: string, type: TokenType, conversion: string) {
  switch (type) {
    case "fontFamily":
      return conversion === "font-family" ? fontFamily(value) : undefined;
    case "shadow":
      return conversion === "drop-shadow" ? dropShadow(value) : undefined;
    case "color":
      return conversion === "alias" || conversion === "mode-alias" ? undefined : sRgb(value);
    case "number":
      return cssNumber(value, conversion);
    case "dimension":
      return cssAmount(value, dimension);
    case "duration":
      return cssAmount(value, duration);
    case "cubicBezier":
      return cssBezier(value, conversion);
  }
}

export function convertValue(
  raw: string,
  type: TokenType,
  conversion: string,
  aliases: ReadonlyMap<string, string>,
) {
  const value = raw.trim();
  const reference = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value)?.[1];
  if (reference) {
    const target = aliases.get(reference);
    if (!target) throw new Error(`CSS alias ${reference} has no portable token path.`);
    return `{${target}}`;
  }
  const literal = convertLiteral(value, type, conversion);
  if (literal !== undefined) return literal;
  throw new Error(`Unsupported CSS ${type} "${value}" for ${conversion}.`);
}
