import { type HomeSearchParams, renderHome } from "@/features/platform/home/home-route";
import { createHomeMetadata } from "@/lib/site/get-site";

export const metadata = createHomeMetadata("tr");

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<HomeSearchParams>;
} = {}) {
  return renderHome("tr", await searchParams);
}
