import { StudioRouteFooter } from "@/components/footer/StudioRouteFooter";
import { StudioRouteHeader } from "@/components/header/StudioRouteHeader";
import { RouteFrame } from "@/components/layout/RouteFrame";
import { sitePath } from "@/lib/pageforge/routes";

export default async function StudioSiteRoute({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ siteId: string }>;
}) {
  const path = sitePath((await params).siteId);
  return (
    <RouteFrame
      footer={<StudioRouteFooter path={path} />}
      header={<StudioRouteHeader path={path} />}
      studio="site"
    >
      {children}
    </RouteFrame>
  );
}
