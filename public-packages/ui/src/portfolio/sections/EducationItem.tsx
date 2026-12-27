import Link from "next/link";

import { RevealCard } from "../../cards/reveal-card";
import { formatPortfolioPeriod, getPortfolioCopy } from "../languages";
import { educationItemStyles } from "./education-styles";
import type { EducationItemOptions } from "./education-types";

export function EducationItem({ education, language = "en" }: EducationItemOptions) {
  const text = getPortfolioCopy(language);
  return (
    <RevealCard
      className="[&_h3]:text-sm **:data-reveal-toggle:border-0 **:data-reveal-toggle:shadow-none"
      details={
        <div className={educationItemStyles.details}>
          <p>{formatPortfolioPeriod(education.startedAt, education.finishedAt, language)}</p>
          {education.description && <p>{education.description}</p>}
          {education.institutionLink && (
            <Link
              className={educationItemStyles.link}
              href={education.institutionLink}
              rel="noopener noreferrer"
              target="_blank"
            >
              {text.visitInstitution}
            </Link>
          )}
        </div>
      }
      heading={education.institution}
      interaction="lift"
      mode="rich"
      subtitle={
        <strong>
          {education.degree} {text.inField} {education.fieldOfStudy}
        </strong>
      }
      toggleLabel={education.institution}
    />
  );
}
