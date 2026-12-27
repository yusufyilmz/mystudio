"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

import { Search, X } from "lucide-react";

import { Button } from "../../actions/button";
import { SearchBar } from "../../navigation/search-bar";
import { cn } from "../../styles/cn";
import { useUiText } from "../locale";
import type { HeaderProps } from "./Header";

export function HeaderSearch({
  labels: labelsProp,
  onSearch,
}: {
  labels?: HeaderProps["searchLabels"];
  onSearch: NonNullable<HeaderProps["onSearch"]>;
}) {
  const uiText = useUiText("headerSearch");
  const labels = {
    close: labelsProp?.close ?? uiText("close", "Close search"),
    search: labelsProp?.search ?? uiText("search", "Search"),
  };
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const fieldId = useId();
  useLayoutEffect(() => {
    if (open) field.current?.focus({ preventScroll: true });
  }, [open]);

  function closeSearch() {
    trigger.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  return (
    <div
      className={cn(
        "flex min-w-0 items-center justify-end",
        open ? "max-w-sm flex-1 gap-s @max-2xl/header:max-w-none" : "shrink-0",
      )}
      data-search-open={open || undefined}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          event.stopPropagation();
          closeSearch();
        }
      }}
    >
      <form
        aria-hidden={!open}
        className={cn(
          "min-w-0 transition-[width,opacity] duration-[calc(var(--transition-medium)*var(--motion-scale,1))] ease-(--ease-out-expo)",
          open ? "w-full opacity-100" : "w-0 opacity-0",
        )}
        id={fieldId}
        inert={!open}
        onSubmit={(event) => {
          event.preventDefault();
          if (open && field.current) onSearch(field.current.value);
        }}
      >
        <SearchBar
          aria-label={labels.search}
          enterKeyHint="search"
          placeholder={labels.search}
          ref={field}
        />
      </form>
      <Button
        aria-controls={fieldId}
        aria-expanded={open}
        onClick={() => (open ? closeSearch() : setOpen(true))}
        onMouseDown={(event) => event.preventDefault()}
        ref={trigger}
        size="icon-lg"
        tooltip={open ? labels.close : labels.search}
        variant="ghost"
      >
        {open ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
      </Button>
    </div>
  );
}
