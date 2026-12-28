import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PortfolioLayout } from "@internal/pageforge/portfolio/ui";

import { EngineerPortfolio } from "@/features/pageforge/portfolios/public/engineer/EngineerPortfolio";
import {
  examplePath,
  exampleViewProfile,
  getPortfolioExample,
  portfolioExamples,
} from "@/lib/platform/examples/data";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return portfolioExamples.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getPortfolioExample((await params).slug);
  if (!item) notFound();
  const title = `${item.profile.name} | Fictional portfolio example`;
  const description = `Explore a fictional ${item.profile.portfolioType} portfolio with the ${item.profile.appearance?.theme} theme.`;
  return {
    alternates: { canonical: examplePath(item.slug) },
    description,
    openGraph: {
      description,
      title,
      type: "website",
      url: examplePath(item.slug),
    },
    robots: { follow: false, index: false },
    title,
    twitter: { card: "summary", description, title },
  };
}
export default async function ExamplePage({ params }: Props) {
  const item = getPortfolioExample((await params).slug);
  if (!item) notFound();
  const profile = exampleViewProfile(item);
  return (
    <>
      <aside
        aria-label="Example portfolio"
        className="flex flex-wrap gap-3 justify-between p-[1rem_5%] text-[0.8rem] [color:var(--foreground)] [background:var(--card)] [border-bottom:1px_solid_var(--border)] [&_a]:text-inherit [text-decoration:underline] underline-offset-4"
      >
        <a href="/#examples">← All examples</a>
        <span>Fictional portfolio · Sample work and CV</span>
        <a href="/studio">Create your portfolio ↗</a>
      </aside>
      {profile.portfolioType === "engineer" ? (
        <EngineerPortfolio profile={profile} />
      ) : (
        <PortfolioLayout profile={profile} username={examplePath(item.slug).slice(1)} />
      )}
    </>
  );
}
