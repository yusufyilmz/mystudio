"use client";

import { useMessages } from "@internal/config/i18n/react";
import { PageState } from "@mystudio/ui/page-state";

export default function StudioLoading() {
  const { studio } = useMessages();

  return <PageState title={studio.shell.loading} variant="loading" />;
}
