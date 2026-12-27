import { type ReactNode, useId } from "react";

import { SectionWithHeading } from "../../section/section-with-heading";
import { cn } from "../../styles/cn";
import { LanguageItem } from "./LanguageItem";

export type LanguagesProps = {
  id?: string;
  className?: string;
  title: string;
  direction?: "row" | "column";
  languages: readonly { id: string; language: string; proficiency?: ReactNode }[];
};

export function Languages({ className, direction, id, languages, title }: LanguagesProps) {
  const generatedId = useId();
  return (
    <SectionWithHeading
      className={cn("portfolio-section @container py-0 @5xl:py-0", className)}
      headingProps={{ className: "section-heading md:py-0", sticky: true, title }}
      id={id ?? generatedId}
      separator={false}
      width="bleed"
    >
      <ul
        className={cn(
          "m-0 grid min-w-0 list-none gap-md p-0",
          direction !== "column" && "@min-[36rem]:grid-cols-2 @min-[60rem]:grid-cols-3",
        )}
        data-direction={direction}
      >
        {languages.map((item) => (
          <li className="min-w-0" key={item.id}>
            <LanguageItem language={item.language} level={item.proficiency} />
          </li>
        ))}
      </ul>
    </SectionWithHeading>
  );
}
