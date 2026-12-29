import { getMessages, type Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { PageFooter } from "@mystudio/ui/footer";
import { RouterLink } from "@mystudio/ui/link";

export function PlatformFooter({ locale, studioOrigin }: { locale: Locale; studioOrigin: string }) {
  const { home, legal } = getMessages(locale);
  const turkish = locale === "tr";
  const homeHref = turkish ? "/tr" : "/";
  return (
    <PageFooter
      brand={<Brand href={homeHref} label="mydevportfolio." />}
      groups={[
        {
          links: [
            { href: homeHref, label: turkish ? "Ana sayfa" : "Home", linkAs: RouterLink },
            {
              href: `${homeHref}#examples`,
              label: home.homeHeader.navExamples,
              linkAs: RouterLink,
            },
          ],
          title: "MyDevPortfolio",
        },
        {
          links: [
            { href: `${studioOrigin}/auth/privacy`, label: legal.privacy.title },
            { href: `${studioOrigin}/auth/terms`, label: legal.terms.title },
          ],
          title: turkish ? "Yasal" : "Legal",
        },
      ]}
      navigationLabel={turkish ? "Alt menü" : "Footer navigation"}
      settings={false}
    />
  );
}
