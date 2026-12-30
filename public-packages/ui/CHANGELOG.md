# @mystudio/ui

## 7.1.1

### Patch Changes

- ece1bfd: Give the shared header a translucent navy surface in dark mode, with a 16px blur, a subtle border, and a diffused shadow in both modes.

## 7.1.0

### Minor Changes

- 0c1e762: Align Card borders, heading spacing, body typography, glass and gradient treatments with the design library.
  
  Use `<Card type="glass" />` for a flat blur and `<Card type="liquid-glass" />` for the lens. Switch slotted cards and cards that previously repeated `surface="glass"` to `type="liquid-glass"` to keep the lens.

### Patch Changes

- df957eb: Add `--json` and `--ai` output shortcuts to Devtools and use the shorter flags in shared agent guidance. Use `--pretty` for the workspace check scripts.

## 7.0.0

### Major Changes

- 399c9f0: Remove `PageHeader.searchForm` and the `PageHeaderSearchForm` type. Pass `onSearch` to show the shared search control and handle the submitted query in the app.

## 6.2.1

### Patch Changes

- 0084644: Improve Royal Indigo Light footer contrast and keep the compact profile menu trigger and avatar at consistent sizes when text scaling changes.

## 6.2.0

### Minor Changes

- dbe7abb: Add offline DTCG export, validation, comparison and generation commands. Provide the generated effect recipe index through the UI motion entry point.

## 6.1.0

### Minor Changes

- 6dcc0b7: Add responsive inline groups and native GET search to PageHeader. Add a themed footer surface that uses the current palette's footer colors. Document how host apps can use these options and keep routes, copy and persistence in the app.
- 6dcc0b7: Centralize built-in English UI messages and expose the catalog through the locale export. Shared controls use the host's LocaleProvider messages with English defaults. Explicit props and custom fallback strings continue to work.

### Patch Changes

- 5b16a9b: Allow TypeScript projects without JSX enabled to use the theme appearance utilities.
- 6dcc0b7: Respect theme scopes across nested previews and detached controls, restore document theme defaults on reset, and honor motion and pointer preferences in shared recipes and components.
  
  Align chat and folder elevation with the shared recipes and release the closed tooltip layer so activity panels respond to Escape.
- 5b16a9b: Sandbox map and video embeds. Keep informational Biome security diagnostics separate from warnings, including in strict scans.
- 6dcc0b7: Respect scoped pattern, glow, tilt and motion settings across backgrounds, cards and decorative loops. Allow inherited marquee speed and keep items reachable when motion is disabled. Restore semantic colors for warning banners, primary links and portfolio details, and provide font fallbacks when Geist is absent.

## 6.0.3

### Patch Changes

- 3325be0: Use the shared sans-serif font for landing CTA actions while respecting their theme colors.

## 6.0.2

### Patch Changes

- d9a8d93: Restore the primary Button's Aurora colors and use the primary foreground color on landing buttons. Keep the luminous Background glow visible by default and let liquid-glass Cards use their selected shadow.

## 6.0.1

### Patch Changes

- Remove stray text below PageFrame and synchronize the ScrollProcess orbit and scroll position when a host changes its controlled step.

## 6.0.0

### Major Changes

- ec92947: Remove `@mystudio/ui/chat-context-badge`. Pass a `Tag` from `@mystudio/ui/tag` to the composer’s `badge` slot. Use `AssistantGlyph` inside the tag label to keep the assistant mark.
- 7bbbfcd: Replace `AlertDialog` from `@mystudio/ui/alert-dialog` with `<Dialog variant="alert">` from `@mystudio/ui/dialog`. Use `DialogTrigger`, `DialogContent` and `DialogContentProps`. Omit the old `size="default"` or use `size="md"`. Small alerts still use `size="sm"`.
  
  Pass buttons in the `actions` prop of `DialogContent`. Use `DialogCancel` for Cancel and `DialogClose` for confirmation. Cancel gets initial focus and outside clicks leave the alert open.
  
  The shared UI guide now documents the alert variant.
- 7bbbfcd: Header and PageHeader replace the `search` slot with optional `onSearch(query)`. Pass a handler to show a search icon before the actions. The icon opens the shared SearchBar and Enter submits the query. Use `searchLabels` to translate the search and close labels. Move custom search controls into `actions`.
  
  Open navigation menus stay above neighboring floating headers. Menu columns now fit the available panel width, and centered headers reserve room for the brand and actions.
  
  MobileMenu opens a full-height drawer from the left by default, including for the legacy `center` alignment. Use `align="end"` for a right-hand drawer. Selecting a link closes the drawer.
  
  PageHeader shows the drawer trigger below 768px. From 768px up, it closes any open drawer and shows the links inline.
  
  Header and PageHeader keep navigation centered when search is available. Set Header’s `navigationPosition` or PageHeader’s `navigation.position` to `"left"` or `"right"` to place the links beside the brand or controls with a divider. On phones, PageHeader opens the drawer from the right when you choose `"right"`.
- 7bbbfcd: Use `BackgroundFill` for solid colour names and `BackgroundSurface` for finishes such as glass or metallic. The card and background entries export `Effect`, `BorderEffect`, `BackgroundLighting` and `BackgroundSurface` in place of `EffectComposition`, `SurfaceBorderEffect`, `SurfaceLighting` and `SurfaceMaterial`.
  
  For `Background` and `SectionBackground`, rename the colour prop from `surface` to `fill` and the finish from `material` to `surface`. Pass either a name or an object to `gradient`. The fill now uses `data-fill` and `data-layer="fill"`.
  
  Replace `<Card material="glass">` with `<Card surface="glass">` and omit `pattern` to remove a texture instead of passing `pattern="off"`. Card and Background share `BackgroundOptions`, including custom gradients, masks, artwork animation and `borderEffect`. A border or composition can be used on its own. Use `motion="float"` or `motion={{ type: "entrance", delay: 200 }}` on Card and Background. The delay replaces the separate Card `motionDelay` prop. Artwork still uses `animation`. With `asChild`, a decorated card applies the layers to the child element.
  
  Use `foreground={{ pointerCircle: true, celebration: { burst } }}` on `Card` to show a local ring and confetti. Both stay inside the card even with `allowOverflow`. Keep scroll controls on the background or page frame.
  
  In `CatalogItemCard`, rename `preview` to `media` and `zoomPreview` to `zoomMedia`. The embedded `CardContent` accepts `hoverMedia` to show another image on hover or keyboard focus. Selected cards use a gradient edge. The primary action uses glass and Preview uses an eye icon. Supply an action `icon` to show a compact button with its label in a tooltip.
  
  Replace `HoverOverlayCard` with `CardContent` from `@mystudio/ui/card`. Pass the images as `media` and `hoverMedia` with `layout="overlay"`, `tone="media"`, `overlay="gradient"` and the existing `href`.
  
  Replace Card’s `accent`, `accentSize` and `accentGradient` with `borderAccent="left"` or `borderAccent={{ position: "top", size: 3, gradient: "var(--primary)" }}`. Omit the prop to turn the stripe off. Card and Background can combine it with `borderEffect`.
  
  Replace `backdrop="accent"` on Card and RevealCard with `gradient="accent-glow"`. Omit the gradient for the former `backdrop="none"`. Background supports the same gradient.
  
  Use `borderEffect="beam"` and `hoverEffect="spotlight"` on Card or Background. Replace the former Card `shimmer` switch and both `spotlight` colours with these choices.
  
  Remove the `orbitIcon` prop from background settings. The `orbit-beam` effect draws the rings and beam without a centre icon.
  
  On `PageLayout` and `PageFrame`, replace `pointer={{ circle: true }}` with `foreground={{ pointerCircle: true }}`. Put `celebration` in the same `ForegroundOptions` object. Move the old top-level `surface` settings into `background`, renaming `material` to `surface`. For example, use `background={{ surface: "glass", lighting: "ambient" }}`. Fixed page backgrounds on these components, `PageShell` and `PageMain` take `BackgroundOptions`. Keep scroll controls in `foreground` and HTML props on the content.
  
  Set named defaults with `background={{ effect: "aurora", fill: "card" }}` on `ThemeProvider` or `ThemeScopeProvider`. Nested backgrounds inherit these choices and can override them individually.
  
  Folded Light now scales to the height of short cards and backgrounds so both planes stay visible.
  
  Card and Background restore the fading gradient edge on Gradient, Editorial and Studio Glass. Iridescent Accent keeps its silver edge unless you override `borderEffect`.
- ec92947: Use `Toolbar` from `@mystudio/ui/toolbar` for all three variants. Replace `EditorToolbar` with `<Toolbar variant="editor" ... />` and `PreviewToolbar` with `<Toolbar variant="preview" ... />`. Keep the other props. Existing custom toolbars default to `variant="default"`.
  
  The separate editor and preview toolbar imports have been removed. Import preview types and save statuses from `@mystudio/ui/toolbar`. Use `ToolbarEditorProps`, `ToolbarEditorSize` and `ToolbarPreviewProps` for variant types. Both variants use `data-slot="toolbar"` with `data-variant` set to the variant name.
  
  The default variant accepts `label` and `icon` on the left and `actions` for named icon buttons on the right. Supply `tabs` and `tabsLabel` for a second row. Set `separator` to show a line between the rows. The editor variant supports the same separator above its pages.
  
  The shared UI guide now documents the three variants and their controls.
- ec92947: Button now supports seven variants with medium-weight labels. Replace `subtle` with `outline` (including on BillingAction), and `neutral` or `text` with `ghost`. Replace `variant="unstyled"` with the `unstyled` flag on Button. Icon sizes default to ghost and use the new `primary-lighter` tint only on hover.
  
  Link buttons and the Link component share Paper’s fading accent as their underline. Button no longer accepts `appearance` or exports `ButtonAppearance`. Primary includes Signature shading and outline keeps its frosted border. Primary, secondary and outline change color on hover without requiring a motion preset. Remove Classic and Signature overrides, use `variant="glass"` for Glass, `effect="aurora"` for Aurora and `borderEffect="luminous"` for Luminous.
  
  Button’s `variant="glass"` and Card’s `type="glass"` share a translucent tint, a lit rim and a saturated backdrop blur. Use them over detailed images or gradients. In Chromium the lens follows each button or card as it resizes and bends the backdrop along the rounded edge.
  
  Button, Background and Card share four decorative borders. Replace `borderEffect="reflective"` with `borderEffect="gradient"` and `borderEffect="shimmer"` with `borderEffect="beam"`. Shine sweeps once and Luminous adds a rotating glow. Button still supports `effect="shimmer"` across its face. These borders stay visible with reduced motion.
  
  The desktop editor sidebar stops at the bottom of the workspace so it cannot cover actions below the editor.
- 7bbbfcd: Remove `@mystudio/ui/library-block` and its workflow types. Compose `Section`, `SectionHeading` and `Card` directly around your preview gallery.
- 7bbbfcd: Replace `Chip` from `@mystudio/ui/chip` with `Tag` from `@mystudio/ui/tag` and set `presentation="chip"`. The same selection, focus and removal props apply. Replace `ChipProps` with `Omit<TagProps, "presentation">` for props that callers supply.
  
  Badge and Tag share regular-weight text and compact sizing. Tag buttons no longer cast an inner shadow. A filter shows one focus outline, and tags with two actions keep separate keyboard focus for selection and removal.
  
  The shared UI guide now recommends this Tag presentation for selectable filters.
- 7bbbfcd: Replace `variant="default"` with `variant="primary"` and `size="default"` with `size="md"`, or omit both props. Primary uses medium-weight text and retains its fill at reduced opacity when disabled.
  
  Buttons and links now share `ButtonOptions`, including `effect` and the new `borderEffect`. Replace `motion` with `hoverEffect` and `ButtonMotion` with `ButtonHoverEffect`. Use `<Button unstyled>` for a fully custom layout. Import `ButtonSize` and `ButtonVariant` from `@mystudio/ui/button`.
  
  Replace `presentation="icon"` with a square size. Square controls default to ghost. Map `xs`, `sm`, the default size and `lg` to `icon-xs`, `icon-sm`, `icon-lg` and `icon-xl` respectively. Rename `size="icon"` to `size="icon-md"` for the same 32px square. Use `tooltip` on a button or link for a short hint on hover or focus. Square buttons and links use `tooltip` as their accessible name unless you provide `aria-label`. Supply at least one of the two.
- ec92947: PageHeader now takes one optional `navigation` object. Move `links` to `navigation.items`, `navigationLabel` to `navigation.label`, `navigationPosition` to `navigation.position`, and the trailing link to `navigation.action` with `href`, `label` and optional `linkAs`. Move the shared `linkAs` to each destination that needs the router. Move `menuGroups`, `menuLabel` and `closeLabel` to `navigation.mobile.groups`, `navigation.mobile.label` and `navigation.mobile.closeLabel`. Omit `navigation` for a brand-only header.
  
  Each item can be a direct link or a named group with links and an optional custom `panel`. PageHeader uses the links for the phone drawer and the current page. NavigationMenuItem also accepts `href` and `linkAs` for direct links.
  
  Replace `account` with `signedIn`, `signIn` and `profileMenu`. A signed-in header shows a circular photo from `profileMenu.imageSrc` or initials. Pass `theme` for header appearance controls. Pass `language` to PageHeader and PageFooter. Use `appearance` for a footer shortcut to theme settings. The highlighted action now joins the navigation as an underlined link with a trailing icon.
  
  Header links use medium weight and the current link uses semibold. Compact language selectors accept `variant="ghost"`, used in the header and footer. Hover or activate the current theme to expand a vertical list with system, dark and light modes and the palette. Theme quick actions show hints beside the buttons and close after selection, Escape or an outside click. System follows the device immediately and marks the current sun or moon with a monitor badge. LibraryPicker accepts a controlled catalog filter for searches submitted from the header.
- ec92947: Replace `SegmentedControl` from `@mystudio/ui/segmented-control` with `ToggleGroup` from `@mystudio/ui/toggle-group`. Pass `type="required"` and keep your options and value props. Change `presentation="toggle-group"` to `presentation="buttons"` for pressed buttons. The default segmented presentation keeps arrow selection and form submission.
  
  Use `ToggleGroupOption` for option types and `Extract<ToggleGroupProps, { type: "required" }>` for required groups. The root, item and indicator slots are now `toggle-group`, `toggle-group-item` and `toggle-group-indicator`. The UI skill now explains required selection.
- 7bbbfcd: Replace `Unveil` with `ScrollMotion` from `@mystudio/ui/scroll-motion`. Use `variant="sweep"` for the previous default or `variant="reveal"` for a rise. Replace `parallax` with `variant="parallax"`. Combine effects with `variant={["staggered", "sweep", "parallax"]}`. Stagger direct children automatically or supply an item index.
  
  Move the individual scroll controls on `Background` and `SectionBackground` into `foreground`. The `pointerCircle` and `celebration` effects stay within the local background. Import `ForegroundOptions` from `@mystudio/ui/background` or `@mystudio/ui/page-shell`.
  
  On `PageLayout`, `PageFrame`, `Background` and `SectionBackground`, use `foreground={{ scrollProgress: true, scrollButton: sectionIds, scrollToTop: true }}`. With both buttons enabled, the next button returns to the top on the last section. Use standalone controls for custom button options. Both `PageLayout` and `Background` take `scrollVariant` with the same choices as `ScrollMotion`. Replace `<Background reveal parallax>` with `<Background scrollVariant={["reveal", "parallax"]}>`. The same change applies to `SectionBackground`. For one effect use `scrollVariant="reveal"` or `scrollVariant="parallax"`.
  
  `Timeline` staggers direct `TimelineItem` children and `Steps` staggers read-only content by default. This also applies to the matching `ItemCollections` renderers. Markers and navigation buttons stay still. Set `scrollVariant={false}` to opt out. Scroll processes retain the selected step when items move. Progress bars stay within bounds during overscroll.
- ec92947: Replace `SectionHeadingVariant` with `SectionHeadingSize` and `variant` with `size` on SectionHeading. Use `sm` for compact headings, `md` (default) for standard and theme-accent headings, and `lg` for display, library and landing headings. Pass `accent` and `stat` directly. Use `layout="split"` on SectionHeading for a side-by-side description.
  
  Replace `SectionHeader` and its import with `SectionHeading` from `@mystudio/ui/section-heading`. Move the former `layout` value to `actionLayout` (stacked, inline or compact). For types, use `SectionHeadingProps` and `SectionHeadingProps["actionLayout"]`.
  
  Rename `headingVariant` to `headingSize` on PageState and ViewState. Update selectors to use `data-heading-size`. The shared UI guide covers the new sizes.
  
  Use `<SectionHeading sticky />` to keep a heading beside scrolling content from 48rem up. SectionSplitLayout uses this behavior for `stickyHeader`.
- ec92947: Replace `SplitLayout` with `SectionSplitLayout` from `@mystudio/ui/split-layout`. Pass `label` for the heading and `items` for the cards in place of `aside` and children. Use `sectionId` for an optional anchor. The three layout values are unchanged.
  
  In side-by-side sections, the heading takes 35% of the available column space and the content takes 65%. The same proportions apply to Education, Skills, Experience, Projects and FAQs. Narrow screens still stack the heading above the content.
- 7bbbfcd: Replace `MenuItems` from `@mystudio/ui/menu-items` or `@mystudio/ui/navigation-menu` with `Menubar` from `@mystudio/ui/menubar`. Pass the same `items`, `aria-label`, `layout`, `linkAs` and `withBackground` props. The `items` prop enables navigation automatically. Use `MenubarEntry` for each entry and `MenubarProps` for the component props.
  
  Header links, navigation triggers, tabs and toolbar preview choices use a ghost Button with a gradient along the bottom for current, open, hovered and keyboard-focused items. Headers keep their compact typography. Use `withBackground` on Menubar or NavigationMenu to show a tinted panel around the group. Only the tabs layout shows it by default.
  
  Dropdown links sit flat inside the panel, with subtle separators between stacked destinations.
  
  MenuItem accepts Button’s `effect`, `hoverEffect` and `borderEffect`. To customize one edge on MenuItem, Background or Card, pass `borderAccent` an edge name or an object with `position`, optional `size` in pixels and optional `gradient`. Set it to `"none"` to remove the stripe independently of the full border.
  
  Horizontal menu items and dropdown triggers now have a 36px minimum height. Phone drawer links keep their 44px minimum and stacked tabs keep room for icons.
- 7bbbfcd: Replace `ErrorPage`, `NotFoundPage`, `NotFound` and `PublicPageUnavailable` with `PageState` from `@mystudio/ui/page-state`. Use `load-error`, `not-found` or `unavailable`. Full-page errors include Back and Home. Configure destinations, handlers and labels through `defaultActions`, set it to `false` to hide the controls, or pass custom `actions`. Translate the defaults in `messages.ui.pageState`. Use `layout="standalone"` for a full viewport.
  
  Use `ViewState` from `@mystudio/ui/view-state` for custom messages. Both components accept static Card options, `level` for heading rank and `headingSize` for the SectionHeading size. Local messages use compact text by default. Replace the `placeholder` prop with `loading` for custom messages. The `loading` preset and `ViewState loading` share Card’s skeleton and keep the heading visible while actions are hidden.
  
  Replace `EmptyState` from the removed `@mystudio/ui/empty-state` entry with `<ViewState layout="stack" type="ghost" title={labels.empty} />`. Pass strings for `title` and `description`. Pass an optional `icon` above the message and `actions` below it.
- 7bbbfcd: Pass `locale` and `messages` directly to `PageProviders`. It includes `LocaleProvider` and reads appearance labels from `messages.appearance`. This replaces the separate appearance provider and the page provider’s labels prop. Pass `hidden` directly to `AppearanceOptions`.
- 7bbbfcd: Replace DropdownMenu, ContextMenu, HoverCard and Popover with FloatingPanel and unify menu rows under MenuItem. Update the UI usage guide.
  
  Import `FloatingPanel` from `@mystudio/ui/floating-panel`. Replace the old root, trigger and content with one panel. Pass the trigger element as `trigger`, put the body inside the panel and move the root and content props onto it. All four modes now share positioning, motion and scoped theme handling.
  
  - Replace `@mystudio/ui/dropdown-menu` with `mode="menu"`.
  - Replace `@mystudio/ui/context-menu` with `mode="context"` for a right-click target.
  - Replace `@mystudio/ui/hover-card` with `mode="hover"`. The trigger must accept focus for keyboard previews.
  - Replace `@mystudio/ui/popover` with `mode="popover"`. Use `FloatingPanelClose` for a close button.
  
  Use `MenuItem` from `@mystudio/ui/menu-item` for both menu modes and Menubar. Replace the old item components with a plain `MenuItem` for actions or set `kind="checkbox"`, `kind="radio"` or `kind="submenu"` for choices and submenu triggers. Pass shortcuts as `shortcut` and destructive styling as `state="destructive"`. Use the `FloatingPanel` prefix for labels, separators, groups and submenu containers in panels. Keep the `Menubar` prefix for those parts in a menu bar.
  
  ```tsx
  <FloatingPanel mode="menu" trigger={<button type="button">Actions</button>}>
    <MenuItem onSelect={archive}>Archive</MenuItem>
  </FloatingPanel>;
  ```
- ec92947: PageHeading now uses one responsive homepage style. Remove `role` and `PageHeadingRole`. For app pages and smaller headings, use SectionHeading with an `id` and the appropriate `level`. For a header without a title, omit `heading`. PageBanner uses PageHeading in both layouts. Remove `headerProps.role` and pass any PageHeading options through `headerProps`. Supply `heading.accent` for a gradient second line or `phrases` for rotating text with localized pause and play controls. HeroBlock now uses PageHeading for all layouts. The shared UI guide documents the new default.
- 7bbbfcd: `ToastProvider` now shows notifications automatically. Remove standalone `ToastViewport` instances or set `viewport={false}` on the provider to keep a custom viewport.
- ec92947: Use `Input` from `@mystudio/ui/input` for all text fields. Replace `TextField` with `Input` and keep its label, helper text, error and class props. Replace `Textarea` with `<Input textarea />`. Pass `rows` to fix the visible line count or omit it to grow with the content. Multiline fields use the Input styles and the `input` slot. Use `className` for a custom minimum height or resize handle.
  
  Use `InputProps` for both modes, `InputFieldProps` for a single line and `InputTextareaProps` for multiline fields. The two former package paths are removed. The shared UI guide now points to Input.

### Minor Changes

- 7bbbfcd: Use `<Card loading />` to show a skeleton while data loads. Card keeps its surface, hides the content and pauses interactions, including links passed through `asChild`. Set `loadingLabel` or `messages.ui.card.loading` for the accessible message. Use `loadingHeading` for a visible heading that supplies its own announcement.
- ec92947: Add a highlight layout and optional media to PageBanner. Use cardProps and headerProps to customize the card and its heading independently.
- 7bbbfcd: Steps supports `direction="horizontal"` for a row of connected steps. The default direction is `vertical`.
- 7bbbfcd: FAQList now uses the supplied question as the button name in every language. RevealCard accepts an optional toggleLabel for localized disclosure names.
- 7bbbfcd: SiteLoginScreen and LoginPanel now support a dialog layout. Pass branded artwork to keep the full sign-in screen in a wide dialog, or omit it for a compact form. Both keep the policy links and leave closing to the dialog.
- ec92947: Use `ChatBubble` from `@mystudio/ui/chat-bubble` for both plain messages and messages with a sender, avatar, presence, timestamp or delivery receipt. Existing `ChatMessageBubble` imports resolve to the same component.
- 7bbbfcd: Allow composed lists and ordered cards to render their steps horizontally. The default remains vertical.
- 7bbbfcd: Add a bleed option to ShowcaseBlock and ShowcaseCarousel to center the selected website and fade neighboring previews at the edges of the page.
- 7bbbfcd: Export `PageFrame` from `@mystudio/ui/page-shell` for apps that keep one document in `PageShell` and choose the header and footer in nested layouts.
- 7bbbfcd: Add optional `scrollVariant` to `ScrollArea` for reveal, sweep, staggered and parallax effects on direct children. Existing scroll areas remain still.
- ec92947: Add `SectionWithHeading` to `@mystudio/ui/sections/core`. Pass frame options directly and use `headingProps` for the title, description, actions and heading layout. The heading defaults to level 2 and labels the section automatically. Use `headingProps={{ title, sticky: true }}` to keep the heading visible above scrolling content on wider screens. Existing `PortfolioSection` imports still work.
  
  Use `width="landing"` on a frame for the responsive landing page width. Pass only `cards` to `FeatureBlock` inside an existing section to avoid a second heading.
  
  Keep portfolio headings from Experience through Languages visible on wider screens and place dividers only between sections, inside the existing page spacing.
- 7bbbfcd: Shared controls read translations from `messages.ui` in `PageProviders` or `LocaleProvider`. Group translations by component and message key, such as `ui.pagination.next`. Missing translations use English, and labels supplied directly to a component still take precedence.
- 7bbbfcd: Add `preserveContext` to `JsonLd` and preserve top-level arrays. `PageShell` now uses `JsonLd` without adding a default context to supplied documents.
- 7bbbfcd: Use `variant="container"` on Sidebar for a panel that fits its links. The default page layout scrolls between the optional header and footer. Pass localized `toggleLabels` to enable the floating control. Start with `defaultState` or control the rail with `state` and `onStateChange`. Icon-only links, teams and profiles now show tooltips.
- 7bbbfcd: Keep theme panels, feature cards and FAQ rows still on hover. RevealCard now accepts a static interaction while retaining its disclosure behavior.
- ec92947: Add an optional sticky PageBanner that keeps a compact heading and actions visible as the page scrolls.
  
  Pin a whole section with `<Section sticky>` or keep a heading beside scrolling cards with `<SectionSplitLayout stickyHeader>`. Set `heading.level` to 1 when the split heading is the page title.
  
  Use `scrollContent` on EditorWorkspace to scroll the preview and fields below a stationary heading.
- 7bbbfcd: Allow AgentCompanion to use a host link component for client navigation.
- 4cedede: Add RouterLink, PreloadLink and HoverPrefetchLink. StudioPage back links use the router unless explicitly marked native. Hosts can set linkAs on individual footer links.
- ec92947: Use `ChatStarterItem` from `@mystudio/ui/chat-starters` for one suggestion and `ChatStarters` for a list. Existing `ChatStarter` and `AISuggestionCard` imports use the same card and retain their original props.
- ec92947: Add `ThemeModeToggle` to `@mystudio/ui/theme/controls` for switching between light and dark with one button. Keep using `ThemeModeSwitch` when visitors should also be able to select System.

### Patch Changes

- ec92947: Use a subtle Card for assistant tips and a gradient Card for notifications.
- 7bbbfcd: Replace the button loading spinner with an animated progress bar. Preserve icon space and the loading announcement, and keep the bar still when motion is disabled.
- ec92947: Keep a single accent border on FeatureBlock cards when collapsed and expanded.
- ec92947: Display portfolio education in a split layout with SectionWithHeading. Degrees stay visible, and each card opens independently to show dates, a description and an institution link. The heading stacks above the cards on small screens.
- ec92947: Align the RevealCard toggle to the right of the heading, matching FAQList. Restore the subtle 1px shimmer and pause it while details are open.
- ec92947: Restore the gradient, shadow and compact project cards in the featured portfolio summary. Limit each description to two lines.
- ec92947: Lightbox uses 24px icons in 48px controls. The arrows and close button stay transparent at rest and show the shared primary tint on hover.
- 7bbbfcd: Add the optional `position="left"` setting to Navigator, keeping the right edge as the default. Expand nearby ticks on hover or keyboard focus. Show one compact section preview at a time.
- ec92947: Align notification badges and timestamps to the right of each inbox title, distinguish unread and extra badges, and separate the header from the details and actions.
- 7bbbfcd: `PageProviders` now inherits the host’s companion storage when `companionLayout` is omitted.
- ec92947: Show current and suggested proposal copy in CatalogItemCard and allow formatted titles and kind labels.
- 7bbbfcd: Allow `CardTools` to render the original five animated icons when `tools` is omitted.
- ec92947: Clarify notification setup with readable browser permission labels, highlighted guidance and responsive actions. Show test and disable controls only for subscribed devices.
- ec92947: Move the LocationMap external link inside the bottom-right corner and lighten the map text.
- 7bbbfcd: Restore the slower RevealCard expansion and fade when showing or hiding details.
- ec92947: Align primary and link buttons in CTABlock and keep the selected Button size across variants.

## 5.3.0

### Minor Changes

- 60d199a: Refactors
- 7b211b8: Improve `Media`:
  
  - `priority` now preloads the cover image, with the same referrer policy as the image, so apps can drop their own preload. The image no longer has `loading="eager"`.
  - Add `sizes` to serve resized copies through Next.js. Without it, the browser still loads the image URL directly.
  - Add `unavailableLabel` to translate the message for a missing or failed image. The line below it now shows only the title.
  - An image with an empty `title` is decorative and shows no message when it is missing or fails.
  - `videoUrl` and `captionsUrl` accept same-origin paths such as `/tour.mp4`. `VideoPlayer` accepts them too.
  - Opening or closing the YouTube player keeps keyboard focus on its button.
- 7b211b8: Add a `tabs` layout to `MenuItems`, with an icon, a short label for narrow screens and a gradient edge on the current tab.

### Patch Changes

- 7b211b8: Keep inline `NavigationMenu` panels at a readable width on small screens instead of shrinking them to their trigger.

## 5.2.1

### Patch Changes

- 25f3e47: Remove the resting shadow from ghost cards.
- 25f3e47: The styling guide now names the right import path for `ThemeScopeProvider`.

## 5.2.0

### Minor Changes

- 685b7a1: Restructure and formats

## 5.1.0

### Minor Changes

- 2358610: `Carousel` accepts `autoplay="glide"`: the slides scroll without stopping, in a loop, with the same pause button, hover and keyboard focus pauses. It stays still for reduced motion, when motion or continuous effects are turned off, and when there are too few slides to loop.
  
  While a carousel plays by itself, stepped or gliding, its slide position is no longer announced to screen readers.
- 67dfa23: Add `phrases` to `HeroBlock`, which types them out on a second line of the title with a pause control. `phraseLabels` names the control.
- ea44666: Allow SiteLoginScreen and LoginPanel to render host artwork in place of the default preview.
- ea44666: `HeroBlock` takes `light="fold"` to draw a folded plane instead of the aurora on the `hero-orbit` layout.

### Patch Changes

- ecdb6e5: Move the editor shell, preview and toolbar sources under `editors`. Public import paths stay the same.
- 2358610: `Section layout="landing"` now has 5rem of bottom padding, so a landing section no longer ends flush against the next one. `FeatureBlock` gains the same space. Pass a `pb-*` or `py-*` class to replace it.
- 86d262e: Let `PageHeading` take any content as its accent line.
- 86d262e: Keep the theme demo block, theme toggle and theme mode switch with the other theme code. Import paths are unchanged.

## 5.0.0

### Major Changes

- e9cb864: One place for every theme value and rule.
  
  - `themeOptions` is gone. Use `appearanceOptions` from `@mystudio/ui/theme/appearance`.
  - The `ThemePreferences` type is gone. Use `SavedAppearance` for stored choices and `AppearanceValues` for checked ones.
  - `useAppearanceSettings` is gone. Use `useAppearance` from `@mystudio/ui/theme/provider`.
  - `@mystudio/ui/appearance` exports components and their label types only. Import values, `updateAppearance` and types from `@mystudio/ui/theme/appearance`. The picker helpers `appearanceSections`, `choices`, `matchesSetting`, `matchingEffects` and `themePalette` are no longer public.
  - A saved retired value, such as the shadow `deep`, now applies before the first paint.
  - `ThemeCustomizer` is now `AppearanceCustomizer`, and `ThemePicker` is now `PortfolioThemePicker`. Their props types follow. The import paths stay.
  - `@mystudio/ui/appearance-dialog` and `@mystudio/ui/appearance-options` are gone. Import from `@mystudio/ui/appearance`.
  - `@mystudio/ui/portfolio-appearance` is gone. The portfolio editor controls are part of PageForge.
  - `appearanceOptions` lists current names only: the radius values `none`, `moderate` and `circle`, the border value `moderate`, the animation values `base` and `elastic`, and the transition value `elastic` are gone. `cleanThemePreferences` still maps saved ones to the current names.
  - A saved value that is not in the lists, such as a removed portfolio theme, is now ignored instead of written to the page.
- 64f3654: Every page now has one frame. `PageProviders` and `PageLayout` from `@mystudio/ui/page-shell` replace `PlatformLayout` and `StudioLayout`, and the `@mystudio/ui/platform-layout` and `@mystudio/ui/studio-layout` entries are removed. Pass the header and footer to `PageLayout` as `header` and `footer`, built with `PageHeader` and `PageFooter`.
  
  `PageLayout` owns the page's one `main`. `PageMain`, `StudioPage`, the portfolio layouts, `CompositionFrame`, the editor workspace and the sign-in screens now render no `main`, so an app that used them without `PageLayout` must add one. A published page's own header and footer sit inside that `main`.
- e9cb864: Rename `StudioPageHeading` from `@mystudio/ui/studio` to `PageBanner` from `@mystudio/ui/page-banner`.

### Minor Changes

- e9cb864: Keep all SVG icons and drawings in `@mystudio/ui/icons`, and add `@mystudio/ui/initials-icon` for favicon markup.
- e9cb864: Add `useAppearance` to `@mystudio/ui/theme/provider`: `setTheme`, `setFont`, `setFontSize`, `setRadius`, `setSpacing`, `setBrand`, `setPortfolioTheme`, `setMode`, `setAppearanceVariables` and `reset`.
  
  `@mystudio/ui/theme/appearance` now exports `appearanceAttributes`, the one rule that turns settings into `data-*` selectors and style variables. The document, the script that runs before paint and `ThemeScope` share it, so effect colors and strengths now also apply to the whole document.
  
  `ThemeProvider` keeps a page's own `data-brand` until the visitor chooses a brand.
- 6ff3477: Keep mobile navigation inside the viewport and align page menus with their trigger. Support decorated router links in Button, a warning tone in Banner and frameless, high-priority cover images in Media.
- e9cb864: Every `Button` variant now shares the same heights. Primary (the default) and subtle use 28, 32, 36 and 40px for `sm`, `md`, `lg` and `xl` instead of 40, 46, 52 and 60px. `secondary` is now filled with the secondary color, so it no longer looks like `outline`.
- 64f3654: `LoginPanel` has a new card layout, checks the email address before sending it and shows errors with `Alert`. It no longer shows parser or network messages, and it stays busy after a successful sign-in. The `notice` now sits below the card, `showBrandRow` hides the brand row under a host header and `SiteLoginScreen` shows the Google icon. The branded layout has decorative grain, fold, orbit and mesh light layers. New labels: `invalidEmail` and `invalidEmailHint`.
- 80c5c83: Add `JsonLd`, `SiteSchema`, `ArticleSchema`, `createSiteSchema`, `createArticleSchema` and `createLlmsText` to `@mystudio/ui/seo`, and a `languages` option to `createPageMetadata` for hreflang links.
- e9cb864: Add effects: `pointer-depth` (tilt or magnetic pull, with glare or foil), `unveil` (reveal on scroll), `stat-counter`, `typed-phrases` and `paper-burst`. `PageHeading` and `SectionHeading` take `textEffect="glint"`.
- 5f3c2a3: Add `PageProviders` and `PageLayout` to `@mystudio/ui/page-shell`.
  
  `PageLayout` frames every page from the root layout: the document, a skip link, your header and footer around the page's one `main`, the page effects (`background`, `surface`, `scroll`, `pointer`, `navigator`, `celebration`) and notifications. `PageProviders` sets up the theme, appearance words, the companion's saved place and notifications around it, so an app only adds its own providers, such as its locale. Its `icons` prop sets the default size and stroke of every icon.
  
  An embedded `PageShell` or `PageLayout` given no `mode` now follows the host page instead of forcing light. `PageLayout` takes `theme`, `brand` and `appearance`, and writes their `data-*` selectors on the document or the embedded frame.
- 6ff3477: Add orbit, orbit-beam, fold and halo effects to Background, with an optional decorative orbitIcon for the beam.
- 6ff3477: Support MyStudio platform branding and defaults through `PageFooter` instead of a separate footer wrapper.
- e9cb864: Add an `icon` prop to `Link`.

### Patch Changes

- e9cb864: Render the `Media` cover with `next/image`, unoptimized so the browser still loads the URL directly.
- 64f3654: Fix `DecorativeIcon` importing `cn` through the package name in the published build.
- e9cb864: Show menu and portfolio project covers with `Media`, which adds a fallback when an image fails to load.
- 64f3654: `PageLayout` keeps the footer below the first screen: on a page with a footer, `main` is at least one screen tall.

## 4.0.0

### Major Changes

- 220acb7: `PageHeader` and `PageFooter` no longer contain the MyStudio brand or copy, so any app can use them. `PlatformLayout` and `StudioLayout` supply it and keep their props.
  
  - `PageHeader` needs a `brand` in place of `homeHref`. It also takes `menuGroups`, `navigationEnd`, `linkAs`, `closeLabel`, `className`, `barClassName` and a `current` flag on each link. Without links it shows no menu button.
  - `PageFooter` needs a `brand` in place of `homeHref`. Use `groups` for `footerGroups`, `action` for `createHref`, and `description`, `navigationLabel` and `credit` or `copyright` for `footerLabels`. It also takes `themeLabels`, `settings`, `className` and `contentClassName`.
  - `MobileMenu` takes a `closeLabel`. `PlatformLayout` and `StudioLayout` take `labels.closeMenu`.

### Patch Changes

- 2ebf150: Restore the orbit backdrop in `ChatWindow` (now without card border and shadow), the hover tint on lifted cards, and hover highlighting in `ThemeDemoBlock` and `LibraryBlock`.

## 3.0.0

### Major Changes

- 1a94455: The Platform and Studio layouts now compose the shared `PageHeader`, `PageMain` and `PageFooter`. `PlatformLayout`, `StudioLayout`, `StudioPage` and `StudioPageHeading` keep their import paths and props.
  
  - `PlatformHeader` and `StudioHeader` are removed. Use `PageHeader` from `@mystudio/ui/header`.
  - `PlatformFooter` and `StudioFooter` are removed. Use `PageFooter` from `@mystudio/ui/footer` and pass `language` where you passed `footerLanguage`.
  - `StudioHeading` is removed. Use `StudioPageHeading`, which takes the same props.
  - The matching `Props` types are removed. Use `PageHeaderProps` and `PageFooterProps`.

## 2.3.0

### Minor Changes

- ccc22b9: Add the `brandReplacesTheme` option to `ThemeProvider`, `applyDocumentTheme` and `themeBootstrapScript`: a chosen brand without a chosen theme removes `data-theme` and sets `data-brand`. It is off by default. `ThemeProvider` no longer requires `accent`.
- ccc22b9: Add the `labels` prop to `ThemeModeSwitch` for translated group and mode names. The English names stay the default.

## 2.2.0

### Minor Changes

- 5e89385: Add the `eclipse`, `folded-light`, `portfolio-halo` and `home-orbit` effects to `Background`, `Card` and page backgrounds.
- de092e7: Refactors
- de092e7: Add `@mystudio/ui/page-shell`: the document frame that apps share. Pass the language, mode, theme attributes, an optional boot script, structured data and `background` (any `Background` settings, drawn behind the page), and wrap your providers as children.
- cf4d5fc: Add `@mystudio/ui/theme/document`, which applies a theme and saved choices to the page (`applyDocumentTheme`, `themeBootstrapScript` with the host's storage key and version), and `useIsMobile` at `@mystudio/ui/is-mobile`. Export `cleanThemePreferences`, `themePreferenceAliases` and the `ThemePreferences` type from `@mystudio/ui/theme/appearance`.
- 5e89385: `Notifications` takes translated `copy` (including the unread text), `seeAllHref`, an item `href` and a polite `notice` area. Defaults look and behave as before.
- 5e89385: Add `@mystudio/ui/notification-inbox` (`NotificationInbox`, `NotificationMarkAll`, `PendingFieldset`, `FocusOnMount`), the `useBrowserOnline` and `useNotificationRefresh` hooks on `@mystudio/ui/notifications`, and `unreadBadge="count"` for the bell.
- cf4d5fc: Add `ToastProvider` and `useNotification` to `@mystudio/ui/toast`. The provider holds the current notification and the show and close actions; place a `ToastViewport` inside it to draw the toast.
- 5e89385: Add `PageMain` to `@mystudio/ui/page-shell` and `StudioPage` to `@mystudio/ui/studio` for one main landmark with shared widths, heading and an optional page background. `PlatformLayout` accepts `background`.
- 5e89385: Add `@mystudio/ui/theme/provider` (`createThemeStore`, `ThemeProvider`, `useThemeAccount`, `useThemeSync`, `useThemeSettings`) and the saved theme record helpers in `@mystudio/ui/theme/document`. Add `AppearanceConfigProvider` to `@mystudio/ui/appearance` for translated panel, dialog and toggle text and hidden settings, `closeLabel` on `DialogContent` and `clearLabel` on `SearchBar`.

  `MouseCircle` now follows the `effect-allow-pointer-effects` setting: it is hidden when pointer effects are off, including through reduced motion or a "none" transition or animation choice.

## 2.1.0

### Minor Changes

- 9b93e8f: Add the marketing-page compositions: `feature-block`, `library-block`, `showcase-block`, `theme-demo-block`, `site-mockup`, `portfolio-demo` and `preview-theme`; `HeroBlock layout="hero-orbit"`; `Section layout="landing"`; `Button size="landing"`; and `SectionHeading variant="landing"`.

  `FAQBlock variant="landing"` now styles itself (it needed app CSS before) and shows answers as `FAQList` cards instead of an accordion. It also accepts an `accent` line.

  `SectionHeadingVariant`, the button sizes and `SectionLayout` each gain a value; add it to any exhaustive map over these types.

## 2.0.0

### Major Changes

- 549bad7: The `./portfolio`, `./portfolio/appearance`, `./portfolio/catalog` and `./portfolio/controls` import paths are removed. Import from the new paths instead: `portfolio-appearance`, `portfolio-chrome`, `portfolio-layouts`, `portfolio-sections`, `portfolio-languages`, `portfolio-preview`, `portfolio-controls`, `section-catalog`, `cv`, `cv-fields`, `jobs`, `editor-workspace`, `publication`, `revision-history` and `draft-recovery`. `./portfolio/styles.css` is unchanged.

### Minor Changes

- 549bad7: Portfolio theme colors, corner radius and title font now come from CSS. Set `data-portfolio-theme` on any element to show a theme, and `data-preview-accent` to show an accent. `ThemeChoices` and `PalettePicker` options accept `attributes` for this.

## 1.1.0

### Minor Changes

- a25058f: `@mystudio/ui` now includes its component catalog. `devtools catalogs --ui` copies it into `UI-CATALOG.md` when the UI package is installed from npm, and keeps text outside the `component-catalog` markers.

## 1.0.0

### Major Changes

- 42a217f: Initial package versions

## 0.4.0

### Minor Changes

- c74c558: Restructure

## 0.3.0

### Minor Changes

- e76407e: Add optional canvas zoom controls and responsive sticky columns to the shared page preview. Keep preview zoom separate from the authored layout. Add the Amarena, Riviera, Canopy and Kiln appearance presets and their semantic theme colors. Let site previews isolate their appearance from Studio, and honor the selected spacing inside filtered collections. Support approved motion backgrounds with an accessible playback control, reduced motion and a still poster fallback.
- 132cd71: Expose shared section frames, categorized templates and the portfolio layouts and controls used by PageForge. Existing section component imports keep working. Share `MoveButtons` and the immutable `moveItem` helper through the sortable list entry.

  Reuse shared form fields, tabs, carousels, cards and steps in section templates and portfolio editors. Support visible labels on select fields, rich content in read-only steps, links in wizard steps and accessible labels on carousel controls.

### Patch Changes

- 71c3dd4: Load the stylesheets that services, pricing, certification, newsletter, testimonial and theme preview components use, so they render styled without a host import.

## 0.2.1

### Patch Changes

- e9f36df: Update changesets

## 0.2.0

### Minor Changes

- a13d487: Add the Breadcrumb components at `@mystudio/ui/breadcrumb` and ship compiled UI modules, type declarations and styles. Update repository paths for the public UI and services packages.
