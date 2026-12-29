import type { Locale } from "@internal/config/i18n";
import { getMessages } from "@internal/config/i18n";
import { Card } from "@mystudio/ui/card";
import { SectionSplitLayout } from "@mystudio/ui/split-layout";

export function LegalPage({
  policy,
  locale = "en",
}: {
  policy: "privacy" | "terms";
  locale?: Locale;
}) {
  const legal = getMessages(locale).legal;
  const document = legal[policy];
  const sections = document.sections.map(({ title, body }) => ({
    content: (
      <section className="grid gap-sm">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground">{body}</p>
      </section>
    ),
    id: title,
    title,
  }));
  const contact = {
    content: (
      <Card className="p-lg">
        <div className="grid gap-sm">
          <h2 className="text-xl font-semibold tracking-tight">{legal.contact}</h2>
          <p className="text-muted-foreground">{legal.contactDescription}</p>
          <a
            className="w-fit rounded-sm text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="mailto:yilmazyu@gmail.com"
          >
            yilmazyu@gmail.com
          </a>
          {policy === "privacy" && (
            <a
              className="w-fit rounded-sm text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href="https://myaccount.google.com/connections"
            >
              Google Account
            </a>
          )}
        </div>
      </Card>
    ),
    id: "contact",
    title: legal.contact,
  };

  return (
    <SectionSplitLayout
      className="gap-xl py-xl [--section-sticky-top:calc(3.5rem+var(--spacing-sm)+var(--spacing-md))] sm:py-2xl md:gap-2xl md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
      heading={{ description: document.description, eyebrow: legal.lastUpdated, level: 1 }}
      itemLayout="custom"
      items={[...sections, contact]}
      label={document.title}
      listClassName="gap-xl text-sm leading-relaxed sm:text-base"
      sectionId="legal"
      sectionLayout="landing"
      stickyHeader
    />
  );
}
