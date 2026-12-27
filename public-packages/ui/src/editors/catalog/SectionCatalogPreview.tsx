"use client";

import "./section-catalog.css";

import { useUiText } from "../../layout/locale";

function CatalogPreviews({ kind }: { kind: SectionPreviewKind }) {
  const uiText = useUiText("sectionCatalogPreview");
  const previews = {
    accordion: (
      <div className="section-mini-list">
        <span>
          {uiText("whatIDo", "What I do")} <b>+</b>
        </span>
        <span>
          {uiText("myApproach", "My approach")} <b>+</b>
        </span>
        <span>
          {uiText("letsConnect", "Let's connect")} <b>+</b>
        </span>
      </div>
    ),
    cards: (
      <div className="section-mini-cards">
        <span>
          <i />
          <b>{uiText("projectOne", "Project one")}</b>
        </span>
        <span>
          <i />
          <b>{uiText("projectTwo", "Project two")}</b>
        </span>
      </div>
    ),
    form: (
      <div className="section-mini-form">
        <strong>{uiText("stayLoop", "Stay in the loop.")}</strong>
        <span>you@example.com</span>
        <i>{uiText("sendMessage", "Send message ↗")}</i>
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
        <span className="section-mini-kicker">{uiText("helloThere", "HELLO THERE")}</span>
        <strong>{uiText("makeIdeasReal", "Make ideas real.")}</strong>
        <span className="section-mini-action">{uiText("exploreWorkAction", "Explore work ↗")}</span>
      </div>
    ),
    links: (
      <div className="section-mini-list">
        <span>
          {uiText("exploreWork", "Explore work")} <b>↗</b>
        </span>
        <span>
          {uiText("services", "Services")} <b>↗</b>
        </span>
        <span>
          {uiText("getTouch", "Get in touch")} <b>↗</b>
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
        <strong>{uiText("peopleFirst", "People first.")}</strong>
        <small>{uiText("creativeTeamWorkingTogether", "A creative team, working together.")}</small>
      </div>
    ),
    pricing: (
      <div className="section-mini-pricing">
        <span>
          <small>{uiText("starter", "Starter")}</small>
          <strong>$29</strong>
          <i>{uiText("getStarted", "Get started")}</i>
        </span>
        <span>
          <small>{uiText("pro", "Pro")}</small>
          <strong>$59</strong>
          <i>{uiText("choosePro", "Choose Pro")}</i>
        </span>
      </div>
    ),
    quote: (
      <div className="section-mini-quote">
        <strong>“</strong>
        <span>{uiText("brilliantWorkFromStart", "Brilliant work, from start to finish.")}</span>
        <small>{uiText("happyCollaborator", "— Happy collaborator")}</small>
      </div>
    ),
    skills: (
      <div className="section-mini-skills">
        <span>
          {uiText("design", "Design")} <i />
        </span>
        <span>
          {uiText("code", "Code")} <i />
        </span>
        <span>
          {uiText("strategy", "Strategy")} <i />
        </span>
      </div>
    ),
    stats: (
      <div className="section-mini-stats">
        <span>
          <strong>12+</strong>
          <small>{uiText("projects", "Projects")}</small>
        </span>
        <span>
          <strong>98%</strong>
          <small>{uiText("happyClients", "Happy clients")}</small>
        </span>
        <span>
          <strong>4.9</strong>
          <small>{uiText("rating", "Rating")}</small>
        </span>
      </div>
    ),
    steps: (
      <div className="section-mini-steps">
        <span>
          <b>01</b>
          {uiText("discover", "Discover")}
        </span>
        <span>
          <b>02</b>
          {uiText("design", "Design")}
        </span>
        <span>
          <b>03</b>
          {uiText("deliver", "Deliver")}
        </span>
      </div>
    ),
    tabs: (
      <div className="section-mini-tabs">
        <span className="section-mini-tab-active">{uiText("overview", "Overview")}</span>
        <span>{uiText("work", "Work")}</span>
        <strong>{uiText("madeCare", "Made with care.")}</strong>
      </div>
    ),
    text: (
      <div className="section-mini-copy">
        <strong>{uiText("thoughtfulByDesign", "Thoughtful by design.")}</strong>
        <span>{uiText("buildingUsefulThingsReal", "Building useful things for real people.")}</span>
        <span className="section-mini-line" />
      </div>
    ),
    timeline: (
      <div className="section-mini-timeline">
        <span>
          <b>2026</b>
          {uiText("productLaunch", "Product launch")}
        </span>
        <span>
          <b>2025</b>
          {uiText("designSystems", "Design systems")}
        </span>
        <span>
          <b>2024</b>
          {uiText("firstMilestone", "First milestone")}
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
