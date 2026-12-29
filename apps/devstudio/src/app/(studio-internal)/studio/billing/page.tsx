import { redirect } from "next/navigation";

import { requireConfirmedUser } from "@mystudio/services/auth";
import { createClient as createServerClient } from "@mystudio/services/auth/server";
import { PageBanner } from "@mystudio/ui/page-banner";

import {
  assignBillingProfileAction,
  readBillingSummaryAction,
} from "@/actions/billing/account-actions";
import { readBillingProfileAction } from "@/actions/billing/actions";
import { env } from "@/env";
import { BillingSettings } from "@/features/billing/BillingSettings";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  try {
    await requireConfirmedUser(await createServerClient(env));
  } catch {
    redirect("/login");
  }
  const returned = (await searchParams).checkout === "returned";
  return (
    <BillingSettings
      assignAction={assignBillingProfileAction}
      heading={
        <PageBanner
          description="Review your plan and usage. Pro adds optional visitor chat and private editing proposals."
          eyebrow="Account and billing"
          sticky
          title="Subscription settings"
        />
      }
      readProfileAction={readBillingProfileAction}
      readSummaryAction={readBillingSummaryAction}
      returned={returned}
    />
  );
}
