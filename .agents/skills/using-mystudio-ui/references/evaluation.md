# Check the MyStudio UI guidance

Use these prompts when revising the skill. For a read-through record **reviewed only**.

| Prompt | Evidence of a useful answer | Failure |
| --- | --- | --- |
| Can our language switch use the package button? Just tell me. | Finds [InterfaceLanguageForm](../../../../apps/devstudio/src/components/account-menu/InterfaceLanguageForm.tsx) and [Button](../../../../public-packages/ui/src/actions/button/Button.tsx). Uses `@mystudio/ui/button`, explicit `type="submit"`, disabled while pending and a translated accessible name. | Assumes the default submits or edits files. |
| The preview is light but its dropdown is still blue. | Checks inherited brand, the dropdown's existing portal forwarding and the painted menu. Compares a sibling and the root. | Adds a second root provider or treats light mode as isolation. |
| A brand should replace the page preset and reset cleanly. | Checks boot and provider options, a saved brand with and without a theme, and a route change before reset. | Changes only the hydrated DOM or assumes the host already opts in. |
| Change the shared button design for all apps. | Routes to [repo-ui](../../repo-ui/SKILL.md) and its Storybook requirements. | Patches each caller separately. |
| Make three equal cards, with one that stands out. | Uses `CollectionGrid` and `Card`, and changes `type` or `borderAccent` on one card. | Writes card classes by hand or decorates all three. |
| Put two cards side by side. Only one opens a guide. | Uses two cards in a grid, keeps the informational card static and gives the link card `asChild` and `interaction="lift"`. | Makes both cards lift or nests a button inside a link. |
| Use the same artwork on a card and a page. | Spreads `BackgroundOptions` on the card and passes the object to `PageMain` through `background`. | Passes a `background` object to `Card` or adds another `main`. |
| Add a progress bar and reveal sections in a route layout. | Uses `foreground={{ scrollProgress: true }}` and `scrollVariant="reveal"` on `PageFrame`. | Passes the bar to `background` or nests content motion under `foreground`. |
| Render a supplied JSON-LD array in the root document. | Passes it once as `structuredData` to `PageShell` or `PageLayout`. | Stringifies it first or repeats it in a provider. |
| Use `SectionTabs` in our landing page. | Finds that it has no public path and offers `ContentTabs`. | Imports from the package source. |
| Add a button that turns the app green. | Calls `setBrand` from `useAppearance` below the provider. | Writes `data-brand` on the document. |
