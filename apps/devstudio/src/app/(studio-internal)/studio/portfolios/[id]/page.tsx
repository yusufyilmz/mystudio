import { notFound } from "next/navigation";

import { managedPortfolioWorkspace } from "@internal/lib/services/managed-portfolios";

import {
  changeManagedPublicationAction,
  changeManagedPublicationScheduleAction,
  listManagedHistoryAction,
  loadManagedPublicationAction,
  loadManagedPublicationScheduleAction,
  managedCvImportExtractAction,
  managedCvImportStatusAction,
  managedGoogleProfileSetupAction,
  managedImportGoogleProfileAction,
  managedProfileKnowledgeAction,
  readManagedRevisionAction,
  saveManagedProfileAction,
  transferManagedPortfolioAction,
} from "@/actions/portfolios/managed";
import { ManagedWorkspace } from "@/features/pageforge/portfolios/managed-portfolios/ManagedWorkspace";

export default async function ManagedEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await managedPortfolioWorkspace(id).catch(() => null);
  if (!admin) notFound();
  const snapshot = await admin.readProfile();
  if (!snapshot) notFound();
  return (
    <ManagedWorkspace
      id={id}
      initial={snapshot}
      portfolioActions={{
        cvImport: { extract: managedCvImportExtractAction, status: managedCvImportStatusAction },
        google: {
          importProfile: managedImportGoogleProfileAction,
          setup: managedGoogleProfileSetupAction,
        },
        history: { list: listManagedHistoryAction, read: readManagedRevisionAction },
        profile: { knowledge: managedProfileKnowledgeAction, save: saveManagedProfileAction },
        publication: {
          change: changeManagedPublicationAction,
          load: loadManagedPublicationAction,
        },
        schedule: {
          change: changeManagedPublicationScheduleAction,
          load: loadManagedPublicationScheduleAction,
        },
      }}
      transferAction={transferManagedPortfolioAction.bind(null, id)}
    />
  );
}
