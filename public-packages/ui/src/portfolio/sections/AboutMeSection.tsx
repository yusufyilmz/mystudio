import "./about-me-section.css";

import { Button as StudioButton } from "../../actions/button";
import { Avatar } from "../../feedback/avatar";
import { SocialIcon } from "../../icons/SocialIcon";
import { SectionWithHeading } from "../../section/section-with-heading";
import { Typography } from "../../typography/typography";
import { getNameInitials } from "../../utils/initials";
import { getPortfolioCopy } from "../languages";
import { aboutMeSectionStyles } from "./about-styles";
import type { AboutMeSectionOptions } from "./about-types";
import { SocialLinks } from "./SocialLinks";

const id = "about-me";

function resumePreviewHref(href = "/cv.pdf") {
  if (!/^\/(?![/\\])/.test(href)) return href;
  const url = new URL(href, "https://portfolio.invalid");
  if (!url.pathname.endsWith("/cv.pdf")) return href;
  url.searchParams.set("view", "1");
  return `${url.pathname}${url.search}${url.hash}`;
}

export const AboutMeSection = ({ profile }: AboutMeSectionOptions) => {
  const text = getPortfolioCopy(profile.portfolioLanguage);
  const name = profile.name.trim();
  const role = profile.title.trim();
  return (
    <SectionWithHeading
      className="portfolio-section"
      headingProps={{
        className: "section-heading",
        description: text.aboutSubtitle,
        eyebrow: text.about,
        title: text.about,
      }}
      id={id}
      width="bleed"
    >
      <div className="about-me-layout">
        <div className="about-me-grid" data-has-monogram={name ? true : undefined}>
          {name && (
            <Avatar
              aria-hidden="true"
              className="about-me-monogram"
              initials={getNameInitials(name)}
            />
          )}
          {(name || role) && (
            <div className="about-me-identity">
              {name && <h3>{name}</h3>}
              {role && <p>{role}</p>}
            </div>
          )}
          <div className="about-me-biography">
            {profile.about.map((paragraph) => (
              <Typography className={aboutMeSectionStyles.paragraph} key={paragraph}>
                {paragraph}
              </Typography>
            ))}
            <div className="about-me-actions">
              <StudioButton
                aria-label={text.resume}
                className={aboutMeSectionStyles.resume}
                endIcon={<SocialIcon kind="pdf" />}
                href={resumePreviewHref(profile.cvUrl)}
                rel="noopener noreferrer"
                target="_blank"
                variant="outline"
              >
                {text.resume}
              </StudioButton>
              <SocialLinks profile={profile} />
            </div>
          </div>
        </div>
      </div>
    </SectionWithHeading>
  );
};
