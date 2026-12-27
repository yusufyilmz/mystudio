import type { ReactNode } from "react";

/** The skyline makes the difference between tint and backdrop blur visible. */
export function GlassBackdrop({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex min-h-62 w-full max-w-2xl flex-wrap items-center justify-center gap-3 rounded-2xl bg-card p-5"
      style={{
        backgroundImage: [
          "linear-gradient(color-mix(in srgb, var(--card) 44%, transparent) 0 100%)",
          "radial-gradient(ellipse at 38% 30%, #ffad76aa, transparent 70%)",
          "linear-gradient(130deg, #cf393333, #2b76ee55)",
          "url('./artwork/editorial/gallery-city.svg')",
        ].join(","),
        backgroundPosition: "35% center",
        backgroundSize: "cover, cover, cover, auto 100%",
      }}
    >
      {children}
    </div>
  );
}
