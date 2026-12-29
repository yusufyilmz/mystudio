"use client";

import { useAppLocale, useMessages } from "@internal/config/i18n/react";
import { Button } from "@mystudio/ui/button";
import { RouterLink } from "@mystudio/ui/link";
import { PageState } from "@mystudio/ui/page-state";

import { platformHomeHref } from "@/lib/i18n/labels";

export default function PlatformError({ retry }: { retry: () => void }) {
  const { recoveryActions } = useMessages().pages;
  const locale = useAppLocale();
  return (
    <PageState
      actions={
        <>
          <Button onClick={retry} type="button">
            {recoveryActions.retry}
          </Button>
          <Button href={platformHomeHref(locale)} linkAs={RouterLink} variant="outline">
            {recoveryActions.goHome}
          </Button>
        </>
      }
      variant="load-error"
    />
  );
}
