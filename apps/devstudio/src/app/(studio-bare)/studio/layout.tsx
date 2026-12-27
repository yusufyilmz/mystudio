import { RouteFrame } from "@/components/layout/RouteFrame";

export default function BareStudioLayout({ children }: { children: React.ReactNode }) {
  return <RouteFrame>{children}</RouteFrame>;
}
