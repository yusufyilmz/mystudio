"use client";

import { Search } from "lucide-react";

import { Button } from "../../actions/button";
import { Input } from "../../forms/input";
import { FloatingPanel } from "../../overlays/floating-panel";
import { useUiText } from "../locale";
import type { PageHeaderSearchForm } from "./types";

export function HeaderSearchForm({
  action,
  defaultValue,
  maxLength,
  name = "q",
}: PageHeaderSearchForm) {
  const uiText = useUiText("headerSearch");
  const searchLabel = uiText("search");

  return (
    <FloatingPanel
      align="end"
      aria-label={searchLabel}
      className="w-80 max-w-[calc(100vw-1.5rem)]"
      collisionPadding={12}
      mode="popover"
      sideOffset={8}
      trigger={
        <Button aria-label={searchLabel} size="icon-lg" variant="ghost">
          <Search aria-hidden="true" />
        </Button>
      }
    >
      <search aria-label={searchLabel}>
        <form action={action} className="grid gap-s" method="get">
          <Input
            defaultValue={defaultValue}
            label={uiText("field", searchLabel)}
            maxLength={maxLength}
            name={name}
            type="search"
          />
          <Button className="justify-self-end" size="sm" type="submit">
            {searchLabel}
          </Button>
        </form>
      </search>
    </FloatingPanel>
  );
}
