"use client";
import { useRouter } from "next/navigation";

import { Dialog, DialogContent } from "@mystudio/ui/dialog";
export function LoginDialog({ title, children }: { title: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) router.back();
      }}
      open
    >
      <DialogContent title={title}>{children}</DialogContent>
    </Dialog>
  );
}
