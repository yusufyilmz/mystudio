import { HomeFooter } from "@/components/footer/HomeFooter";

export default async function HomeFooterSlot({
  searchParams,
}: {
  searchParams: Promise<{ chat?: string }>;
}) {
  if ((await searchParams).chat === "preview") return null;
  return <HomeFooter locale="en" />;
}
