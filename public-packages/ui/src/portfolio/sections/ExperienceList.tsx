"use client";

import { useMemo } from "react";

import { FolderStack } from "../../collections/folder-stack";
import { useUiText } from "../../layout/locale";
import { getPortfolioCopy } from "../languages";
import { createExperienceFolder } from "./ExperienceItem";
import { compareExperienceDates } from "./experience-order";
import type { ExperienceListProps } from "./experience-types";

export function ExperienceList({
  experiences = [],
  direction = "vertical",
  language = "en",
}: ExperienceListProps) {
  const uiText = useUiText("experienceList");

  const entries = useMemo(
    () =>
      [...experiences]
        .sort(compareExperienceDates)
        .map((entry) => createExperienceFolder(entry, language)),
    [experiences, language],
  );

  return (
    <FolderStack
      direction={direction}
      entries={entries}
      label={uiText("experienceFolders", "Experience folders")}
      resetLabel={getPortfolioCopy(language).resetExperienceOrder}
    />
  );
}
