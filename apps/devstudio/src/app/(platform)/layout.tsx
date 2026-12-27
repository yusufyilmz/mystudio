import { ProfileMenu } from "@/components/account-menu";
import { PlatformFrame } from "@/components/layout/PlatformFrame";
import { RouteOverlay } from "@/components/layout/RouteOverlay";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { newSitePath } from "@/lib/pageforge/routes";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

export default async function PlatformLayout({
  children,
  auth,
}: {
  children: React.ReactNode;
  auth: React.ReactNode;
}) {
  const [action, locale] = await Promise.all([getHomeAction(), getInterfaceLocale()]);
  return (
    // Keep the sticky header and floating assistant beneath dialogs portaled to the body.
    <div className="isolate">
      <PlatformFrame
        accountMenu={action.signedIn ? <ProfileMenu action={action} /> : null}
        action={action}
        createHref={isPageForgeEnabled() ? newSitePath : undefined}
        locale={locale}
      >
        {children}
        <RouteOverlay path="/login">{auth}</RouteOverlay>
      </PlatformFrame>
    </div>
  );
}
