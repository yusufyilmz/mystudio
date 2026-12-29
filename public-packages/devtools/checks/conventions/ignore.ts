export type IgnoreMatch = { pattern: string; scope: "project" | "package"; base: string };

export function compileIgnore(input: unknown, key: string) {
  const pattern = typeof input === "string" ? input : "";
  const parts = pattern.endsWith("/")
    ? [...pattern.slice(0, -1).split("/"), "**"]
    : pattern.split("/");
  if (
    !pattern.trim() ||
    /^(?:[!/]|[A-Za-z]:)/.test(pattern) ||
    /[\\\0\r\n]/.test(pattern) ||
    parts.some(
      (part) => !part || part === "." || part === ".." || (part.includes("**") && part !== "**"),
    )
  )
    throw new Error(`${key} must be a relative path pattern using /, * and standalone ** segments`);

  const segments = parts.map((part) => {
    if (part === "**") return null;
    const escaped = part.split("*").map((text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return new RegExp(`^${escaped.join(".*")}$`, "su");
  });

  function matches(path: string) {
    const names = path.split("/");
    const memo = new Map<number, boolean>();
    function visit(patternIndex: number, nameIndex: number): boolean {
      if (patternIndex === segments.length) return nameIndex === names.length;
      const key = patternIndex * (names.length + 1) + nameIndex;
      const known = memo.get(key);
      if (known !== undefined) return known;
      const segment = segments[patternIndex];
      const name = names[nameIndex];
      const result =
        segment === null
          ? visit(patternIndex + 1, nameIndex) ||
            (name !== undefined && visit(patternIndex, nameIndex + 1))
          : name !== undefined &&
            Boolean(segment?.test(name)) &&
            visit(patternIndex + 1, nameIndex + 1);
      memo.set(key, result);
      return result;
    }
    return visit(0, 0);
  }
  return { matches, pattern };
}
