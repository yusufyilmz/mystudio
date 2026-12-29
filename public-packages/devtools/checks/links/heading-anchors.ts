/** GitHub-style Markdown heading IDs, including duplicate suffixes and explicit HTML IDs. */
function headingSlug(title: string): string {
  return title
    .replace(/<[^>]*>/g, "")
    .replace(/!?\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, "")
    .replace(/\s/g, "-");
}

function addHeadingAnchor(title: string, anchors: Set<string>, counts: Map<string, number>): void {
  const slug = headingSlug(title);
  let candidate = slug;
  let suffix = counts.get(slug) ?? 0;
  while (anchors.has(candidate)) candidate = `${slug}-${++suffix}`;
  counts.set(slug, suffix);
  anchors.add(candidate);
}

/** GitHub-style Markdown heading IDs, including duplicate suffixes and explicit HTML IDs. */
export function headingAnchors(content: string): Set<string> {
  const withoutFences = content.replace(
    /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[^\n]*(?:\n|$)/gm,
    "",
  );
  const anchors = new Set<string>();
  const counts = new Map<string, number>();
  const lines = withoutFences.split(/\r?\n/);
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index] ?? "";
    const atx = /^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(line);
    const setext = line.trim() && /^ {0,3}(?:=+|-+)\s*$/.test(lines[index + 1] ?? "");
    const title = atx?.[1] ?? (setext ? line : undefined);
    if (title !== undefined) addHeadingAnchor(title, anchors, counts);
  }
  for (const match of withoutFences.matchAll(
    /<(?:a|[a-z][\w-]*)\b[^>]*\b(?:id|name)=["']([^"']+)["'][^>]*>/gi,
  )) {
    if (match[1]) anchors.add(match[1]);
  }
  return anchors;
}
