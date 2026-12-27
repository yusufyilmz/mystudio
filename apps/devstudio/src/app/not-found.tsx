"use client";

import { useMessages } from "@internal/config/i18n/react";
import { PageState } from "@mystudio/ui/page-state";

import { RouteFrame } from "@/components/layout/RouteFrame";
import { RouteRecoveryActions } from "@/components/layout/RouteRecoveryActions";

export default function NotFoundRoute(): React.JSX.Element {
  const { recoveryActions } = useMessages().pages;

  return (
    <RouteFrame>
      <PageState actions={<RouteRecoveryActions labels={recoveryActions} />} variant="not-found" />
    </RouteFrame>
  );
}
