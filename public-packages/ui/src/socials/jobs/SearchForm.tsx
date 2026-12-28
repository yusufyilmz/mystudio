"use client";

import { useId, useState } from "react";

import { Button } from "../../actions/button";
import { Checkbox } from "../../forms/checkbox";
import { Input } from "../../forms/input";
import { Label } from "../../forms/label";
import { SelectField, SelectItem } from "../../forms/select";
import { useUiText } from "../../layout/locale";
import type { JobActions, Search } from "./types";

const textFields = [
  "country",
  "currency",
  "excludedCompanies",
  "excludedKeywords",
  "keywords",
  "location",
  "preferredCompanies",
  "title",
] as const;

const options = {
  employment: ["full-time", "contract", "freelance"],
  experience: ["mid", "senior", "staff", "lead", "principal"],
  workplace: ["remote", "hybrid", "onsite"],
} as const;

const salaryFields = ["maximum", "minimum"] as const;
type SearchFormProps = { search?: Search; actions: JobActions; busy: boolean };

export function SearchForm({ search, actions, busy }: SearchFormProps) {
  const uiText = useUiText("searchForm");

  const [open, setOpen] = useState(false);
  const id = useId();
  const filters = search?.filters;
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)} open={open}>
      <summary>
        {search
          ? `${search.name} · ${search.enabled ? uiText("enabled") : uiText("paused")}`
          : uiText("createSavedSearch")}
      </summary>
      <form
        className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const saved = await actions.onSaveSearch(search?.id, form);
          if (saved) setOpen(false);
        }}
      >
        <Label>
          {uiText("searchName")}
          <Input defaultValue={search?.name} maxLength={100} name="name" required />
        </Label>
        {textFields.map((name) => {
          return (
            <Label key={name}>
              {uiText(name)}
              <Input
                defaultValue={filters?.[name] ?? (name === "country" ? "gb" : "")}
                maxLength={name === "country" ? 2 : name === "currency" ? 3 : 120}
                name={name}
                required={name === "title" || name === "country"}
              />
            </Label>
          );
        })}
        {Object.entries(options).map(([name, values]) => (
          <SelectField
            defaultValue={filters?.[name as keyof typeof options]}
            emptyLabel={uiText("any")}
            key={name}
            label={uiText(name)}
            labelClassName="capitalize"
            name={name}
          >
            {values.map((value) => (
              <SelectItem key={value} value={value}>
                {uiText(value)}
              </SelectItem>
            ))}
          </SelectField>
        ))}
        {salaryFields.map((name) => (
          <Label key={name}>
            {uiText(name)}
            <Input
              defaultValue={filters?.[name] ?? ""}
              max={100_000_000}
              min={0}
              name={name}
              type="number"
            />
          </Label>
        ))}
        <Label>
          {uiText("postedWithinDaysAny")}
          <Input
            defaultValue={filters?.postedDays ?? 0}
            max={30}
            min={0}
            name="postedDays"
            type="number"
          />
        </Label>
        <SelectField
          defaultValue={String(search?.hours ?? 12)}
          label={uiText("scanSchedule")}
          name="hours"
        >
          {[3, 6, 12, 24].map((hours) => (
            <SelectItem key={hours} value={String(hours)}>
              {uiText("every")} {hours} {uiText("hours")}
            </SelectItem>
          ))}
        </SelectField>
        <Label>
          {uiText("alertThreshold")}
          <Input
            defaultValue={search?.threshold ?? 85}
            max={100}
            min={0}
            name="threshold"
            required
            type="number"
          />
        </Label>
        <div className="flex flex-wrap items-center gap-2">
          <Checkbox
            defaultChecked={filters?.sponsorship}
            id={`${id}-sponsorship`}
            name="sponsorship"
          />
          <Label htmlFor={`${id}-sponsorship`}>{uiText("requireVisaSponsorship")}</Label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Checkbox defaultChecked={search?.enabled} id={`${id}-enabled`} name="enabled" />
          <Label htmlFor={`${id}-enabled`}>{uiText("enableScheduledDiscoveryAi")}</Label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={busy} type="submit">
            {uiText("saveSearch")}
          </Button>
          {search && (
            <Button
              disabled={busy}
              onClick={() => actions.onDeleteSearch(search.id)}
              variant="outline"
            >
              {uiText("deleteSearch")}
            </Button>
          )}
        </div>
      </form>
    </details>
  );
}
