"use client";

import Link from "next/link";

import { Button } from "@mystudio/ui/button";
import { useLocale, useUiText } from "@mystudio/ui/locale";
import { PageState } from "@mystudio/ui/page-state";

export default function NotFound() {
  const locale = useLocale();
  const text = useUiText("pageState");
  return (
    <PageState
      actions={
        <Button href={locale === "tr" ? "/tr" : "/"} linkAs={Link} size="lg">
          {text("goHome")}
        </Button>
      }
      variant="not-found"
    />
  );
}
