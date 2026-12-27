import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { ArticleSchema } from "./ArticleSchema";
import { JsonLd } from "./JsonLd";
import { SiteSchema } from "./SiteSchema";

const read = (html: string) => JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ""));

describe("JsonLd", () => {
  it("preserves supplied documents without adding a context", () => {
    const data = { name: "</script>" };
    const html = renderToStaticMarkup(<JsonLd data={data} preserveContext />);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(read(html)).toEqual(data);
  });

  it("keeps top-level arrays intact", () => {
    const data = [{ "@context": "https://example.org", name: "Ada" }, { name: "Lin" }];
    expect(read(renderToStaticMarkup(<JsonLd data={data} />))).toEqual(data);
  });

  it("keeps content inside the script tag", () => {
    const html = renderToStaticMarkup(
      <JsonLd data={{ "@type": "Person", name: "</script><b>" }} />,
    );
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).not.toContain("<b>");
    expect(read(html)).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "</script><b>",
    });
  });

  it("renders the site and article graphs", () => {
    expect(
      read(renderToStaticMarkup(<SiteSchema name="Ada" url="https://ada.example" />)),
    ).toMatchObject({ "@graph": [{ "@type": "WebSite", name: "Ada" }] });
    expect(
      read(
        renderToStaticMarkup(
          <ArticleSchema siteUrl="https://ada.example" title="Now" url="https://ada.example/now" />,
        ),
      ),
    ).toMatchObject({ "@graph": [{ "@type": "BlogPosting", headline: "Now" }] });
  });
});
