"use client";

import "./section-catalog.css";

import { useUiText } from "../../layout/locale";

function CatalogPreviews({ kind }: { kind: SectionPreviewKind }) {
  const uiText = useUiText("sectionCatalogPreview");
  const previews = {
    accordion: (
      <div className="section-mini-list">
        <span>
          {uiText("whatIDo")} <b>+</b>
        </span>
        <span>
          {uiText("myApproach")} <b>+</b>
        </span>
        <span>
          {uiText("letsConnect")} <b>+</b>
        </span>
      </div>
    ),
    cards: (
      <div className="section-mini-cards">
        <span>
          <i />
          <b>{uiText("projectOne")}</b>
        </span>
        <span>
          <i />
          <b>{uiText("projectTwo")}</b>
        </span>
      </div>
    ),
    form: (
      <div className="section-mini-form">
        <strong>{uiText("stayLoop")}</strong>
        <span>you@example.com</span>
        <i>{uiText("sendMessage")}</i>
      </div>
    ),
    gallery: (
      <div className="section-mini-gallery">
        <span />
        <span />
        <span />
      </div>
    ),
    hero: (
      <div className="section-mini-hero">
        <span className="section-mini-kicker">{uiText("helloThere")}</span>
        <strong>{uiText("makeIdeasReal")}</strong>
        <span className="section-mini-action">{uiText("exploreWorkAction")}</span>
      </div>
    ),
    links: (
      <div className="section-mini-list">
        <span>
          {uiText("exploreWork")} <b>↗</b>
        </span>
        <span>
          {uiText("services")} <b>↗</b>
        </span>
        <span>
          {uiText("getTouch")} <b>↗</b>
        </span>
      </div>
    ),
    map: (
      <div className="section-mini-map">
        <span className="section-mini-road" />
        <span className="section-mini-map-pin">●</span>
      </div>
    ),
    people: (
      <div className="section-mini-people">
        <div>
          <span>AM</span>
          <span>LC</span>
          <span>JR</span>
        </div>
        <strong>{uiText("peopleFirst")}</strong>
        <small>{uiText("creativeTeamWorkingTogether")}</small>
      </div>
    ),
    pricing: (
      <div className="section-mini-pricing">
        <span>
          <small>{uiText("starter")}</small>
          <strong>$29</strong>
          <i>{uiText("getStarted")}</i>
        </span>
        <span>
          <small>{uiText("pro")}</small>
          <strong>$59</strong>
          <i>{uiText("choosePro")}</i>
        </span>
      </div>
    ),
    quote: (
      <div className="section-mini-quote">
        <strong>“</strong>
        <span>{uiText("brilliantWorkFromStart")}</span>
        <small>{uiText("happyCollaborator")}</small>
      </div>
    ),
    skills: (
      <div className="section-mini-skills">
        <span>
          {uiText("design")} <i />
        </span>
        <span>
          {uiText("code")} <i />
        </span>
        <span>
          {uiText("strategy")} <i />
        </span>
      </div>
    ),
    stats: (
      <div className="section-mini-stats">
        <span>
          <strong>12+</strong>
          <small>{uiText("projects")}</small>
        </span>
        <span>
          <strong>98%</strong>
          <small>{uiText("happyClients")}</small>
        </span>
        <span>
          <strong>4.9</strong>
          <small>{uiText("rating")}</small>
        </span>
      </div>
    ),
    steps: (
      <div className="section-mini-steps">
        <span>
          <b>01</b>
          {uiText("discover")}
        </span>
        <span>
          <b>02</b>
          {uiText("design")}
        </span>
        <span>
          <b>03</b>
          {uiText("deliver")}
        </span>
      </div>
    ),
    tabs: (
      <div className="section-mini-tabs">
        <span className="section-mini-tab-active">{uiText("overview")}</span>
        <span>{uiText("work")}</span>
        <strong>{uiText("madeCare")}</strong>
      </div>
    ),
    text: (
      <div className="section-mini-copy">
        <strong>{uiText("thoughtfulByDesign")}</strong>
        <span>{uiText("buildingUsefulThingsReal")}</span>
        <span className="section-mini-line" />
      </div>
    ),
    timeline: (
      <div className="section-mini-timeline">
        <span>
          <b>2026</b>
          {uiText("productLaunch")}
        </span>
        <span>
          <b>2025</b>
          {uiText("designSystems")}
        </span>
        <span>
          <b>2024</b>
          {uiText("firstMilestone")}
        </span>
      </div>
    ),
    video: (
      <div className="section-mini-video">
        <span className="section-mini-play">▶</span>
        <span className="section-mini-duration">01:24</span>
      </div>
    ),
  };
  return previews[kind];
}

export type SectionPreviewKind =
  | "accordion"
  | "cards"
  | "form"
  | "gallery"
  | "hero"
  | "links"
  | "map"
  | "people"
  | "pricing"
  | "quote"
  | "skills"
  | "stats"
  | "steps"
  | "tabs"
  | "text"
  | "timeline"
  | "video";
export function SectionCatalogPreview({ kind }: { kind: SectionPreviewKind }) {
  return (
    <div
      aria-hidden="true"
      className={`section-catalog-preview section-catalog-preview--${kind}`}
      data-preview-kind={kind}
    >
      <CatalogPreviews kind={kind} />
    </div>
  );
}
