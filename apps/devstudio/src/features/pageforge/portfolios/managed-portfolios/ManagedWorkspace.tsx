"use client";

import { useRouter } from "next/navigation";
import { type ComponentProps, type ReactNode, useState } from "react";

import type { ProfileSnapshot } from "@internal/types";
import { PageMain } from "@mystudio/ui/page-shell";

import { PortfolioActionsProvider } from "@/providers/portfolios/PortfolioActionsProvider";
import type { PortfolioActions } from "@/providers/portfolios/portfolio-actions-context";

import { ProfileEditor } from "../editor/index";
import { PreviewContent } from "../editor/PreviewContent";
import { TransferPortfolio } from "./transfer-portfolio";

function ManagedPortfolioInset({ children }: { children: ReactNode }) {
  return (
    <PageMain className="gap-xs" width="xl">
      {children}
    </PageMain>
  );
}

export function ManagedWorkspace({
  initial,
  id,
  portfolioActions,
  transferAction,
}: {
  initial: ProfileSnapshot;
  id: string;
  portfolioActions: PortfolioActions;
  transferAction: ComponentProps<typeof TransferPortfolio>["transferAction"];
}) {
  const router = useRouter();

  const [revision, setRevision] = useState(initial.revision);

  const handleTransferred = () => {
    router.push("/studio/portfolios");
    router.refresh();
  };

  return (
    <PortfolioActionsProvider actions={portfolioActions}>
      <ManagedPortfolioInset>
        <a className="w-fit text-primary" href="/studio/portfolios">
          ← Managed portfolios
        </a>
        <p className="wrap-anywhere text-muted-foreground">
          Temporary managed portfolio. You control publishing. Review placeholder contact details
          before sharing it.
        </p>
      </ManagedPortfolioInset>
      <ProfileEditor
        downloadHref={`/studio/portfolios/${id}/cv.pdf`}
        initial={initial}
        managed
        managedId={id}
        onSaved={(saved) => setRevision(saved.revision)}
        preview={PreviewContent}
      />
      <ManagedPortfolioInset>
        <TransferPortfolio
          onTransferred={handleTransferred}
          revision={revision}
          transferAction={transferAction}
        />
      </ManagedPortfolioInset>
    </PortfolioActionsProvider>
  );
}
