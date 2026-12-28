import { stringify } from "yaml";

import { object } from "../../lookup/markdown.ts";
import type { DesignSettings } from "../../shared/settings.ts";
import type { ReadToken } from "./values.ts";

const fields = {
  motion: ["duration", "delay", "timingFunction"],
  typography: [
    "fontFamily",
    "fontSize",
    "fontWeight",
    "lineHeight",
    "letterSpacing",
    "fontFeature",
    "fontVariation",
  ],
};

export function roleEntries(
  design: DesignSettings,
  section: keyof typeof fields,
  token: ReadToken,
) {
  const roles = design[section];
  if (roles === undefined) return [];
  if (!object(roles)) throw new Error(`design.${section} must be a map.`);
  const theme = design.themes[""] ?? Object.values(design.themes)[0] ?? {};
  const result = Object.entries(roles).map(([name, role]) => {
    if (!/^[\w-]+$/.test(name) || !object(role) || !Object.keys(role).length)
      throw new Error(`Invalid design.${section} role: ${name}.`);
    const entries = Object.entries(role).map(([field, source]) => {
      const path = `design.${section}.${name}.${field}`;
      if (
        !fields[section].includes(field) ||
        (typeof source !== "string" && typeof source !== "number")
      )
        throw new Error(`Invalid ${path}.`);
      const css = typeof source === "string" && source.startsWith("--");
      const value = css ? token(theme, source) : source;
      if (!String(value).trim() || (css && String(value).includes("var(")))
        throw new Error(`${source} has no resolved value for ${path}.`);
      if (field === "duration" || field === "delay") {
        if (!/^(?:\d*\.)?\d+(?:ms|s)$/.test(String(value)))
          throw new Error(`Expected ms or s at ${path}.`);
        const time = String(value);
        return [field, time.endsWith("ms") ? time : `${Number.parseFloat(time) * 1000}ms`];
      }
      if (field === "fontSize" && !/^(?:\d*\.)?\d+(?:px|em|rem)$/.test(String(value)))
        throw new Error(`Expected a CSS dimension at ${path}.`);
      if (field === "fontWeight" && !(Number(value) >= 1 && Number(value) <= 1000))
        throw new Error(`Invalid weight at ${path}.`);
      return [
        field,
        field === "fontWeight" || (field === "lineHeight" && Number.isFinite(Number(value)))
          ? Number(value)
          : value,
      ];
    });
    return [name, Object.fromEntries(entries)];
  });
  return result.length
    ? stringify(Object.fromEntries(result), { lineWidth: 0 }).trimEnd().split("\n")
    : [];
}
