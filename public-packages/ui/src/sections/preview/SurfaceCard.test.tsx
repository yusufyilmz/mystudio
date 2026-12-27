import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { SurfaceCard } from "./SurfaceCard";

describe("SurfaceCard", () => {
  it("uses the finish saved on a PageForge card without forwarding the document field", () => {
    const markup = renderToStaticMarkup(
      <SurfaceCard
        actions={null}
        fallbackTitle="Selected work"
        surface={{ composition: "studio-glass", material: "frosted" }}
      >
        Work
      </SurfaceCard>,
    );
    expect(markup).toContain('data-material="frosted"');
    expect(markup).toContain('data-background-effect="mesh"');
    expect(markup).not.toContain(' material="');
  });
});
