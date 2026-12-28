import { styleText } from "node:util";

// JSON.stringify has already escaped control characters and quoted strings.
const tokens = /"(?:\\.|[^"\\])*"(?=(\s*:)|)|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/g;

export function colorizeJson(json: string): string {
  return json.replace(tokens, (token, key: string | undefined) => {
    const style =
      key !== undefined
        ? "cyan"
        : token.startsWith('"')
          ? "green"
          : token === "null"
            ? "dim"
            : "yellow";
    return styleText(style, token, { validateStream: false });
  });
}
