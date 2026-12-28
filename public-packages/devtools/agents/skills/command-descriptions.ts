export const skillCommandDescriptions = {
  apply: "Preview or apply an audited skills cleanup plan",
  disable: "Disable installed skills by exact name or ID",
  enable: "Enable installed skills by exact name or ID",
  find: "Search the official Skills registry",
  install: "Install or refresh shared skills, or install exact skills from an external source",
  list: "List installed skills",
  remove: "Remove installed skills by exact name or ID",
  scaffold: "Create a draft skill with SKILL.md, workflows/, and references/",
  symlink: "Link .cursor/skills and .claude/skills to .agents/skills",
  validate: "Check skill metadata, resources and local links",
} as const;
