"use client";

import { useMessages } from "@internal/config/i18n/react";
import { PageState } from "@mystudio/ui/page-state";

export default function SiteManagementLoading() {
  const { studio } = useMessages();
  return <PageState layout="panel" level={1} title={studio.shell.loading} variant="loading" />;
}
