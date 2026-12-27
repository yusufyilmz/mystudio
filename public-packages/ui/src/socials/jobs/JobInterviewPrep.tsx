"use client";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import type { JobInterviewPrepProps } from "./types";

export function JobInterviewPrep({
  pending,
  overLimit,
  onGenerate,
  error,
  prep,
}: JobInterviewPrepProps) {
  const uiText = useUiText("jobInterviewPrep");

  return (
    <section
      aria-label={uiText("interviewPreparation", "Interview preparation")}
      className="grid min-w-0 gap-s"
    >
      <p>
        {uiText(
          "description",
          "Send the listing and up to ten selected evidence items to the AI provider for a private interview brief. This uses one Studio Assistant attempt.",
        )}
      </p>
      <Button disabled={pending || overLimit} onClick={onGenerate} type="button" variant="outline">
        {pending
          ? uiText("preparing", "Preparing…")
          : uiText("draftInterviewPrep", "Draft interview prep")}
      </Button>
      {overLimit && (
        <p>{uiText("selectUpTenItems", "Select up to ten items for interview prep.")}</p>
      )}
      {error && <p role="alert">{error}</p>}
      {prep && (
        <div aria-live="polite">
          <p>{prep.summary}</p>
          <h4>{uiText("gapsVerify", "Gaps to verify")}</h4>
          <p>
            {prep.gaps.join(" ") ||
              uiText(
                "noSpecificGapsIdentified",
                "No specific gaps identified from the supplied evidence.",
              )}
          </p>
          <h4>{uiText("practiceQuestions", "Practice questions")}</h4>
          <ol>
            {prep.questions.map((question, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: The generated brief is replaced as one result.
              <li key={index}>{question}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
