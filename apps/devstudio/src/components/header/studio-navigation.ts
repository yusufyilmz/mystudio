/** A document navigation lets the editor warn about an unsaved draft. */
export function hasStudioDraft(path: string) {
  return (
    path.endsWith("/edit") ||
    /^\/studio\/(?:portfolios\/[^/]+|sites\/[^/]+\/pages\/[^/]+)\/?$/.test(path)
  );
}
