import type React from "react";

import { SectionWithHeading } from "../../section/section-with-heading";
import { cn } from "../../styles/cn";
import { getPortfolioCopy } from "../languages";
import { ReferralItem } from "./ReferralItem";
import { referralSectionStyles } from "./referrals-styles";
import type { ReferralSectionProps } from "./referrals-types";

export const ReferralSection: React.FC<ReferralSectionProps> = ({ referrals, language = "en" }) => {
  const text = getPortfolioCopy(language);
  if (!referrals.length) return null;
  return (
    <SectionWithHeading
      className={cn("portfolio-section", referralSectionStyles.section)}
      headingProps={{
        className: "section-heading",
        description: text.testimonialsSubtitle,
        title: text.testimonials,
      }}
      id="referrals"
      width="bleed"
    >
      <ul className={referralSectionStyles.grid}>
        {referrals.map((referral) => (
          <li className="min-w-0 only:max-w-3xl" key={referral.id}>
            <ReferralItem referral={referral} />
          </li>
        ))}
      </ul>
    </SectionWithHeading>
  );
};
