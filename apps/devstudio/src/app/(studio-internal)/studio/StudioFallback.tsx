"use client";
import { useMessages } from "@internal/config/i18n/react";

import { StudioLoading } from "@/components/states/StudioLoading";
export default function Loading() {
  return <StudioLoading label={useMessages().studio.shell.loading} />;
}
