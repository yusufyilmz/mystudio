"use client";

import { useUiText } from "../../layout/locale";
import type { CvContentPreviewProps } from "./types";

export function CvContentPreview(cv: CvContentPreviewProps) {
  const uiText = useUiText("cvContentPreview");

  return (
    <article
      aria-label={uiText("cvContentPreview")}
      className="editor-cv-content p-6 [background:var(--card)] [border:1px_solid_var(--border)] rounded-[8px] [&_h3]:my-[20px_12px] text-[14px] font-semibold [&_h2]:text-[24px] [&_p]:text-[12px] leading-[1.7] wrap-anywhere [&_li]:text-[12px] [&_article]:my-4 [&_ul]:pl-4.5 [list-style:disc]"
    >
      <h2>{cv.name}</h2>
      <p>{cv.title}</p>
      <p>{cv.contact}</p>
      <p>{cv.summary}</p>
      {cv.experiences.length > 0 && <h3>{cv.experienceLabel}</h3>}
      {cv.experiences.map((item) => (
        <article key={item.id}>
          <strong>
            {item.company} · {item.position}
          </strong>
          <p>{item.period}</p>
          <ul>
            {[...new Set(item.achievements)].map((achievement) => (
              <li key={achievement}>{achievement}</li>
            ))}
          </ul>
        </article>
      ))}
      {cv.projects.map((item) => (
        <article key={item.id}>
          <strong>{item.name}</strong>
          <p>{item.description}</p>
          <p>{item.skills.join(", ")}</p>
        </article>
      ))}
      {cv.education.map((item) => (
        <article key={item.id}>
          <strong>{item.institution}</strong>
          <p>
            {item.degree} · {item.field}
          </p>
          <p>{item.period}</p>
        </article>
      ))}
      {Object.entries(cv.skills).map(([group, skills]) => (
        <p key={group}>
          <strong>{group}</strong> · {skills.join(", ")}
        </p>
      ))}
      {cv.languages.map((item) => (
        <p key={item.id}>
          {item.language} · {item.proficiency}
        </p>
      ))}
    </article>
  );
}
