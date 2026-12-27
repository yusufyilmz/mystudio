"use client";

import "./appearance-options.css";

import { type LucideIcon, RotateCcw } from "lucide-react";

import { Button } from "../../../actions/button";
import { SearchBar } from "../../../navigation/search-bar";
import { useAppearanceText } from "../appearance-text";
import { type CategoryTab, categoryName } from "./categories";

/** Search, reset and, when the panel is tabbed, the category tabs. */
export function AppearanceToolbar({
  search,
  onSearch,
  onReset,
  tabs,
  selected,
  onSelect,
  builder,
  categoryLabel,
}: {
  search: string;
  onSearch: (search: string) => void;
  onReset?: () => void;
  /** Leave out when the categories scroll instead. */
  tabs?: readonly (readonly [CategoryTab, LucideIcon])[];
  selected?: CategoryTab;
  onSelect: (tab: CategoryTab) => void;
  builder: boolean;
  categoryLabel: string;
}) {
  const text = useAppearanceText();
  return (
    <div className="appearance-tools">
      <div className="flex min-w-0 items-center gap-s">
        <SearchBar
          aria-label={text.search}
          clearLabel={text.clearSearch}
          inputClassName="rounded-md bg-transparent shadow-sm"
          onChange={(event) => onSearch(event.currentTarget.value)}
          onClear={() => onSearch("")}
          placeholder={text.searchPlaceholder}
          value={search}
        />
        {onReset && (
          <Button
            onClick={onReset}
            size="icon-lg"
            tooltip={text.reset}
            type="button"
            variant="neutral"
          >
            <RotateCcw aria-hidden />
          </Button>
        )}
      </div>
      {tabs && (
        <fieldset
          aria-label={categoryLabel}
          className="appearance-categories"
          data-slot="appearance-categories"
        >
          {tabs.map(([label, Icon]) => (
            <Button
              aria-pressed={selected === label}
              key={label}
              onClick={() => onSelect(label)}
              type="button"
              variant="unstyled"
            >
              <Icon aria-hidden="true" size={15} />
              {categoryName(label, builder, text)}
            </Button>
          ))}
        </fieldset>
      )}
    </div>
  );
}
