---
"@mystudio/ui": minor
---

Add `SectionWithHeading` to `@mystudio/ui/sections/core`. Pass frame options directly and use `headingProps` for the title, description, actions and heading layout. The heading defaults to level 2 and labels the section automatically. Use `headingProps={{ title, sticky: true }}` to keep the heading visible above scrolling content on wider screens. Existing `PortfolioSection` imports still work.

Use `width="landing"` on a frame for the responsive landing page width. Pass only `cards` to `FeatureBlock` inside an existing section to avoid a second heading.

Keep portfolio headings from Experience through Languages visible on wider screens and place dividers only between sections, inside the existing page spacing.
