import { StudioRouteHeader } from "@/components/header/StudioRouteHeader";

export default async function EditHeaderSlot({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <StudioRouteHeader path={`/${username}/edit`} />;
}
