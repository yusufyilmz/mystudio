// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Spinner } from "../../feedback/spinner";
import { Pagination } from "../../navigation/pagination";
import { SchedulingTimeWindow } from "../../planning/availability-schedule/SchedulingTimeWindow";
import { AppearanceOptions } from "../../theme/appearance/appearance-options/AppearanceOptions";
import { LocaleProvider } from "./LocaleProvider";
import { UiText } from "./UiText";

const labels = {
  clearSearch: "Aramayı temizle",
  empty: "Ayar bulunamadı.",
  names: { brand: "Marka paleti", Color: "Renk", "mode.light": "açık", radius: "İnce köşeler" },
  reset: "Görünümü sıfırla",
  search: "Görünümde ara",
};
const search = (name: string, value: string) =>
  fireEvent.change(screen.getByRole("searchbox", { name }), { target: { value } });

describe("LocaleProvider", () => {
  afterEach(cleanup);

  it("translates shared control labels and keeps overrides and English defaults", () => {
    const controls = (
      <>
        <Spinner />
        <Pagination nextLabel="Host next" page={2} pageCount={3} viewport="narrow" />
      </>
    );
    const { rerender } = render(
      <LocaleProvider
        locale="tr"
        messages={{
          ui: {
            eventCalendar: { previous: "Önceki tarih" },
            pagination: {
              next: "Sonraki",
              previous: "Önceki",
              summary: "Sayfa {current} / {count}",
            },
          },
        }}
      >
        {controls}
      </LocaleProvider>,
    );
    expect(screen.getByText("Sayfa 2 / 3")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Önceki" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Host next" })).toBeTruthy();
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();

    rerender(controls);
    expect(screen.getByText("Page 2 of 3")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
  });

  it("localizes built-in labels and preserves a host's explicit values", () => {
    render(
      <LocaleProvider
        locale="tr"
        messages={{
          ui: { schedulingTimeWindow: { separatorLabel: "ila", startLabel: "Başlangıç" } },
        }}
      >
        <SchedulingTimeWindow endTime="17:00" startTime="09:00" />
        <SchedulingTimeWindow endTime="18:00" separatorLabel="Host separator" startTime="10:00" />
        <span>
          <UiText group="card" message="loading" />
        </span>
        <span>
          <UiText english="Custom fallback" group="host" message="custom" />
        </span>
      </LocaleProvider>,
    );

    expect(screen.getByText("ila")).toBeTruthy();
    expect(screen.getByText("Host separator")).toBeTruthy();
    expect(screen.getAllByLabelText("Başlangıç")).toHaveLength(2);
    expect(screen.getByText("Loading")).toBeTruthy();
    expect(screen.getByText("Custom fallback")).toBeTruthy();
  });

  it("shows and announces the host's text and matches it when searching", () => {
    render(
      <LocaleProvider locale="tr" messages={{ appearance: labels }}>
        <AppearanceOptions />
      </LocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Görünümü sıfırla" })).toBeTruthy();

    search("Görünümde ara", "ince köşeler");
    expect(screen.getByRole("group", { name: "İnce köşeler" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Aramayı temizle" })).toBeTruthy();

    search("Görünümde ara", "zzzz");
    expect(screen.getByRole("status").textContent).toBe("Ayar bulunamadı.");
  });

  it("uses English for missing labels and updates the panel when the locale changes", () => {
    const { rerender } = render(
      <LocaleProvider locale="tr" messages={{ appearance: { search: labels.search } }}>
        <AppearanceOptions />
      </LocaleProvider>,
    );
    expect(screen.getByRole("searchbox", { name: labels.search })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reset appearance" })).toBeTruthy();
    rerender(
      <LocaleProvider locale="en">
        <AppearanceOptions />
      </LocaleProvider>,
    );
    expect(screen.getByRole("searchbox", { name: "Search appearance" })).toBeTruthy();
  });
});
