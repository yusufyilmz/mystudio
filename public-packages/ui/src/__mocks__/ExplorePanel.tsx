import {
  BookOpen,
  Boxes,
  Compass,
  Layers,
  LayoutTemplate,
  Puzzle,
  Rocket,
  Wand2,
} from "lucide-react";

import { Button } from "../actions/button";
import { Card } from "../cards/card";
import { Background } from "../layout/background";
import { NavigationMenuLink, NavigationMenuPanel } from "../navigation/navigation-menu";
import { Eyebrow } from "../typography/eyebrow";

export const build = [
  { description: "Start with a complete page.", icon: <LayoutTemplate />, title: "Templates" },
  { description: "Add a section to any page.", icon: <Layers />, title: "Sections" },
  { description: "Browse the shared UI library.", icon: <Boxes />, title: "Components" },
  { description: "See how components fit together.", icon: <Puzzle />, title: "Patterns" },
];

export const resources = [
  { description: "Go from idea to your first page.", icon: <Rocket />, title: "Getting started" },
  { description: "Guides and practical examples.", icon: <BookOpen />, title: "Documentation" },
  { description: "Explore what others are making.", icon: <Compass />, title: "Showcase" },
  { description: "The latest additions to the studio.", icon: <Wand2 />, title: "What’s new" },
];

export const slug = (title: string) => `#${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;

const panelLayout = {
  1: "w-[24rem]",
  2: "w-[44rem] lg:gap-x-(--spacing-lg) lg:[&>*]:px-0",
  3: "w-[60rem] lg:grid-cols-[20fr_17fr_17fr] lg:gap-x-(--spacing-lg) lg:[&>*]:px-0",
};

export function ExplorePanel({ columns = 3 }: { columns?: 1 | 2 | 3 }) {
  return (
    <NavigationMenuPanel className={panelLayout[columns]}>
      <div className="flex flex-col gap-s">
        <Eyebrow className="px-sm pb-(--spacing-s) font-sans text-xs leading-normal tracking-widest text-muted-foreground">
          Build
        </Eyebrow>
        {build.map((item) => (
          <NavigationMenuLink
            {...item}
            aria-current={item.title === "Templates" ? "page" : undefined}
            href={slug(item.title)}
            key={item.title}
          />
        ))}
      </div>
      {columns >= 2 && (
        <div className="flex flex-col gap-s border-e-0">
          <Eyebrow className="px-sm pb-(--spacing-s) font-sans text-xs leading-normal tracking-widest text-muted-foreground">
            Resources
          </Eyebrow>
          {resources.map((item) => (
            <NavigationMenuLink
              {...item}
              href={slug(item.title)}
              key={item.title}
              presentation="quiet"
            />
          ))}
        </div>
      )}
      {columns === 3 && (
        <div className="flex min-h-100">
          <Card className="flex-1 overflow-hidden" layout="custom" type="subtle">
            <Background
              className="flex flex-1 flex-col gap-md p-sm sm:p-lg [&>[data-layer=effect]]:opacity-65"
              effect="orbs"
              fill="muted"
            >
              <Eyebrow className="font-sans text-xs leading-normal tracking-widest text-muted-foreground">
                Start building
              </Eyebrow>
              <LayoutTemplate
                aria-hidden="true"
                className="size-8 text-primary"
                strokeWidth={1.5}
              />
              <p className="text-2xl leading-tight font-semibold text-foreground">
                Start with a template.
              </p>
              <p className="text-sm text-muted-foreground">
                A starting point for your portfolio, store or workspace.
              </p>
              <div className="mt-auto flex flex-col gap-sm pt-md text-center">
                <Button className="min-h-11 h-auto whitespace-normal">Browse templates</Button>
                <p className="text-xs text-muted-foreground">Every detail is editable.</p>
              </div>
            </Background>
          </Card>
        </div>
      )}
    </NavigationMenuPanel>
  );
}
