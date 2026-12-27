import { portfolioSplitClass } from "../../section/section/landing-styles";
import { SectionWithHeading } from "../../section/section-with-heading";
import { cn } from "../../styles/cn";
import { getPortfolioCopy } from "../languages";
import { SkillCategoryItem } from "./SkillCategoryItem";
import type { SkillSectionProps } from "./skills-types";

export function SkillSection({ skills = {}, language = "en", className }: SkillSectionProps) {
  const text = getPortfolioCopy(language);
  return (
    <SectionWithHeading
      className={cn(portfolioSplitClass, className)}
      headingProps={{
        className: "md:bg-transparent md:py-0",
        description: text.skillsSubtitle,
        size: "lg",
        sticky: true,
        title: text.skills,
      }}
      id="skills"
      separator={false}
      width="bleed"
    >
      <div className="@container">
        <ul className="m-0 grid min-w-0 list-none gap-md p-0 min-[761px]:mt-lg @lg:grid-cols-2">
          {Object.entries(skills).map(([category, items]) => (
            <li className="min-w-0" key={category}>
              <SkillCategoryItem name={category} skills={items} />
            </li>
          ))}
        </ul>
      </div>
    </SectionWithHeading>
  );
}
