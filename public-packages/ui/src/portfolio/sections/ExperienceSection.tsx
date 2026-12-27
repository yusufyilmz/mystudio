import { Card } from "../../cards/card";
import { portfolioSplitClass } from "../../section/section/landing-styles";
import { SectionWithHeading } from "../../section/section-with-heading";
import { cn } from "../../styles/cn";
import { getPortfolioCopy } from "../languages";
import { ExperienceList } from "./ExperienceList";
import { compareExperienceDates } from "./experience-order";
import type { ExperienceSectionOptions } from "./experience-types";

export function ExperienceSection({
  experiences,
  direction = "vertical",
  language = "en",
  layout = "role-dossier",
}: ExperienceSectionOptions) {
  const history = layout === "career-history";
  if (history && !experiences.length) return null;
  const text = getPortfolioCopy(language);

  return (
    <SectionWithHeading
      className={cn("portfolio-section", portfolioSplitClass)}
      headingProps={{
        className: "section-heading md:bg-transparent md:py-0",
        description: history ? text.experienceCareerHistorySubtitle : text.experienceSubtitle,
        eyebrow: history ? undefined : text.navExperience,
        size: "lg",
        sticky: true,
        title: history ? text.navExperience : text.experience,
      }}
      id="experiences"
      layout={history ? layout : undefined}
      sectionType={history ? "experience" : undefined}
      separator={false}
      width="bleed"
    >
      <div className="min-w-0 min-[761px]:mt-lg">
        {history ? (
          <CareerHistory experiences={experiences} />
        ) : (
          <ExperienceList direction={direction} experiences={experiences} language={language} />
        )}
      </div>
    </SectionWithHeading>
  );
}

function CareerHistory({ experiences }: Pick<ExperienceSectionOptions, "experiences">) {
  return (
    <ol
      aria-labelledby="experiences-heading"
      className="m-0 grid list-none gap-2.5 p-0"
      // biome-ignore lint/a11y/noRedundantRoles: Preserve the list semantics in Safari.
      role="list"
    >
      {[...experiences].sort(compareExperienceDates).map((experience) => (
        <Card
          asChild
          className="grid min-w-0 gap-0.5 rounded-xl bg-card px-4 py-[11px] wrap-anywhere"
          interaction="static"
          key={experience.id}
          layout="plain"
          type="outline"
        >
          <li>
            <h3 className="m-0 text-base leading-6 font-semibold">
              {[experience.company?.name, experience.role].filter(Boolean).join(" · ")}
            </h3>
            {experience.achievements.filter(Boolean).map((achievement) => (
              <p className="m-0 text-sm leading-5 text-muted-foreground" key={achievement}>
                {achievement}
              </p>
            ))}
          </li>
        </Card>
      ))}
    </ol>
  );
}
