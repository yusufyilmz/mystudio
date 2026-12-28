import type { ReactNode } from "react";

/** Group subscription details and actions in one panel. */
export function BillingPanel({ children }: { children: ReactNode }) {
  return (
    <section className="mb-4.5 rounded-2xl border border-(--border) bg-(--card) p-[clamp(20px,4vw,40px)] [&_button]:mb-3 [&_p]:mb-4 [&_p]:max-w-[75ch] [&_p]:text-(--muted-foreground)">
      {children}
    </section>
  );
}
