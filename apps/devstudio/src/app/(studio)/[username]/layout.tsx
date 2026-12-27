"use client";

import { useSelectedLayoutSegment } from "next/navigation";

import { RouteFrame } from "@/components/layout/RouteFrame";

export default function UsernameLayout({ children }: { children: React.ReactNode }) {
  const segment = useSelectedLayoutSegment();
  // These two nested layouts use the signed-in Studio frame.
  if (segment === "edit" || segment === "review") return children;
  return <RouteFrame>{children}</RouteFrame>;
}
