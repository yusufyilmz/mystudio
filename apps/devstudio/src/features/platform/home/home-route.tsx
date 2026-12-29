import { HomeChatLauncher, PublicChat } from "@internal/assistant/chat/ui";
import { StudioCompanion } from "@internal/assistant/companion/ui";
import type { Locale } from "@internal/config/i18n";

import { localizeAction } from "@/actions/home/localize-action";
import { HomePage } from "@/features/platform/home/HomePage";
import { platformHomeHref } from "@/lib/i18n/labels";
import { isPageForgeEnabled } from "@/lib/pageforge/access/builder-access";
import { newSitePath } from "@/lib/pageforge/routes";
import { getHomeAction } from "@/lib/platform/home/get-home-links";

export type HomeSearchParams = { chat?: string | string[]; q?: string | string[] };

/** The English homepage at `/` and the Turkish homepage at `/tr` share this route body. */
export async function renderHome(locale: Locale, searchParams?: HomeSearchParams) {
  if (searchParams?.chat === "preview") return <PublicChat locale={locale} />;
  const action = localizeAction(await getHomeAction(), locale);
  const createHref = isPageForgeEnabled() ? newSitePath : undefined;
  const query = typeof searchParams?.q === "string" ? searchParams.q.trim().slice(0, 100) : "";
  return (
    <>
      <HomePage
        action={action}
        chatLauncher={<HomeChatLauncher locale={locale} signedIn={action.signedIn} />}
        createHref={createHref}
        libraryQuery={query}
        locale={locale}
      />
      <StudioCompanion
        locale={locale}
        origin={platformHomeHref(locale)}
        signedIn={action.signedIn}
      />
    </>
  );
}
