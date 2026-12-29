"use client";

import { useRouter } from "next/navigation";

import { useAppLocale, useMessages } from "@internal/config/i18n/react";
import { PageState } from "@mystudio/ui/page-state";

import { platformHomeHref } from "@/lib/i18n/labels";

export default function PlatformNotFound() {
  const locale = useAppLocale();
  const { recoveryActions } = useMessages().pages;
  const router = useRouter();
  return (
    <PageState
      defaultActions={{
        labels: recoveryActions,
        onBack: () => router.back(),
        onHome: () => router.push(platformHomeHref(locale)),
      }}
      variant="not-found"
    />
  );
}
