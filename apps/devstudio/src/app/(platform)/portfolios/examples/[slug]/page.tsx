import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PortfolioLayout } from "@internal/pageforge/portfolio/ui";

import { EngineerPortfolio } from "@/features/pageforge/portfolios/public/engineer/EngineerPortfolio";
import { ExampleView } from "@/features/platform/home/ExampleView";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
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
    <ExampleView locale={await getInterfaceLocale()} profile={profile}>
      {profile.portfolioType === "engineer" ? (
        <EngineerPortfolio profile={profile} />
      ) : (
        <PortfolioLayout profile={profile} username={examplePath(item.slug).slice(1)} />
      )}
    </ExampleView>
  );
}
