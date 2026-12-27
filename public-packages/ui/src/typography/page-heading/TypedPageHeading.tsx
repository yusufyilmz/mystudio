"use client";

import { useState } from "react";

import { Pause, Play } from "lucide-react";

import { Button } from "../../actions/button";
import { TypedPhrases } from "../../effects/text";
import { useUiText } from "../../layout/locale";
import { useMotionPreference } from "../../motion/useMotionPreference";
import { PageHeadingLayout } from "./PageHeadingLayout";
import type { PageHeadingProps } from "./types";

type TypedProps = PageHeadingProps & Required<Pick<PageHeadingProps, "heading" | "phrases">>;

/** Only headings with animated copy need to subscribe to motion preferences. */
export function TypedPageHeading({
  actions,
  heading,
  phrases,
  phraseLabels,
  ...props
}: TypedProps) {
  const uiText = useUiText("heroHeading");
  const [paused, setPaused] = useState(false);
  const { decorative } = useMotionPreference();
  const moving = decorative && phrases.length > 1;
  const Icon = paused ? Play : Pause;
  return (
    <PageHeadingLayout
      {...props}
      actions={
        moving ? (
          <>
            {actions}
            <Button
              onClick={() => setPaused((value) => !value)}
              size="icon-lg"
              tooltip={
                paused
                  ? (phraseLabels?.play ?? uiText("play", "Play headline"))
                  : (phraseLabels?.pause ?? uiText("pause", "Pause headline"))
              }
            >
              <Icon aria-hidden="true" />
            </Button>
          </>
        ) : (
          actions
        )
      }
      heading={{
        ...heading,
        accent: (
          <TypedPhrases
            className="[--typed-caret:var(--primary)]"
            loop
            paused={paused}
            phrases={phrases}
          />
        ),
      }}
    />
  );
}
