import { portfolioSplitClass } from "../../section/section/landing-styles";
import { SectionWithHeading } from "../../section/section-with-heading";
import { cn } from "../../styles/cn";
import { getPortfolioCopy } from "../languages";
import { EducationItem } from "./EducationItem";
import type { EducationsSectionProps } from "./education-types";

export function EducationsSection({
  className,
  educations = [],
  language = "en",
}: EducationsSectionProps) {
  if (!educations.length) return null;
  const text = getPortfolioCopy(language);
  return (
    <SectionWithHeading
      className={cn(
        "mx-auto w-full max-w-[75rem] px-2xl max-[761px]:px-md",
        portfolioSplitClass,
        className,
      )}
      headingProps={{
        className: "md:bg-transparent md:py-0",
        description: text.educationSubtitle,
        eyebrow: text.navEducation,
        size: "lg",
        sticky: true,
        title: text.education,
      }}
      id="educations"
      separator={false}
    >
      <ul className="m-0 grid min-w-0 list-none content-start gap-sm p-0 min-[761px]:mt-lg">
        {educations.map((education) => (
          <li className="min-w-0 wrap-anywhere" key={education.id}>
            <EducationItem education={education} language={language} />
          </li>
        ))}
      </ul>
    </SectionWithHeading>
  );
}
