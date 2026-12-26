import { type MouseEvent, useEffect, useState } from "react";

import {
  type PageForgePageDraft,
  type PageForgeSectionDraft,
  pageForgePageDraftSchema,
} from "@internal/types/page";
import { Button } from "@mystudio/ui/button";

import {
  type PageForgeLookId,
  pageForgeLookAppearance,
  pageForgeLookSchema,
} from "../../catalog/templates/looks";
import {
  starterArtwork,
  starterArtworkIds,
  starterArtworkUrl,
} from "../../catalog/templates/starter-artwork";
import {
  instantiatePageForgeTemplate,
  instantiateStarterDesign,
  type PageForgeStarter,
  pageForgeFinishedStarters,
  pageForgeTemplateKey,
  starterPageContent,
} from "../../catalog/templates/templates";
import { applyHeading } from "../page-builder/ask-ai";
import { PageBuilder, type PageBuilderProps } from "../page-builder/PageBuilder";
import type { SectionAssistant } from "../section-builder/SectionProposalReview";
import { CreateSiteScreen } from "./CreateSiteScreen";
import { LookPicker, MakeItYours } from "./MakeItYours";
import { startLabels } from "./start-messages";
import { clearStart } from "./start-storage";
import { TemplateLivePreview } from "./TemplateLivePreview";

const sitesPath = "/study/sites";
const assets = Object.values(starterArtwork).map(({ id, label }) => ({
  bytes: 1024,
  id,
  label,
  status: "approved" as const,
}));
const pictures = new Map(starterArtworkIds.map((id) => [id, id]));
const labels = startLabels("en");

function preparedAnswers(current: () => PageForgePageDraft, starterId?: string): SectionAssistant {
  const versions =
    starterId === "restaurant-menu"
      ? ["A seat at our table", "Come in for supper", "Meet us by the fire"]
      : ["Step inside my work", "A closer look at what I do", "Let’s make something together"];
  const proposals = new Map<string, PageForgeSectionDraft>();
  let index = 0;
  return {
    async accept(ticket) {
      const section = proposals.get(ticket);
      proposals.delete(ticket);
      return section ? { section } : { error: "changed" };
    },
    async propose({ selected, requestId }) {
      const section = current().sections.find((item) => item.id === selected?.id);
      if (!selected || !section || section.document.kind !== "composition")
        return { error: "unavailable" };
      const field = selected.text ?? (selected.description !== undefined ? "description" : "title");
      const copy = versions[index++ % versions.length] ?? versions[0] ?? "Welcome";
      const next = applyHeading({ document: section.document, id: section.id }, copy, field);
      proposals.set(requestId, next);
      return {
        body: copy,
        heading: field === "title" ? copy : selected.title,
        missingFacts: [],
        services: [],
        summary: "A warmer invitation",
        ticket: requestId,
      };
    },
  };
}

function studyPage(starter: PageForgeStarter, form: FormData) {
  const choices = form.getAll("page").map(String);
  const home = String(form.get("home"));
  const look = pageForgeLookSchema.parse(form.get("look"));
  const site = instantiatePageForgeTemplate({
    choices,
    footer: true,
    home,
    key: pageForgeTemplateKey(starter),
    look,
    title: String(form.get("title")),
  });
  const initial = site.pages.find((item) => item.id === site.settings.homePageId);
  const source = starter.pages.find((item) => item.key === home);
  if (!initial || !source?.design) throw new Error("Missing starter homepage");
  const pageIds = new Map<string, string>();
  starter.pages
    .filter((item) => choices.includes(item.key))
    .forEach((item, index) => {
      const page = site.pages[index];
      if (page) pageIds.set(item.id, page.id);
    });
  const page = instantiateStarterDesign(source.design, { assets: pictures, pageIds });
  return {
    look,
    props: {
      initial: { ...initial, revision: 1 },
      navigationLabels: Object.fromEntries(
        site.pages.map((item) => [item.id, item.document.title]),
      ),
      pageId: initial.id,
      settings: site.settings,
      snapshot: { base: 1, page, revision: 1 },
    },
    starterId: starter.id,
  };
}

type StudyPage = ReturnType<typeof studyPage>;
function Editor({ draft }: { draft: StudyPage }) {
  const [look, setLook] = useState<PageForgeLookId>(draft.look);
  const [session] = useState(() => {
    let saved = draft.props.snapshot.page;
    const save: PageBuilderProps["save"] = async (_base, revision, body) => {
      saved = pageForgePageDraftSchema.parse(JSON.parse(body));
      return { revision: revision + 1 };
    };
    return { save, sectionAssistant: preparedAnswers(() => saved, draft.starterId) };
  });
  return (
    <>
      <div className="mx-auto max-w-sm px-md py-sm">
        <LookPicker labels={labels} look={look} onChange={setLook} />
      </div>
      <PageBuilder
        {...draft.props}
        {...session}
        assets={assets}
        assetUrl={starterArtworkUrl}
        links={{ original: "#study", preview: "#study", release: "#study", site: "#start" }}
        settings={{ ...draft.props.settings, appearance: pageForgeLookAppearance(look) }}
        simpleEditor
      />
    </>
  );
}

/** Isolated Storybook session. Never send a study participant to Studio or a provider. */
export function EasyBuilderStudy() {
  const [owner] = useState(() => crypto.randomUUID());
  const [starter, setStarter] = useState<PageForgeStarter>();
  const [preview, setPreview] = useState(false);
  const [draft, setDraft] = useState<StudyPage>();
  const [notice, setNotice] = useState(false);
  useEffect(() => () => clearStart(owner), [owner]);
  function navigate(event: MouseEvent) {
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (!anchor) return;
    const url = new URL(anchor.href);
    if (url.hash.startsWith("#starter-")) return;
    event.preventDefault();
    if (draft && url.hash !== "#start") {
      if (url.hash !== "#study") return;
      setNotice(true);
      return;
    }
    const next = pageForgeFinishedStarters.find(
      (item) => item.id === url.searchParams.get("starter"),
    );
    if (preview && !url.hash) setStarter(undefined);
    else setStarter(next);
    setPreview(Boolean(next && url.searchParams.has("preview")));
    setDraft(undefined);
    setNotice(false);
    window.scrollTo(0, 0);
  }
  return (
    <div onClickCapture={navigate}>
      {notice && (
        <p className="p-md text-center" role="status">
          This practice draft stays in Storybook. Preview and publishing are unavailable.{" "}
          <Button onClick={() => setNotice(false)} variant="link">
            Dismiss
          </Button>
        </p>
      )}
      {draft ? (
        <Editor draft={draft} />
      ) : starter ? (
        preview ? (
          <TemplateLivePreview
            backHref={`${sitesPath}/templates?starter=${starter.id}`}
            footer={starter.footer}
            label={starter.label}
            look={starter.look}
            pages={starter.pages.map((page) => ({ ...page, content: starterPageContent(page) }))}
            siteName={starter.siteName}
          />
        ) : (
          <MakeItYours
            action={async (_, form) => {
              setDraft(studyPage(starter, form));
              clearStart(owner);
              window.scrollTo(0, 0);
              return "save" as const;
            }}
            backHref={sitesPath}
            owner={owner}
            planHref="#study"
            requestId={owner}
            sitesHref={sitesPath}
            starter={starter}
          />
        )
      ) : (
        <CreateSiteScreen
          action={async (_, form) => {
            const title = String(form.get("title")).trim();
            if (!title) return { error: "title", title };
            const pageId = crypto.randomUUID();
            setDraft({
              look: "warm",
              props: {
                initial: {
                  document: { layout: "flow", placements: [], schemaVersion: 1, title },
                  id: pageId,
                  revision: 1,
                  sections: [],
                  slug: "home",
                },
                navigationLabels: { [pageId]: title },
                pageId,
                settings: {
                  homePageId: pageId,
                  navigation: [pageId],
                  schemaVersion: 1,
                  theme: "system",
                  title,
                },
                snapshot: {
                  base: 1,
                  page: { document: { groups: [], schemaVersion: 2, title }, sections: [] },
                  revision: 1,
                },
              },
              starterId: "blank",
            });
            return { title };
          }}
          owner={owner}
          requestId={owner}
          sitesPath={sitesPath}
        />
      )}
    </div>
  );
}
