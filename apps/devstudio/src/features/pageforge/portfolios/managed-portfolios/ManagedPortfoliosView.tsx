import type { ComponentProps } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import type { listManagedPortfolios } from "@internal/lib/services/managed-portfolios";
import { Button } from "@mystudio/ui/button";
import { HoverPrefetchLink, RouterLink } from "@mystudio/ui/link";
import { PageBanner } from "@mystudio/ui/page-banner";
import { PageState } from "@mystudio/ui/page-state";
import { StudioPage } from "@mystudio/ui/studio";
import { ViewState } from "@mystudio/ui/view-state";

import { CreatePortfolioDialog } from "../public/create/CreatePortfolioDialog";

export function ManagedPortfoliosView({
  createAction,
  locale,
  page,
  result,
}: {
  createAction: ComponentProps<typeof CreatePortfolioDialog>["createAction"];
  locale: Locale;
  page: number;
  result: Awaited<ReturnType<typeof listManagedPortfolios>>;
}) {
  const { studio } = getMessages(locale);
  const labels = studio.managedPortfolios;

  return (
    <StudioPage width="xl">
      <PageBanner
        actions={
          <Button href="/studio" linkAs={RouterLink} variant="outline">
            {studio.menu.myPortfolio}
          </Button>
        }
        description={labels.description}
        eyebrow={labels.admin}
        sticky
        title={studio.menu.managePortfolios}
      />
      <CreatePortfolioDialog createAction={createAction} />
      <section className="editor-card mb-4.5 rounded-[14px] border border-border bg-card p-7 max-[767px]:p-4.5">
        <h2>{labels.list}</h2>
        {!result.ok ? (
          <PageState
            actions={
              <Button
                href={page === 0 ? "/studio/portfolios" : `/studio/portfolios?page=${page}`}
                linkAs={RouterLink}
                variant="outline"
              >
                {studio.retry}
              </Button>
            }
            description={labels.loadHelp}
            layout="panel"
            title={labels.loadError}
            variant="load-error"
          />
        ) : result.portfolios.length ? (
          <ul className="list-none p-0">
            {result.portfolios.map((row) => (
              <li
                className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border) py-6"
                key={row.id}
              >
                <div>
                  <h3 className="mb-2">{row.name}</h3>
                  <p className="leading-[1.7] wrap-anywhere text-(--muted-foreground)">
                    /{row.username} · {row.portfolioType} ·{" "}
                    {row.isPublic ? labels.published : labels.private}
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 [&_a]:text-(--primary)">
                  <a href={`/studio/portfolios/${row.id}`}>{labels.edit} ↗</a>
                  {row.isPublic && <a href={`/${row.username}`}>{labels.public} ↗</a>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          page === 0 && <ViewState layout="stack" title={labels.empty} type="ghost" />
        )}
        {(page > 0 || (result.ok && result.hasNext)) && (
          <nav aria-label={labels.pages} className="mt-4 flex gap-4">
            {page > 0 && (
              <HoverPrefetchLink href={`?page=${page - 1}`}>{labels.previous}</HoverPrefetchLink>
            )}
            {result.ok && result.hasNext && (
              <HoverPrefetchLink href={`?page=${page + 1}`}>{labels.next}</HoverPrefetchLink>
            )}
          </nav>
        )}
      </section>
    </StudioPage>
  );
}
