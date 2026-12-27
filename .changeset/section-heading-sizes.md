---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

Replace `SectionHeadingVariant` with `SectionHeadingSize` and `variant` with `size` on SectionHeading. Use `sm` for compact headings, `md` (default) for standard and theme-accent headings, and `lg` for display, library and landing headings. Pass `accent` and `stat` directly. Use `layout="split"` on SectionHeading for a side-by-side description.

Replace `SectionHeader` and its import with `SectionHeading` from `@mystudio/ui/section-heading`. Move the former `layout` value to `actionLayout` (stacked, inline or compact). For types, use `SectionHeadingProps` and `SectionHeadingProps["actionLayout"]`.

Rename `headingVariant` to `headingSize` on PageState and ViewState. Update selectors to use `data-heading-size`. The shared UI guide covers the new sizes.

Use `<SectionHeading sticky />` to keep a heading beside scrolling content from 48rem up. SectionSplitLayout uses this behavior for `stickyHeader`.
