"use client";

import { useMessages } from "@internal/config/i18n/react";
import { PageState } from "@mystudio/ui/page-state";

import { RouteFrame } from "@/components/layout/RouteFrame";
import { RouteRecoveryActions } from "@/components/layout/RouteRecoveryActions";

export default function ErrorRoute(): React.JSX.Element {
  const { errorPage, recoveryActions } = useMessages().pages;

  return (
    <RouteFrame>
      <PageState
        actions={<RouteRecoveryActions labels={recoveryActions} replaceHome />}
        description={errorPage.message}
        eyebrow={errorPage.eyebrow}
        title={errorPage.title}
        variant="load-error"
      />
    </RouteFrame>
  );
}
