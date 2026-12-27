import { StudioRouteFooter } from "@/components/footer/StudioRouteFooter";
import { StudioRouteHeader } from "@/components/header/StudioRouteHeader";
import { StudioFrame } from "@/components/layout/StudioFrame";
import { sitePath } from "@/lib/pageforge/routes";

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ siteId: string }>;
}) {
  const path = sitePath((await params).siteId);
  return (
    <StudioFrame
      footer={<StudioRouteFooter path={path} />}
      header={<StudioRouteHeader path={path} />}
      site
    >
      {children}
    </StudioFrame>
  );
}
