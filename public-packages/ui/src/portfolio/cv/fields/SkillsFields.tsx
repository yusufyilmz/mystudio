"use client";

import { useState } from "react";

import { Button, buttonVariants } from "../../../actions/button";
import { Card } from "../../../cards/card";
import { LinesField } from "../../../editors/portfolio-controls/PortfolioFields";
import { profileFieldsStyles } from "../../../editors/portfolio-controls/styles";
import { Input } from "../../../forms/input";
import { Label } from "../../../forms/label";
import { useUiText } from "../../../layout/locale";

type SkillGroupOptions = {
  name: string;
  skills: string[];
  rename: (name: string) => void;
  change: (skills: string[]) => void;
  remove: () => void;
};

export type SkillsFieldsProps = {
  groups: Record<string, string[]>;
  error?: string;
  onAdd: () => void;
  onChange: (name: string, skills: string[]) => void;
  onRemove: (name: string) => void;
  onRename: (name: string, next: string) => void;
};

function SkillGroup({ name, skills, rename, change, remove }: SkillGroupOptions) {
  const uiText = useUiText("skillsFields");

  const [label, setLabel] = useState(name);
  return (
    <Card asChild layout="plain">
      <article className="editor-card mb-[18px] rounded-[14px] border border-border bg-card p-7 max-[767px]:p-[18px]">
        <div className="editor-card-heading mb-6 flex items-center justify-between gap-5 border-b border-border pb-5 max-[767px]:flex-col max-[767px]:items-start max-[767px]:gap-3.5 [&_h3]:text-base [&_h3]:font-[550] [&_h3]:tracking-[-0.02em]">
          <Label className="editor-field flex min-w-0 flex-col gap-[9px] text-xs text-muted-foreground [&_small]:text-[10px] [&_small]:leading-normal [&_small]:opacity-80">
            {uiText("groupName", "Group name")}
            <Input
              onBlur={() => {
                rename(label.trim());
                setLabel(name);
              }}
              onChange={(event) => setLabel(event.target.value)}
              value={label}
            />
          </Label>
          <Button
            className="danger-button bg-transparent text-xs text-destructive-text shadow-none"
            onClick={() => {
              if (window.confirm(uiText("removeName", "Remove {name}?", { name }))) remove();
            }}
            type="button"
          >
            {uiText("removeGroup", "Remove group")}
          </Button>
        </div>
        <LinesField
          label={uiText("nameSkills", "{name} skills", { name })}
          onChange={change}
          value={skills}
        />
      </article>
    </Card>
  );
}
export function SkillsFields({
  groups,
  error,
  onAdd,
  onChange,
  onRemove,
  onRename,
}: SkillsFieldsProps) {
  const uiText = useUiText("skillsFields");

  return (
    <section>
      <div className={profileFieldsStyles.heading}>
        <div>
          <p className={profileFieldsStyles.eyebrow}>{uiText("toolbox", "THE TOOLBOX")}</p>
          <h2>{uiText("skills", "Skills")}</h2>
        </div>
        <Button
          className={buttonVariants({ variant: "outline" })}
          onClick={onAdd}
          type="button"
          variant="outline"
        >
          {uiText("addGroup", "+ Add group")}
        </Button>
      </div>
      {error && (
        <p className="form-error text-xs text-destructive-text" role="alert">
          {error}
        </p>
      )}

      {Object.entries(groups).map(([name, skills]) => (
        <SkillGroup
          change={(value) => onChange(name, value)}
          key={name}
          name={name}
          remove={() => onRemove(name)}
          rename={(next) => onRename(name, next)}
          skills={skills}
        />
      ))}
    </section>
  );
}
