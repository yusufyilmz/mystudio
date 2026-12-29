import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { applicationStatuses } from "@internal/lib/services/jobs";
import { ProfileAccessError } from "@internal/lib/services/profile";

import { changeJobAction, importJobResearchAction, loadJobsAction } from "@/actions/jobs/actions";
import { JobsClient } from "@/features/jobs/JobsClient";
import { JobsLoadError } from "@/features/jobs/JobsLoadError";
import { requireWorkspace } from "@/lib/auth/get-auth";
import { getInterfaceLocale } from "@/lib/i18n/get-interface-locale";
import { chatgptImportEnabled } from "@/lib/jobs/get-config";
import { loadJobs } from "@/lib/jobs/get-workspace";

export const maxDuration = 60;
export const metadata: Metadata = { title: "Job Hunter" };
export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;
  const requestedTab =
    tab === "discover" ||
    tab === "saved" ||
    tab === "tracker" ||
    tab === "applications" ||
    tab === "settings" ||
    tab === "linkedin"
      ? tab
      : undefined;

  try {
    const workspace = await requireWorkspace();
    const data = await loadJobs(workspace);
    const initialTab =
      requestedTab === "linkedin" && !data.linkedInAlerts
        ? "discover"
        : (requestedTab ?? "discover");
    return (
      <JobsClient
        changeAction={changeJobAction}
        importAction={importJobResearchAction}
        importEnabled={chatgptImportEnabled()}
        initial={data}
        initialTab={initialTab}
        key={workspace.user.id}
        readAction={loadJobsAction}
        statuses={applicationStatuses}
      />
    );
  } catch (error) {
    if (error instanceof ProfileAccessError) redirect("/login");
    const retryHref = requestedTab ? `/studio/jobs?tab=${requestedTab}` : "/studio/jobs";
    return (
      <JobsLoadError locale={await getInterfaceLocale("/studio/jobs")} retryHref={retryHref} />
    );
  }
}
