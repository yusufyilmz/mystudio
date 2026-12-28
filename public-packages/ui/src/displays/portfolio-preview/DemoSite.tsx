"use client";

import "./portfolio-preview.css";

import Image from "next/image";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import { previewMonoClass } from "../../theme/preview/preview-styles";
import type { PortfolioPreviewProject } from "./types";

/** The sample portfolio behind the first tab. */
export function DemoSite({
  initials,
  name,
  onOpenCv,
  projects,
}: {
  initials: string;
  name: string;
  onOpenCv: () => void;
  projects: readonly PortfolioPreviewProject[];
}) {
  const uiText = useUiText("demoSite");

  return (
    <div className="@container/portfolio-demo px-7 pt-5 pb-4.5 max-[1001px]:px-5.25 max-[761px]:px-7 max-[381px]:px-5">
      <div className="flex items-center justify-between">
        <strong className="text-[21px] tracking-[-1px]">
          {initials}
          <span className="text-primary">.</span>
        </strong>
        <span className="text-[8px] text-muted-foreground">{uiText("aboutWorkContact")}</span>
      </div>
      <div className="portfolio-demo-intro relative pt-9 pb-6">
        <div
          aria-hidden="true"
          className="portfolio-demo-avatar absolute top-13.75 right-1.5 grid size-17 place-items-center rounded-[50%] border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[radial-gradient(circle_at_70%_20%,color-mix(in_srgb,var(--primary)_17%,transparent),transparent)] text-[23px] font-light text-primary max-[1001px]:right-0 max-[1001px]:size-12 max-[761px]:size-16 max-[381px]:size-11.25"
        >
          {initials}
        </div>
        <p
          className={`mb-[8px] text-[8px] tracking-[0.13em] text-muted-foreground ${previewMonoClass}`}
        >
          {uiText("helloIm")}
        </p>
        <h2 className="themed-frame-title mx-0 mt-0 mb-2.5 text-[39px] leading-[1.2] font-medium tracking-[-2px] max-[1001px]:text-[34px] max-[761px]:text-[39px]">
          {name}
          <span className="text-primary">.</span>
        </h2>
        <p className="my-1.75 text-[10px] max-[1001px]:max-w-46.25 max-[381px]:text-[9px]">
          {uiText("developerDesignerLittleBoth")}
        </p>
        <p className="text-[9px] leading-[1.8] text-muted-foreground">
          {uiText("fewWordsAboutWhat")}
          <br />
          {uiText("whatMakesYours")}
        </p>
        <Button
          className="flex items-center gap-6.25 rounded-[6px] border-0 bg-primary px-3 py-2 text-[9px] font-semibold text-card"
          onClick={onOpenCv}
          type="button"
          unstyled
        >
          {uiText("previewCv")}
          <span aria-hidden="true">↗</span>
        </Button>
      </div>
      <div
        className={`flex justify-between border-t border-border py-[13px] text-[7px] tracking-[0.1em] text-muted-foreground ${previewMonoClass}`}
      >
        <span>{uiText("selectedWork")}</span>
        <span>01 / 02</span>
      </div>
      <div className="grid grid-cols-[1fr_1fr] gap-3">
        {projects.map((project) => (
          <div key={project.title}>
            <Image
              alt={project.alt}
              className="relative mb-2.5 flex h-22.75 items-center justify-center overflow-hidden rounded-[5px]"
              height={400}
              loading="eager"
              src={project.image}
              width={600}
            />
            <strong className="block text-[9px] font-medium">{project.title}</strong>
            <small className="mt-1 block text-[7px] text-muted-foreground">{project.note}</small>
          </div>
        ))}
      </div>
      <div className="mt-5.25 flex justify-between border-t border-border pt-3 text-[7px] text-muted-foreground">
        <span>{uiText("builtAround")}</span>
        <span>GitHub&nbsp; / &nbsp;LinkedIn</span>
      </div>
    </div>
  );
}
