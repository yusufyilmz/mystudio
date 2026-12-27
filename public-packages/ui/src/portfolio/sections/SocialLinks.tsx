import { Button } from "../../actions/button";
import { SocialIcon } from "../../icons/SocialIcon";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../overlays/tooltip";
import { getPortfolioCopy } from "../languages";
import { socialLinksStyles } from "./social-styles";
import type { SocialLinksOptions } from "./social-types";

export const SocialLinks = ({ profile }: SocialLinksOptions) => {
  const text = getPortfolioCopy(profile.portfolioLanguage);
  return (
    <div className={socialLinksStyles.element1}>
      {profile.linkedin && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="LinkedIn"
              className="rounded-full [&_svg]:size-6"
              href={profile.linkedin}
              rel="noopener noreferrer"
              size="icon-xl"
              target="_blank"
            >
              <SocialIcon kind="linkedin" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>LinkedIn</TooltipContent>
        </Tooltip>
      )}

      {profile.email && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label={text.email}
              className="rounded-full [&_svg]:size-6"
              href={`mailto:${profile.email}`}
              rel="noopener noreferrer"
              size="icon-xl"
              target="_blank"
            >
              <SocialIcon kind="email" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{text.email}</TooltipContent>
        </Tooltip>
      )}

      {profile.github && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="GitHub"
              className="rounded-full [&_svg]:size-6"
              href={profile.github}
              rel="noopener noreferrer"
              size="icon-xl"
              target="_blank"
            >
              <SocialIcon kind="github" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>GitHub</TooltipContent>
        </Tooltip>
      )}
      {profile.phone && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label={text.phone}
              className="rounded-full [&_svg]:size-6"
              href={`tel:${profile.phone.replaceAll(" ", "")}`}
              rel="noopener noreferrer"
              size="icon-xl"
              target="_blank"
            >
              <SocialIcon kind="phone" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{text.phone}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
};
