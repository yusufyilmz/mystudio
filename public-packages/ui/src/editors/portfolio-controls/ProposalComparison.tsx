"use client";

import { useUiText } from "../../layout/locale";
import type { ProposalComparisonProps } from "./types";

function readable(value: unknown, uiText: ReturnType<typeof useUiText>): string {
  if (value === undefined || value === null || value === "") return uiText("notSet", "Not set");
  if (Array.isArray(value))
    return value.length
      ? value.map((entry) => readable(entry, uiText)).join("\n\n")
      : uiText("noItems", "No items");
  if (typeof value === "object")
    return Object.entries(value)
      .map(([key, entry]) => `${key.replace(/([A-Z])/g, " $1")}: ${readable(entry, uiText)}`)
      .join("\n");
  return String(value);
}
export function ProposalComparison({ before, after }: ProposalComparisonProps) {
  const uiText = useUiText("proposalComparison");

  return (
    <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-[18px]">
      <div>
        <strong>{uiText("currentValue", "Current value")}</strong>
        <p className="proposal-value [max-height:16rem] [overflow:auto] [font-size:14px] [line-height:1.6] [overflow-wrap:anywhere] [white-space:pre-wrap]">
          {readable(before, uiText).slice(0, 6000)}
        </p>
      </div>
      <div>
        <strong>{uiText("suggestedValue", "Suggested value")}</strong>
        <p className="proposal-value [max-height:16rem] [overflow:auto] [font-size:14px] [line-height:1.6] [overflow-wrap:anywhere] [white-space:pre-wrap]">
          {readable(after, uiText).slice(0, 6000)}
        </p>
      </div>
      <details>
        <summary>{uiText("compareBeforeAfter", "Compare before and after")}</summary>
        <p>{uiText("beforeFullData", "Before · full data")}</p>
        <pre className="ai-profile-json [max-height:34rem] [padding:1rem] [overflow:auto] [font-size:0.8rem] [overflow-wrap:anywhere] [white-space:pre-wrap]">
          {JSON.stringify(before, null, 2)}
        </pre>
        <p>{uiText("proposedFullData", "Proposed · full data")}</p>
        <pre className="ai-profile-json [max-height:34rem] [padding:1rem] [overflow:auto] [font-size:0.8rem] [overflow-wrap:anywhere] [white-space:pre-wrap]">
          {JSON.stringify(after, null, 2)}
        </pre>
      </details>
    </div>
  );
}
