---
"@mystudio/ui": major
"@mystudio/devtools": patch
---

PageHeading now uses one responsive homepage style. Remove `role` and `PageHeadingRole`. For app pages and smaller headings, use SectionHeading with an `id` and the appropriate `level`. For a header without a title, omit `heading`. PageBanner uses PageHeading in both layouts. Remove `headerProps.role` and pass any PageHeading options through `headerProps`. Supply `heading.accent` for a gradient second line or `phrases` for rotating text with localized pause and play controls. HeroBlock now uses PageHeading for all layouts. The shared UI guide documents the new default.
