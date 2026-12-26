import { HomeHeader } from "@/components/header/HomeHeader";

export default async function HomeHeaderSlot({
  searchParams,
}: {
  searchParams: Promise<{ chat?: string }>;
}) {
  if ((await searchParams).chat === "preview") return null;
  return <HomeHeader locale="en" />;
}
