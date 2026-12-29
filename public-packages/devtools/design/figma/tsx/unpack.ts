// The team tool accepts one small script. Each ~ reference copies a previous
// substring by absolute offset (three digits) and length (one digit plus 5).
// A literal tilde is doubled. This only decodes our build-time catalog.
export const digits = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export function unpackCatalog(data: string): string {
  const json: string[] = [];
  let offset = 0;
  const digit = () => digits.indexOf(data.charAt(offset++));
  while (offset < data.length) {
    const char = data.charAt(offset++);
    if (char !== "~" || data[offset] === "~") {
      json.push(char);
      if (char === "~") offset++;
      continue;
    }
    const start = digit() * 4096 + digit() * 64 + digit();
    json.push(...json.slice(start, start + digit() + 5));
  }
  return json.join("");
}
