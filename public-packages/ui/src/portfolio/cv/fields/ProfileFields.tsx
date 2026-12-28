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
          <p className={profileFieldsStyles.eyebrow}>{uiText("eyebrow")}</p>
          <h2>{uiText("profile")}</h2>
          <p>{uiText("addProfessionalDetailsWrite")}</p>
        </div>
      </div>
      <nav
        aria-label={uiText("profileDetails")}
        className="editor-profile-navigation flex flex-wrap gap-1.5 mb-6 max-[767px]:[&_button]:px-2 text-[12px]"
      >
        {[
          ["profile-basics", uiText("basicDetails")],
          ["profile-introduction", uiText("introduction")],
          ["profile-contact", uiText("contactLinks")],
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
        className="editor-profile-section py-5 scroll-mt-25 [border-top:1px_solid_var(--border)] [&_h3]:mb-5 text-[16px] font-[550]"
        id="profile-basics"
      >
        <h3>{uiText("basicDetails")}</h3>
        <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-4.5">
          <EditorField
            label={uiText("fullName")}
            onChange={(v) => update("name", v)}
            required
            value={profile.name}
          />
          <EditorField
            label={uiText("location")}
            onChange={(v) => update("location", v)}
            required
            value={profile.location}
          />
          <div className="full-width col-span-full">
            <EditorField
              label={uiText("professionalTitle")}
              onChange={(v) => update("title", v)}
              required
              value={profile.title}
            />
          </div>
        </div>
      </section>
      <section
        className="editor-profile-section py-5 scroll-mt-25 [border-top:1px_solid_var(--border)] [&_h3]:mb-5 text-[16px] font-[550]"
        id="profile-introduction"
      >
        <h3>{uiText("introduction")}</h3>
        <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-4.5">
          <EditorField
            label={uiText("shortIntroduction")}
            multiline
            onChange={(v) => update("summary", v)}
            required
            value={profile.summary}
          />
          <LinesField
            hint="One paragraph per line. These also inform your AI assistant."
            label={uiText("about")}
            onChange={(v) => update("about", v)}
            value={profile.about}
          />
        </div>
        {onImprove && (
          <Button onClick={onImprove} type="button" variant="outline">
            {uiText("improveAi")}
          </Button>
        )}
      </section>
      <section
        className="editor-profile-section py-5 scroll-mt-25 [border-top:1px_solid_var(--border)] [&_h3]:mb-5 text-[16px] font-[550]"
        id="profile-contact"
      >
        <h3>{uiText("contactLinks")}</h3>
        <div className="editor-fields grid grid-cols-2 gap-6 max-[767px]:grid-cols-1 max-[767px]:gap-4.5">
          <EditorField
            label={uiText("publicEmail")}
            onChange={(v) => update("email", v)}
            required
            type="email"
            value={profile.email}
          />
          <EditorField
            label={uiText("phone")}
            onChange={(v) => update("phone", v)}
            type="tel"
            value={profile.phone}
          />
          <EditorField
            hint="Stored privately if set. Birthdate is excluded from public website and CV snapshots."
            label={uiText("birthdateOptional")}
            onChange={(value) => {
              update("birthDate", value || undefined);
            }}
            type="date"
            value={profile.birthDate ?? ""}
          />
          <EditorField
            label={uiText("portfolioUrl")}
            onChange={(v) => update("website", v)}
            type="url"
            value={profile.website}
          />
          <EditorField
            label={uiText("githubUrl")}
            onChange={(v) => update("github", v)}
            type="url"
            value={profile.github}
          />
          <EditorField
            label={uiText("linkedinUrl")}
            onChange={(v) => update("linkedin", v)}
            type="url"
            value={profile.linkedin}
          />
          <EditorField
            hint="Private source CV link. Public CV downloads use the last explicitly published CV snapshot."
            label={uiText("cvLink")}
            onChange={(v) => update("cvUrl", v)}
            value={profile.cvUrl ?? "/cv.pdf"}
          />
        </div>
      </section>
    </section>
  );
}
