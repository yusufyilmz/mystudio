"use client";

import {
  lazy,
  Suspense,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import type { Locale } from "@internal/config/i18n";

import { LibrarySearchContext } from "@/components/layout/library-search-context";

const LibraryPreviews = lazy(() => import("./LibraryPreviews"));

export function LibraryPreviewSlot({
  initialQuery = "",
  locale,
}: {
  initialQuery?: string;
  locale: Locale;
}) {
  const search = useContext(LibrarySearchContext);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const placeholder = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(Boolean(initialQuery));
  useImperativeHandle(
    search,
    () => (value) => {
      setQuery(value.trim());
      setReady(true);
      results.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ behavior: "instant", block: "start" });
    },
    [],
  );
  useEffect(() => {
    if (ready) return;
    const node = placeholder.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setReady(true);
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);
  const pending = <div aria-hidden="true" className="min-h-180" ref={placeholder} />;
  return (
    <div className="scroll-mt-24" ref={results} tabIndex={-1}>
      {ready ? (
        <Suspense fallback={pending}>
          <LibraryPreviews
            filter={{ onQueryChange: setQuery, query }}
            locale={locale}
            results={results}
          />
        </Suspense>
      ) : (
        pending
      )}
    </div>
  );
}
