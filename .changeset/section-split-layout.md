---
"@mystudio/ui": major
---

Replace `SplitLayout` with `SectionSplitLayout` from `@mystudio/ui/split-layout`. Pass `label` for the heading and `items` for the cards in place of `aside` and children. Use `sectionId` for an optional anchor. The three layout values are unchanged.

In side-by-side sections, the heading takes 35% of the available column space and the content takes 65%. The same proportions apply to Education, Skills, Experience, Projects and FAQs. Narrow screens still stack the heading above the content.
