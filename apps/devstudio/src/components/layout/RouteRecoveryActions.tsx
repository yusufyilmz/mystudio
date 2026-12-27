"use client";

import { useRouter } from "next/navigation";

import { ArrowLeft, House } from "lucide-react";

import { Button } from "@mystudio/ui/button";

type RouteRecoveryActionsProps = {
  labels: { goBack: string; goHome: string };
  replaceHome?: boolean;
};

const button = "h-auto min-h-11 gap-xs bg-card px-sm";

export function RouteRecoveryActions({ labels, replaceHome }: RouteRecoveryActionsProps) {
  const router = useRouter();
  return (
    <>
      <Button
        className={button}
        onClick={() => router.back()}
        size="lg"
        startIcon={<ArrowLeft className="rtl:rotate-180" />}
        variant="outline"
      >
        {labels.goBack}
      </Button>
      <Button
        className={button}
        size="lg"
        startIcon={<House />}
        variant="outline"
        {...(replaceHome ? { onClick: () => router.replace("/") } : { href: "/" })}
      >
        {labels.goHome}
      </Button>
    </>
  );
}
