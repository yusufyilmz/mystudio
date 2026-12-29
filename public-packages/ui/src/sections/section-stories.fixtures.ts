import type { SectionContentItem } from "./types";

export function sectionItem(
  id: string,
  title: string,
  body: string,
  fields?: Partial<Omit<SectionContentItem, "id" | "title" | "body">>,
): SectionContentItem {
  return { body, id, title, url: "", ...fields };
}

export const journalPosts = [
  sectionItem(
    "press-check",
    "Before the first print",
    "How we proof a two-color edition before it goes on press.",
    {
      imageUrl: "/examples/blog-cover.svg",
      period: "12 March 2026",
      url: "https://example.com/journal/press-check",
      value: "Process",
    },
  ),
  sectionItem(
    "paper-stock",
    "Choosing paper for a small edition",
    "Three stocks we turn to for books that will be read often.",
    {
      imageUrl: "/examples/signal-cover.svg",
      period: "26 February 2026",
      url: "https://example.com/journal/paper-stock",
      value: "Materials",
    },
  ),
];

export const studioPlans = [
  sectionItem("proof", "Proof", "For one edition in development.", {
    details: ["Projects — 1", "Email support"],
    url: "https://example.com/proof",
    value: "€12 / month",
  }),
  sectionItem("press", "Press", "For small studios with several editions in progress.", {
    details: ["Projects — 10", "Email support", "Proof history"],
    url: "https://example.com/press",
    value: "€32 / month",
  }),
];
