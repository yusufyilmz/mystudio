"use client";

import { useUiText } from "../../layout/locale";
import type { ProposalComparisonProps } from "./types";

function readable(value: unknown, uiText: ReturnType<typeof useUiText>): string {
  if (value === undefined || value === null || value === "") return uiText("notSet");
  if (Array.isArray(value))
    return value.length
      ? value.map((entry) => readable(entry, uiText)).join("\n\n")
      : uiText("noItems");
  if (typeof value === "object")
    return Object.entries(value)
      .map(([key, entry]) => `${key.replace(/([A-Z])/g, " $1")}: ${readable(entry, uiText)}`)
      .join("\n");
  return String(value);
}
export function ProposalComparison({ before, after }: ProposalComparisonProps) {
  const uiText = useUiText("proposalComparison");

  return (
    <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-4.5">
      <div>
        <strong>{uiText("currentValue")}</strong>
        <p className="proposal-value max-h-64 overflow-auto text-[14px] leading-[1.6] wrap-anywhere whitespace-pre-wrap">
          {readable(before, uiText).slice(0, 6000)}
        </p>
      </div>
      <div>
        <strong>{uiText("suggestedValue")}</strong>
        <p className="proposal-value max-h-64 overflow-auto text-[14px] leading-[1.6] wrap-anywhere whitespace-pre-wrap">
          {readable(after, uiText).slice(0, 6000)}
        </p>
      </div>
      <details>
        <summary>{uiText("compareBeforeAfter")}</summary>
        <p>{uiText("beforeFullData")}</p>
        <pre className="ai-profile-json max-h-136 p-4 overflow-auto text-[0.8rem] wrap-anywhere whitespace-pre-wrap">
          {JSON.stringify(before, null, 2)}
        </pre>
        <p>{uiText("proposedFullData")}</p>
        <pre className="ai-profile-json max-h-136 p-4 overflow-auto text-[0.8rem] wrap-anywhere whitespace-pre-wrap">
          {JSON.stringify(after, null, 2)}
        </pre>
      </details>
    </div>
  );
}
