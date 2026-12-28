"use client";

import { Button } from "../../actions/button";
import { Input } from "../../forms/input";
import { Label } from "../../forms/label";
import { useUiText } from "../../layout/locale";
import type { CvJobReviewViewProps } from "./types";
export function CvJobReview({
  job,
  onJobChange,
  disabled,
  onReview,
  review,
  selected,
  onSelect,
  onCreate,
  children,
}: CvJobReviewViewProps) {
  const uiText = useUiText("cvJobReview");

  return (
    <section aria-label={uiText("jobSpecificCvReview")} className="grid min-w-0 gap-s">
      <h3>{uiText("findRelevantEvidenceJob")}</h3>
      <p>{uiText("description")}</p>
      <Label>
        {uiText("jobDescription")}
        <Input
          className="min-h-16 max-h-none resize-y"
          maxLength={20000}
          onChange={(event) => onJobChange(event.target.value)}
          textarea
          value={job}
        />
      </Label>
      <Button disabled={!job.trim() || disabled} onClick={onReview} type="button" variant="outline">
        {uiText("reviewMatchingEvidence")}
      </Button>
      {review && (
        <>
          <p>
            {review.length
              ? uiText("chooseExistingItemsSeparate")
              : uiText("noMatchingEvidenceFound")}
          </p>
          {review.map((item) => {
            const key = item.key;
            return (
              <Label key={key}>
                <Input
                  checked={selected.includes(key)}
                  onChange={(event) =>
                    onSelect(
                      event.target.checked
                        ? [...selected, key]
                        : selected.filter((entry) => entry !== key),
                    )
                  }
                  type="checkbox"
                />
                {item.title} {uiText("matchingTerms")} {item.matched.join(", ")}
              </Label>
            );
          })}
          <Button disabled={disabled || !selected.length} onClick={onCreate} type="button">
            {uiText("createReviewedJobVersion")}
          </Button>
          {children}
        </>
      )}
    </section>
  );
}
