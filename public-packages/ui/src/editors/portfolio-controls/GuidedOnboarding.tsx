"use client";

import "../../portfolio/workflow.css";

import { Bot, FileUp, PenLine, UserRound } from "lucide-react";

import { Button } from "../../actions/button";
import { SelectField, SelectItem } from "../../forms/select";
import { Flex } from "../../layout/flex";
import { defaultUiMessages, useUiText } from "../../layout/locale";
import { Eyebrow } from "../../typography/eyebrow";
import { PortfolioTypePicker } from "./PortfolioTypePicker";
import type { GuidedOnboardingProps, SetupNavigationProps } from "./types";

export const setupStages = [
  { id: "work", label: defaultUiMessages.guidedOnboarding.work },
  { id: "layout", label: defaultUiMessages.guidedOnboarding.layout },
  { id: "start", label: defaultUiMessages.guidedOnboarding.start },
  { id: "details", label: defaultUiMessages.guidedOnboarding.details },
  { id: "review", label: defaultUiMessages.guidedOnboarding.review },
] as const;

function SetupCompanion({
  children,
  disabled,
  onAsk,
}: {
  children: string;
  disabled?: boolean;
  onAsk?: () => void;
}) {
  const uiText = useUiText("guidedOnboarding");

  return (
    <aside
      aria-label={uiText("studioCompanion")}
      className="setup-companion flex flex-wrap gap-[0.625rem_0.875rem] [align-items:start] p-[0.875rem_1rem] my-4 [background:color-mix(in_srgb,var(--primary)_7%,var(--card))] [border:1px_solid_var(--border)] rounded-md [&_>_svg]:shrink-0 [color:var(--primary)] [&_>_div]:flex-[1_1_12rem] min-w-0 [&_p]:my-[0.25rem_0] [color:var(--muted-foreground)]"
    >
      <Bot aria-hidden="true" size={22} />
      <div>
        <strong>{uiText("studioCompanion")}</strong>
        <p>{children}</p>
      </div>
      {onAsk && (
        <Button disabled={disabled} onClick={onAsk} type="button" variant="outline">
          {uiText("askStudioAi")}
        </Button>
      )}
    </aside>
  );
}

export type SetupStage = (typeof setupStages)[number]["id"];

function SetupSteps({
  current,
  reached,
  onSelect,
}: {
  current: SetupStage;
  reached: number;
  onSelect: (stage: SetupStage) => void;
}) {
  const uiText = useUiText("guidedOnboarding");

  const index = setupStages.findIndex((stage) => stage.id === current);
  return (
    <ol
      aria-label={uiText("setupSteps")}
      className="setup-steps flex flex-wrap gap-2 items-center p-0 m-[0_0_24px] [list-style:none]"
    >
      {setupStages.map((stage, stageIndex) => (
        <li key={stage.id}>
          <Button
            aria-current={stage.id === current ? "step" : undefined}
            disabled={stageIndex > reached}
            onClick={() => onSelect(stage.id)}
            type="button"
            variant={stage.id === current ? "primary" : "outline"}
          >
            {stageIndex + 1}. {uiText(stage.id)}
          </Button>
        </li>
      ))}
      <li className="setup-steps-count ml-auto text-[12px] [color:var(--muted-foreground)]">
        {uiText("stepStepCount", {
          count: setupStages.length,
          step: index + 1,
        })}
      </li>
    </ol>
  );
}

export function GuidedOnboarding<Id extends string>({
  options,
  value,
  profession,
  onProfessionChange,
  onChange,
  onContinue,
  onImport,
  onGoogleImport,
  onAskAssistant,
  managed,
  children,
  startStep = "work",
  onStartStep,
  onOpen,
  reached = 0,
}: GuidedOnboardingProps<Id>) {
  const uiText = useUiText("guidedOnboarding");

  function open(stage: SetupStage) {
    if (setupStages.findIndex((item) => item.id === stage) > reached) return;
    if (stage === "work" || stage === "layout" || stage === "start") onStartStep?.(stage);
    else onOpen?.(stage);
  }
  function advance() {
    onStartStep?.(startStep === "work" ? "layout" : "start");
  }
  return (
    <div
      className="studio max-w-290 p-[var(--studio-top,36px)_40px_var(--studio-bottom,80px)] m-auto max-[767px]:p-[var(--studio-top,20px)_18px_var(--studio-bottom,50px)] [&.studio-editor]:max-w-none p-[0_32px_96px_0] max-[767px]:[&.studio-editor]:p-[20px_16px_104px] [--studio-bottom:0px] type-onboarding [&_.setup-steps]:grid grid-cols-5 [&_.setup-steps_.ui-button]:w-full min-h-10 [&_.setup-steps_[aria-current='step']]:[color:var(--primary-foreground)] max-w-295 [&>h1]:my-4 [&>h1]:mb-6 [&>h1]:text-[clamp(36px,5vw,60px)] [&>h1]:leading-[1.1] [&>h1]:font-[550] [&>h1]:tracking-tighter [&>h1_span]:text-primary [&>p:not(.eyebrow)]:my-4 [&>p:not(.eyebrow)]:mb-6 [&>p:not(.eyebrow)]:max-w-180 [&>p:not(.eyebrow)]:text-sm [&>p:not(.eyebrow)]:leading-[1.7] [&>p:not(.eyebrow)]:text-muted-foreground"
      id="admin-content"
    >
      <Eyebrow>{uiText("firstPortfolio")}</Eyebrow>
      <SetupSteps current={startStep} onSelect={open} reached={reached} />
      <h1>{uiText(`${startStep}Title`)}</h1>
      <p>{uiText(`${startStep}Description`)}</p>
      <SetupCompanion onAsk={startStep === "start" ? onAskAssistant : undefined}>
        {startStep === "start" && !onAskAssistant
          ? uiText("chooseCvIfIts")
          : uiText(`${startStep}Tip`)}
      </SetupCompanion>
      {children}
      {startStep === "work" && (
        <SelectField
          label={uiText("whatKindWorkDo")}
          onValueChange={(value) => {
            const option = options.find((type) => type.id === value);
            if (option) (onProfessionChange ?? onChange)(option.id);
          }}
          value={profession ?? value}
        >
          {options.map((type) => (
            <SelectItem key={type.id} value={type.id}>
              {type.audience}
            </SelectItem>
          ))}
        </SelectField>
      )}
      {startStep === "layout" && (
        <PortfolioTypePicker onChange={onChange} options={options} value={value} />
      )}
      {startStep === "start" && (
        <fieldset
          aria-label={uiText("startingOptions")}
          className="setup-start-options grid gap-3 my-4"
        >
          <Button
            className="setup-start-option [&_>_span]:grid gap-1 [&_small]:[color:var(--muted-foreground)]"
            onClick={onContinue}
            type="button"
            variant="outline"
          >
            <PenLine aria-hidden="true" />
            <span>
              <strong>{uiText("enterDetailsManually")}</strong>
              <small>{uiText("startNameTitleIntroduction")}</small>
            </span>
          </Button>
          <Button
            className="setup-start-option [&_>_span]:grid gap-1 [&_small]:[color:var(--muted-foreground)]"
            onClick={onImport}
            type="button"
            variant="outline"
          >
            <FileUp aria-hidden="true" />
            <span>
              <strong>{uiText("startFromCv")}</strong>
              <small>{uiText("uploadCvReviewSuggested")}</small>
            </span>
          </Button>
          {!managed && (
            <Button
              className="setup-start-option [&_>_span]:grid gap-1 [&_small]:[color:var(--muted-foreground)]"
              onClick={onGoogleImport}
              type="button"
              variant="outline"
            >
              <UserRound aria-hidden="true" />
              <span>
                <strong>{uiText("startFromGoogleProfile")}</strong>
                <small>{uiText("bringBasicDetailsChoose")}</small>
              </span>
            </Button>
          )}
        </fieldset>
      )}
      <Flex className="px-sm" direction="row" gap="md" justify="between" wrap>
        <Button
          disabled={startStep === "work"}
          onClick={() => onStartStep?.(startStep === "start" ? "layout" : "work")}
          type="button"
          variant="outline"
        >
          {uiText("back")}
        </Button>
        {startStep !== "start" && (
          <Button onClick={advance} type="button">
            {startStep === "work" ? uiText("chooseLayout") : uiText("chooseHowStart")}
          </Button>
        )}
      </Flex>
    </div>
  );
}

export function SetupNavigation({
  step,
  onStep,
  onImport,
  onManual,
  onAskAssistant,
  onPreview,
  onOpen,
  canReview = false,
  reached = 0,
  disabled = false,
}: SetupNavigationProps) {
  const uiText = useUiText("guidedOnboarding");

  const current: SetupStage = step === "review" ? "review" : "details";
  return (
    <section
      aria-label={uiText("guidedSetup")}
      className="editor-card mb-4.5 rounded-[14px] border border-border bg-card p-7 max-[767px]:p-4.5 editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-4.5"
    >
      <SetupSteps
        current={current}
        onSelect={(stage) => {
          if (setupStages.findIndex((item) => item.id === stage) > reached) return;
          if (stage === "details") onStep("details");
          else if (stage === "review" && canReview) onStep("review");
          else if (stage === "work" || stage === "layout" || stage === "start") onOpen?.(stage);
        }}
        reached={reached}
      />
      <h2>{step === "details" ? uiText("addDetails") : uiText("reviewPortfolio")}</h2>
      <p>{step === "details" ? uiText("detailsDescription") : uiText("reviewDescription")}</p>
      {step === "details" && (
        <SetupCompanion disabled={disabled} onAsk={onAskAssistant}>
          {onAskAssistant ? uiText("iCanHelpDraft") : uiText("addShortIntroductionAbout")}
        </SetupCompanion>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Button
          disabled={disabled}
          onClick={() => (step === "review" ? onStep("details") : onOpen?.("start"))}
          type="button"
          variant="outline"
        >
          {step === "review" ? uiText("backDetails") : uiText("backStartingOptions")}
        </Button>
        {step === "details" && (
          <>
            <Button disabled={disabled} onClick={onImport} type="button" variant="outline">
              {uiText("importCv")}
            </Button>
            <Button disabled={disabled} onClick={onManual} type="button" variant="outline">
              {uiText("skipImportEnterManually")}
            </Button>
            <Button
              disabled={disabled || !canReview}
              onClick={() => onStep("review")}
              type="button"
            >
              {uiText("reviewDraft")}
            </Button>
          </>
        )}
        {step === "review" && (
          <>
            {onPreview && (
              <Button disabled={disabled} onClick={onPreview} type="button" variant="outline">
                {uiText("previewDraft")}
              </Button>
            )}
            <Button disabled={disabled} onClick={() => onStep("done")} type="button">
              {uiText("finishSetup")}
            </Button>
          </>
        )}
        <Button disabled={disabled} onClick={() => onStep("done")} type="button" variant="outline">
          {uiText("continueFullEditor")}
        </Button>
      </div>
    </section>
  );
}
