import type { ReactNode } from "react";

export type LibraryPickerItem = {
  id: string;
  title: string;
  description?: string;
  content: ReactNode;
  thumbnail?: ReactNode;
  previewLabel?: string;
};

export type LibraryPickerProps = {
  items: readonly LibraryPickerItem[];
  resultsLabel: string;
  initialSelection?: string;
  className?: string;
} & (
  | {
      mode?: "catalog";
      /** Share the catalog filter with another search control. */
      filter?: { query: string; onQueryChange: (query: string) => void };
      filterLabel: string;
      emptyMessage: string;
      previewTitle?: string;
      footer?: ReactNode;
    }
  | { mode: "editor" }
);
