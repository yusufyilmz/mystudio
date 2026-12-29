"use client";

import { Button } from "@mystudio/ui/button";
import { useUiText } from "@mystudio/ui/locale";
import { PageState } from "@mystudio/ui/page-state";

export default function ErrorPage({ reset, retry }: { reset: () => void; retry?: () => void }) {
  const text = useUiText("activityPanel");
  return (
    <PageState
      actions={
        <Button onClick={retry ?? reset} size="lg" type="button">
          {text("tryAgain")}
        </Button>
      }
      variant="load-error"
    />
  );
}
