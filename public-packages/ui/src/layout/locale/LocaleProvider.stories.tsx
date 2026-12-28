import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Spinner } from "../../feedback/spinner";
import { Pagination } from "../../navigation/pagination";
import { SchedulingTimeWindow } from "../../planning/availability-schedule/SchedulingTimeWindow";
import { AppearanceOptions } from "../../theme/appearance/appearance-options/AppearanceOptions";
import type { AppearanceLabels } from "../../theme/appearance/appearance-text";
import { LocaleProvider } from "./LocaleProvider";

const turkish: AppearanceLabels = {
  categories: "Görünüm kategorileri",
  clearSearch: "Aramayı temizle",
  colorMode: "Renk modu",
  defaultOption: "Varsayılan",
  empty: "Ayar bulunamadı.",
  names: {
    Color: "Renk",
    Effects: "Efektler",
    Font: "Yazı tipi",
    Motion: "Hareket",
    "mode.dark": "koyu",
    "mode.light": "açık",
    "mode.system": "sistem",
    "portfolio-theme": "Portfolyo teması",
    Size: "Boyut",
    Surface: "Yüzey",
    Theme: "Tema",
    theme: "Arayüz teması",
  },
  pageDefault: "Sayfa varsayılanı",
  reset: "Görünümü sıfırla",
  search: "Görünümde ara",
  searchPlaceholder: "Ayarlarda ara…",
};

const meta = {
  component: LocaleProvider,
  parameters: { layout: "padded" },
  render: (args) => (
    <LocaleProvider {...args}>
      <AppearanceOptions />
    </LocaleProvider>
  ),
  tags: ["autodocs"],
  title: "UI/Layout/Locale/Locale Provider",
} satisfies Meta<typeof LocaleProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { children: null, locale: "en" } };

export const Turkish: Story = {
  args: { children: null, locale: "tr", messages: { appearance: turkish } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Görünümü sıfırla" })).toBeVisible();
  },
};

export const SharedControls: Story = {
  args: {
    children: null,
    locale: "tr",
    messages: {
      ui: {
        pagination: {
          next: "Sonraki",
          previous: "Önceki",
          summary: "Sayfa {current} / {count}",
        },
        schedulingTimeWindow: { separatorLabel: "ila", startLabel: "Başlangıç" },
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Sayfa 2 / 3")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Sonraki" })).toBeVisible();
    await expect(canvas.getByRole("status", { name: "Loading" })).toBeVisible();
    await expect(canvas.getByLabelText("Başlangıç")).toBeVisible();
    await expect(canvas.getByText("ila")).toBeVisible();
  },
  render: (args) => (
    <LocaleProvider {...args}>
      <div className="grid justify-items-center gap-md">
        <Pagination page={2} pageCount={3} viewport="narrow" />
        <SchedulingTimeWindow endTime="17:00" startTime="09:00" />
        <Spinner />
      </div>
    </LocaleProvider>
  ),
};

export const Variants: Story = {
  args: { children: null, locale: "en" },
  render: () => (
    <div className="grid gap-lg">
      <LocaleProvider locale="tr" messages={{ appearance: turkish }}>
        <AppearanceOptions />
      </LocaleProvider>
      <LocaleProvider locale="en">
        <AppearanceOptions />
      </LocaleProvider>
    </div>
  ),
};
