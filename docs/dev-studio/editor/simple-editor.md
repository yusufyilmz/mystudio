# Simple editor

## When to read

Use this guide when changing the opt-in editor, its entry point or its save behavior. See the [trial and release checks](#trial-and-release-checks) before changing the default.

## What it is

The simple editor lets an owner change a page by clicking what they see, on one screen. The page sits between a section list and a short panel. It is a trial and is off by default.

Add `?editor=simple` to a page address in Studio to open it. Without it, the detailed editor opens as before. To see it without an account, open the [simple editor story](http://localhost:6006/?path=/story/studio-pageforge-page-builder--simple-editor-view).

|                 | Simple editor                   | Detailed editor                            |
| --------------- | ------------------------------- | ------------------------------------------ |
| Text and photos | Click them on the page          | Fields in a side panel                     |
| Sections        | Changes go straight to the page | Edited apart, then confirmed or cancelled  |
| Undo            | One history                     | A separate history while a section is open |
| Saving          | Automatic after the first save  | Save design button                         |
| Other settings  | Under More options              | In the page dock                           |

## Where the code is

Editor paths start at [`packages/pageforge/src/editor/page-builder`](../../../packages/pageforge/src/editor/page-builder).

| Part | Source |
| --- | --- |
| Switch in the page address | [`page.tsx`](../../../apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/page.tsx) passes `simpleEditor` |
| State, undo and saving for both editors | [`PageBuilder.tsx`](../../../packages/pageforge/src/editor/page-builder/PageBuilder.tsx) |
| Differences between the two editors | `editorMode` in [`opened-section.ts`](../../../packages/pageforge/src/editor/page-builder/opened-section.ts) |
| Section list and short panel | [`SimpleEditor.tsx`](../../../packages/pageforge/src/editor/page-builder/SimpleEditor.tsx), `SimpleSections.tsx`, `SimpleSectionPanel.tsx` |
| Add section window with large previews | [`ReadySections.tsx`](../../../packages/pageforge/src/editor/page-builder/ReadySections.tsx), rows from [`ready-sections.ts`](../../../packages/pageforge/src/catalog/sections/ready-sections.ts) |
| Finding the text and photos on the page | [`inline-editing.ts`](../../../packages/pageforge/src/editor/page-builder/inline-editing.ts) |
| Opening the text box or photo picker | [`useInlineEditing.tsx`](../../../packages/pageforge/src/editor/page-builder/useInlineEditing.tsx) |
| Which fields can change, with limits and commands | [`copy-fields.ts`](../../../packages/pageforge/src/document/sections/copy-fields.ts), [`image-fields.ts`](../../../packages/pageforge/src/document/sections/image-fields.ts) |
| Automatic saving | [`useAutosave.ts`](../../../packages/pageforge/src/editor/page-builder/useAutosave.ts) |

## How it behaves

**Clicking text or a photo.** The renderer knows nothing about editing. After each render the editor compares the visible text and image addresses with the section's fields, then marks the matches. A click or Enter opens a small box for that field. The change runs as a section command, so it is validated and is one undo step.

**Adding a section.** Add section shows finished rows from the restaurant, portfolio and services starters. The page renderer draws them at reading size in the site's own theme and photos, so the owner gets exactly what they see. The row goes below the selected section, or last, as one undo step. Buttons point to the page's form, or to the home page when it has none. Photo rows need at least one photo on the site. All sections and templates opens the full catalog. The sample text is English in both languages.

**Saving.** A draft saves two seconds after the last change. Autosave waits when:

- the page design has never been saved, because the owner makes the first save
- a value is unfinished, a recovery copy is waiting, or another version was found
- the last try failed, until the owner changes something again

Every save sends the current revision. A newer version opens the conflict dialog and nothing is overwritten. Saving never publishes.

## Rules to keep

- Keep the renderer free of editor code. `pnpm check:imports` checks this.
- Text from a collection entry cannot be edited on the page. Older section formats have no fields to click either.
- Tabs, summaries and controls that open something keep their own click.
- When you add a text or photo field to a section, add it to `copy-fields.ts` or `image-fields.ts`. Otherwise it cannot be clicked.
- Keep every detailed setting reachable through More options.
- Offer only finished starters on the simple Create site screen. A starter is finished when it has a look and a design for every page (`pageForgeFinishedStarters`). The detailed gallery keeps all starters.
- Write interface text in English and Turkish.

## Trial and release checks

The simple editor is opt-in. Before making it the default, test paste, save, reload and mobile editing using the [Page Builder checks](../../testing/manual-testing.md#pageforge-page-builder). Record results on the [usability task](https://app.notion.com/p/44031f7bdb5681118cc6e87406ca9eaa). See [product decisions](https://app.notion.com/p/44531f7bdb5681ae968fe3d8ede38157) for the trial goals and open questions, and [placement rules](../../conventions.md#pageforge) for new code.
