"use client";

import { useUiText } from "../../layout/locale";
import { previewMonoClass } from "../../theme/preview/preview-styles";

const heading =
  "mt-[18px] mb-[7px] border-b border-border pb-[4px] text-[9px] font-[650] text-primary";

/** The sample CV behind the second tab. */
export function DemoCv({ name }: { name: string }) {
  const uiText = useUiText("demoCv");

  return (
    <div className="p-5.5">
      <div className="min-h-110 rounded-[min(var(--portfolio-radius,2px),16px)] bg-card px-7.75 py-6.75 text-[8px] text-foreground [box-shadow:var(--shadow-lg)] max-[381px]:p-5.75 [&_li]:leading-[1.6] [&_p]:leading-[1.6]">
        <p
          className={`mb-[14px] text-[6px] tracking-[0.15em] text-muted-foreground ${previewMonoClass}`}
        >
          {uiText("downloadableCv")}
        </p>
        <h2 className="themed-frame-title mb-1 text-[25px] font-semibold tracking-[-1px]">
          {name}
        </h2>
        <p>{uiText("softwareEngineer")}</p>
        <div className="mt-2.5 border-b border-border pb-3.75 text-[7px] text-muted-foreground">
          {uiText("emailLocationWebsite")}
        </div>
        <h3 className={heading}>{uiText("profile")}</h3>
        <p>{uiText("professionalSummaryOwnWords")}</p>
        <h3 className={heading}>{uiText("experience")}</h3>
        <div className="flex justify-between">
          <strong>{uiText("latestRole")}</strong>
          <span className="text-muted-foreground">{uiText("present")}</span>
        </div>
        <p>{uiText("company")}</p>
        <ul className="mt-1.5 pl-3">
          <li>{uiText("contributionThatMadeDifference")}</li>
          <li>{uiText("challengeHelpedSolve")}</li>
          <li>{uiText("whatBuiltWhyMattered")}</li>
        </ul>
        <h3 className={heading}>{uiText("selectedProjects")}</h3>
        <strong>{uiText("projectYoureProud")}</strong>
        <p>{uiText("workToolsUsedIts")}</p>
        <h3 className={heading}>{uiText("skillsEducation")}</h3>
        <p>{uiText("expertisePathThatBrought")}</p>
        <div className="mt-6 border-t border-border pt-2.5 text-[6px] text-muted-foreground">
          {uiText("oneStoryReadyNext")}
        </div>
      </div>
    </div>
  );
}
