"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@mystudio/ui/button";

export function RetrySitesList({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
      type="button"
    >
      {label}
    </Button>
  );
}
