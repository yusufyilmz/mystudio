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
    <section aria-label={uiText("interviewPreparation")} className="grid min-w-0 gap-s">
      <p>{uiText("description")}</p>
      <Button disabled={pending || overLimit} onClick={onGenerate} type="button" variant="outline">
        {pending ? uiText("preparing") : uiText("draftInterviewPrep")}
      </Button>
      {overLimit && <p>{uiText("selectUpTenItems")}</p>}
      {error && <p role="alert">{error}</p>}
      {prep && (
        <div aria-live="polite">
          <p>{prep.summary}</p>
          <h4>{uiText("gapsVerify")}</h4>
          <p>{prep.gaps.join(" ") || uiText("noSpecificGapsIdentified")}</p>
          <h4>{uiText("practiceQuestions")}</h4>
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
