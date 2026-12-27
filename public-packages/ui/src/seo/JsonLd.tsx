type JsonLdProps =
  | { data: object; preserveContext?: false }
  | { data: unknown; preserveContext: true };

/** Adds the schema.org context to objects unless preserveContext is set. Arrays keep their own contexts. */
export function JsonLd({ data, preserveContext }: JsonLdProps) {
  const document =
    preserveContext || Array.isArray(data) ? data : { "@context": "https://schema.org", ...data };

  return (
    <script
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD must be inline, and `<` is escaped
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(document).replace(/</g, "\\u003c"),
      }}
      type="application/ld+json"
    />
  );
}
