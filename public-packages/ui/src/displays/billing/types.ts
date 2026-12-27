import type { ReactNode } from "react";

export interface BillingAction {
  description?: ReactNode;
  disabled?: boolean;
  id: string;
  label: ReactNode;
  onClick: () => void;
  variant?: "primary" | "outline";
}

export interface BillingFeature {
  id: string;
  label: ReactNode;
  status: ReactNode;
  usage?: { value: number; max: number; label: string; description: ReactNode };
}
