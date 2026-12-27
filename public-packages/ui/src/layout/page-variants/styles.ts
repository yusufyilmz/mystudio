export const viewStateStyles = {
  actions:
    "flex min-w-0 max-w-full flex-wrap gap-xs [&>*]:max-w-full [&>*]:whitespace-normal [&>*]:wrap-anywhere",
  card: "gap-md wrap-anywhere",
  centered: "max-w-lg items-center text-center",
  icon: "grid size-12 shrink-0 place-items-center rounded-xl border border-border/60 [&_svg]:size-6",
  inline: "@lg:flex-row @lg:items-center",
  layout: {
    inline: "@container",
    page: "flex-auto px-sm py-md",
    panel: "mx-auto max-w-lg",
    stack: "items-start",
    standalone: "min-h-dvh px-4 py-xl",
  },
  shell: "grid w-full min-w-0 place-items-center",
  stacked: "items-start text-start",
  tone: {
    error: "bg-destructive/10 text-destructive",
    neutral: "bg-primary/10 text-primary",
    warning: "bg-warning/10 text-foreground",
  },
} as const;

export function isLocalLayout(layout: keyof typeof viewStateStyles.layout) {
  return layout !== "page" && layout !== "standalone";
}
