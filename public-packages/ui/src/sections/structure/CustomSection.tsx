import { cn } from "cn";

import { Card } from "../../cards/card";
import { Separator } from "../../layout/separator";
import { Section } from "../../section/section";
import { SectionHeading } from "../../typography/section-heading";
import { CollectionFrame } from "../CollectionFrame";
import { ItemMedia } from "../content/ItemMedia";
import { SectionItemContent } from "../content/SectionItemContent";
import { SectionItems } from "../content/SectionItems";
import type { SectionProps } from "../types";
import { ListRow } from "./ListRow";

export function CustomSection(props: SectionProps) {
  const { section } = props;
  if (!section.visible || (!section.items.length && !section.options?.description)) return null;
  if (
    section.options?.layout === "custom-notebook" ||
    section.options?.layout === "custom-specimen-board"
  ) {
    return <NotebookSection {...props} />;
  }
  return (
    <CollectionFrame section={section} type="custom" view="list">
      <SectionItems {...props} />
    </CollectionFrame>
  );
}

function NotebookSection({ language, section }: SectionProps) {
  const layout = section.options?.layout;
  const specimenBoard = layout === "custom-specimen-board";
  const headingId = `${section.id}-heading`;
  return (
    <Section
      aria-labelledby={headingId}
      className="@container min-w-0 scroll-mt-24 py-xl @5xl:py-2xl data-[alignment=center]:text-center data-[alignment=right]:text-end data-[alignment=center]:[&_.section-frame-heading_p]:mx-auto data-[alignment=right]:[&_.section-frame-heading_p]:ms-auto"
      data-alignment={section.options?.alignment ?? "left"}
      data-section-layout={layout}
      data-section-type="custom"
      id={section.id}
      layout="custom"
    >
      <div
        className={cn(
          "grid min-w-0 gap-lg",
          !specimenBoard && "@4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:gap-xl",
        )}
      >
        <SectionHeading
          className="**:data-heading-size:font-serif **:data-heading-size:font-normal @min-[40rem]:**:data-heading-size:text-[3.25rem]"
          description={section.options?.description}
          id={headingId}
          level={2}
          size="lg"
          title={section.title}
        />
        <div className={cn("grid min-w-0 gap-md", specimenBoard && "@min-[34rem]:grid-cols-2")}>
          {section.items.map((item) => (
            <NotebookItem
              item={item}
              key={item.id}
              language={language}
              specimenBoard={specimenBoard}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}

function NotebookItem({
  item,
  language,
  specimenBoard,
}: {
  item: SectionProps["section"]["items"][number];
  language?: SectionProps["language"];
  specimenBoard: boolean;
}) {
  const content = (
    <ListRow
      body={
        <SectionItemContent
          hideMedia={specimenBoard && Boolean(item.imageUrl)}
          item={item}
          language={language}
        />
      }
      title={item.title}
    />
  );
  return specimenBoard ? (
    <Card asChild className="grid gap-md p-sm" interaction="static" layout="plain">
      <article>
        {item.imageUrl && (
          <div className="mx-auto w-full max-w-122 [&_.work-media_img]:aspect-3/2 [&_.work-media_img]:object-cover">
            <ItemMedia item={item} language={language} video={false} />
          </div>
        )}
        {content}
      </article>
    </Card>
  ) : (
    <article className="grid gap-md">
      <Separator />
      {content}
    </article>
  );
}
