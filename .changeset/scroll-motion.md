---
"@mystudio/ui": major
---

Replace `Unveil` with `ScrollMotion` from `@mystudio/ui/scroll-motion`. Use `variant="sweep"` for the previous default or `variant="reveal"` for a rise. Replace `parallax` with `variant="parallax"`. Combine effects with `variant={["staggered", "sweep", "parallax"]}`. Stagger direct children automatically or supply an item index.

Move the individual scroll controls on `Background` and `SectionBackground` into `foreground`. The `pointerCircle` and `celebration` effects stay within the local background. Import `ForegroundOptions` from `@mystudio/ui/background` or `@mystudio/ui/page-shell`.

On `PageLayout`, `PageFrame`, `Background` and `SectionBackground`, use `foreground={{ scrollProgress: true, scrollButton: sectionIds, scrollToTop: true }}`. With both buttons enabled, the next button returns to the top on the last section. Use standalone controls for custom button options. Both `PageLayout` and `Background` take `scrollVariant` with the same choices as `ScrollMotion`. Replace `<Background reveal parallax>` with `<Background scrollVariant={["reveal", "parallax"]}>`. The same change applies to `SectionBackground`. For one effect use `scrollVariant="reveal"` or `scrollVariant="parallax"`.

`Timeline` staggers direct `TimelineItem` children and `Steps` staggers read-only content by default. This also applies to the matching `ItemCollections` renderers. Markers and navigation buttons stay still. Set `scrollVariant={false}` to opt out. Scroll processes retain the selected step when items move. Progress bars stay within bounds during overscroll.
