"use client";

import { Button } from "../../../actions/button";
import { EditorField, LinesField } from "../../../editors/portfolio-controls/PortfolioFields";
import { profileFieldsStyles } from "../../../editors/portfolio-controls/styles";
import type { ProfileFieldsProps } from "../../../editors/portfolio-controls/types";
import { useUiText } from "../../../layout/locale";

export function ProfileFields({ value: profile, onChange: update, onImprove }: ProfileFieldsProps) {
  const uiText = useUiText("profileFields");

  return (
    <section>
      <div className={profileFieldsStyles.heading}>
        <div>
          <p className={profileFieldsStyles.eyebrow}>{uiText("eyebrow", "THE INTRODUCTION")}</p>
          <h2>{uiText("profile", "Your profile")}</h2>
          <p>
            {uiText(
              "addProfessionalDetailsWrite",
              "Add your professional details and write the introduction readers will see first.",
            )}
          </p>
        </div>
      </div>
      <nav
        aria-label={uiText("profileDetails", "Profile details")}
        className="editor-profile-navigation [display:flex] [flex-wrap:wrap] [gap:6px] [margin-bottom:24px] max-[767px]:[&_button]:[padding-inline:8px] [font-size:12px]"
      >
        {[
          ["profile-basics", uiText("basicDetails", "Basic details")],
          ["profile-introduction", uiText("introduction", "Introduction")],
          ["profile-contact", uiText("contactLinks", "Contact & links")],
        ].map(([id, label]) => (
          <Button
            key={id}
            onClick={() =>
              document
                .getElementById(id ?? "")
                ?.scrollIntoView({ behavior: "auto", block: "start" })
            }
            type="button"
            variant="outline"
          >
            {label}
          </Button>
        ))}
      </nav>
      <section
        className="editor-profile-section [padding-block:20px] [scroll-margin-top:100px] [border-top:1px_solid_var(--border)] [&_h3]:[margin-bottom:20px] [font-size:16px] [font-weight:550]"
        id="profile-basics"
      >
        <h3>{uiText("basicDetails", "Basic details")}</h3>
        <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-[18px]">
          <EditorField
            label={uiText("fullName", "Full name")}
            onChange={(v) => update("name", v)}
            required
            value={profile.name}
          />
          <EditorField
            label={uiText("location", "Location")}
            onChange={(v) => update("location", v)}
            required
            value={profile.location}
          />
          <div className="full-width col-span-full">
            <EditorField
              label={uiText("professionalTitle", "Professional title")}
              onChange={(v) => update("title", v)}
              required
              value={profile.title}
            />
          </div>
        </div>
      </section>
      <section
        className="editor-profile-section [padding-block:20px] [scroll-margin-top:100px] [border-top:1px_solid_var(--border)] [&_h3]:[margin-bottom:20px] [font-size:16px] [font-weight:550]"
        id="profile-introduction"
      >
        <h3>{uiText("introduction", "Introduction")}</h3>
        <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-[18px]">
          <EditorField
            label={uiText("shortIntroduction", "Short introduction")}
            multiline
            onChange={(v) => update("summary", v)}
            required
            value={profile.summary}
          />
          <LinesField
            hint="One paragraph per line. These also inform your AI assistant."
            label={uiText("about", "About you")}
            onChange={(v) => update("about", v)}
            value={profile.about}
          />
        </div>
        {onImprove && (
          <Button onClick={onImprove} type="button" variant="outline">
            {uiText("improveAi", "Improve with AI")}
          </Button>
        )}
      </section>
      <section
        className="editor-profile-section [padding-block:20px] [scroll-margin-top:100px] [border-top:1px_solid_var(--border)] [&_h3]:[margin-bottom:20px] [font-size:16px] [font-weight:550]"
        id="profile-contact"
      >
        <h3>{uiText("contactLinks", "Contact & links")}</h3>
        <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-[18px]">
          <EditorField
            label={uiText("publicEmail", "Public email")}
            onChange={(v) => update("email", v)}
            required
            type="email"
            value={profile.email}
          />
          <EditorField
            label={uiText("phone", "Phone")}
            onChange={(v) => update("phone", v)}
            type="tel"
            value={profile.phone}
          />
          <EditorField
            hint="Stored privately if set. Birthdate is excluded from public website and CV snapshots."
            label={uiText("birthdateOptional", "Birthdate (optional)")}
            onChange={(value) => {
              update("birthDate", value || undefined);
            }}
            type="date"
            value={profile.birthDate ?? ""}
          />
          <EditorField
            label={uiText("portfolioUrl", "Portfolio URL")}
            onChange={(v) => update("website", v)}
            type="url"
            value={profile.website}
          />
          <EditorField
            label={uiText("githubUrl", "GitHub URL")}
            onChange={(v) => update("github", v)}
            type="url"
            value={profile.github}
          />
          <EditorField
            label={uiText("linkedinUrl", "LinkedIn URL")}
            onChange={(v) => update("linkedin", v)}
            type="url"
            value={profile.linkedin}
          />
          <EditorField
            hint="Private source CV link. Public CV downloads use the last explicitly published CV snapshot."
            label={uiText("cvLink", "CV link")}
            onChange={(v) => update("cvUrl", v)}
            value={profile.cvUrl ?? "/cv.pdf"}
          />
        </div>
      </section>
    </section>
  );
}
