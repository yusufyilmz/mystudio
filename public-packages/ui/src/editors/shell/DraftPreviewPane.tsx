"use client";

import { useState } from "react";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import type { DraftPreviewPaneProps } from "./types";

export function DraftPreviewPane({ cv, downloadHref, children }: DraftPreviewPaneProps) {
  const uiText = useUiText("draftPreviewPane");

  const [output, setOutput] = useState<"website" | "cv">("website");
  return (
    <>
      <div className="editor-preview-heading flex gap-3 items-center justify-between mb-4 [&_h2]:text-[18px] font-semibold [&_p]:text-[11px] [color:var(--muted-foreground)]">
        <h2>{uiText("draftPreview")}</h2>
        <p>{uiText("privateNotPublished")}</p>
      </div>
      <fieldset
        aria-label={uiText("previewOutput")}
        className="editor-preview-outputs flex gap-2 mb-4 **:aria-pressed:[color:var(--primary)]"
      >
        <Button
          aria-pressed={output === "website"}
          onClick={() => setOutput("website")}
          type="button"
          variant="outline"
        >
          {uiText("website")}
        </Button>
        <Button
          aria-pressed={output === "cv"}
          onClick={() => setOutput("cv")}
          type="button"
          variant="outline"
        >
          CV
        </Button>
      </fieldset>
      <div hidden={output !== "website"}>{children}</div>
      {output === "cv" && (
        <>
          <p className="editor-preview-note mb-4 text-[12px] leading-[1.6] [color:var(--muted-foreground)]">
            {uiText("cvContentPreviewIncluding")}{" "}
            {downloadHref !== undefined &&
              " Download the saved PDF to check pagination and your selected PDF layout."}
          </p>
          {cv}
          {downloadHref !== undefined && (
            <Button href={downloadHref} variant="outline">
              {uiText("downloadSavedPdf")}
            </Button>
          )}
        </>
      )}
    </>
  );
}
