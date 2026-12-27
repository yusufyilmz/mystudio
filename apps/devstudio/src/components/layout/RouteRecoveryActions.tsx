"use client";

import { useRouter } from "next/navigation";

import { PageStateActions } from "@mystudio/ui/page-state";

type RouteRecoveryActionsProps = {
  labels: { goBack: string; goHome: string };
  replaceHome?: boolean;
};

export function RouteRecoveryActions({ labels, replaceHome }: RouteRecoveryActionsProps) {
  const router = useRouter();
  return (
    <PageStateActions
      labels={labels}
      onBack={() => router.back()}
      onHome={replaceHome ? () => router.replace("/") : undefined}
    />
  );
}
