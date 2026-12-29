# Component recipes

Check the [component index](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#component-index) for exports and the [design guide](../../DESIGN.md#components) for selection. Use this reference for states, composition and exceptions.

## Components

### Shared UI component contracts

Use the shared defaults first. Compare variants with the matching Storybook example before adding a new one.

#### Toggle controls

Use `@mystudio/ui/toggle` for one on/off button. Choose the icon or label presentation. A pressed toggle has a light brand tint and border. Use `ToggleGroup` and `ToggleGroupItem` from `@mystudio/ui/toggle-group` for single or multiple choices. A single group allows clearing the selected option.

Use `ToggleGroup` with `type="required"` and `options` when one choice must remain selected. Arrow keys select the adjacent segment and the raised indicator follows it. With `presentation="buttons"`, arrows move focus and Space or Enter selects the button.

#### Button

`public-packages/ui/src/actions/button`

Use `Button` from `@mystudio/ui/button`. The [button styles](http://localhost:6006/?path=/story/ui-actions-button--variant) use medium-weight labels (500). The default is `variant="primary" size="md"`, a 32px action with a 14px label. Use `secondary` for a softer fill, `outline` for a bordered action, `ghost` for a quiet action and `destructive` for a destructive action. A `link` button shares the [Link component’s 2px gradient underline](#link). The line spans the content width. The label changes color on hover and the button keeps its keyboard focus outline.

Square [icon buttons](#icon-button) default to `ghost`. Use `<Button unstyled>` for a custom layout. Primary buttons have Signature shading. Outline buttons use a tinted border and a frosted background. On hover, primary changes shade and gains a soft shadow, secondary picks up the primary color, and outline gains a tinted fill and stronger border. Buttons and links share `effect`, `hoverEffect` and `borderEffect`, which default to `none`. Use `effect="aurora"` for a multicolored fill. Combine it with `borderEffect="luminous"` for a glowing edge.

Use [`Card type="glass"`](http://localhost:6006/?path=/story/ui-cards-card--glass) for a flat tint and blur. Use [`Button variant="glass"`](http://localhost:6006/?path=/story/ui-actions-button--glass) and [`Card type="liquid-glass"`](http://localhost:6006/?path=/story/ui-cards-card--liquid-glass) over artwork. Both blur and saturate the backdrop and catch light along the rim. Chromium fits the lens to the element’s size and corner radius. The balanced theme uses 0.5 refraction, 1px blur and 1.6 saturation. Other browsers use the theme’s regular glass blur with the same saturation. Check text contrast over the actual image in both modes. Buttons and interactive cards strengthen their tint on hover and keyboard focus. Reduced transparency uses a solid surface.

[Button borders](http://localhost:6006/?path=/story/ui-actions-button--border-effect) and [Background borders](http://localhost:6006/?path=/story/ui-layout-background--border-effect) share the same styles. Gradient is static. Beam travels around the edge. Shine sweeps once and replays on hover or focus. Luminous rotates two highlights around a glowing rim. Reduced motion keeps the edges still.

Sizes are `xs` (24px), `sm` (28px), `md` (32px), `lg` (36px) and `xl` (40px). The square icon sizes are `icon-xs` (24px), `icon-sm` (28px), `icon-md` (32px), `icon-lg` (36px) and `icon-xl` (40px). See [button styles](../../public-packages/ui/src/actions/button/styles.ts) for hover, focus and disabled states.

#### Link

Use `Link` from `@mystudio/ui/link` for text destinations. Links inherit the surrounding type size. Default and muted links use the same 2px gradient as the top edge of Paper, fading from the primary color to transparent under each line of text. Plain links show the gradient on hover. All variants show a visible keyboard focus outline. Use `showExternalIcon` when an external destination needs a visual cue. See the [Link component source](../../public-packages/ui/src/navigation/link/Link.tsx).

#### Icon button

For icon-only buttons and links, `tooltip` supplies the accessible name and a short hint on hover or keyboard focus. Set `aria-label` if the name should differ or there is no tooltip. For a 36px close button, set `size="icon-lg"` and `aria-label="Close"`. Ghost icons inherit the surrounding text color and have no resting border, fill or shadow. When `check:design` asks for a rendered check, inspect the icon against its actual background at rest, on hover and with keyboard focus. Verify at least 3:1 for essential icons in both modes. Keep the inherited foreground and transparent fill in the contract. Hover adds a `primary-lighter` tint with 16% of the current primary color over the surface. Keyboard focus shows an outline.

#### Icons & quick actions

Use Lucide icons through `@mystudio/ui/icons`, which re-exports `lucide-react`. Do not create a separate icon registry or duplicate existing icons.

Icons follow text color by default. Choose `inherit`, `primary`, `foreground` or `muted` with `data-icon-color`, the provider's `defaultIconColor` or a local `ThemeScopeProvider` appearance override. Saved choices take precedence over the provider default. Buttons and links retain their text color. Explicit Lucide colors and icon utility classes take priority. Try the [icon playground](http://localhost:6006/?path=/story/ui-icons--provider-settings) to compare size and stroke settings.

[Figma icon reference](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3144-3738)

Use a square `Button` for recognizable, compact actions.

| Action                 | Preferred icon |
| ---------------------- | -------------- |
| Send message           | ArrowUp        |
| Submit input           | ArrowRight     |
| Clear / Close / Cancel | X              |
| Add                    | Plus           |
| Confirm                | Check          |
| Edit                   | Pencil         |
| Delete                 | Trash2         |
| Search                 | Search         |
| Stop generation        | Square         |
| Retry / Refresh        | RefreshCw      |
| More actions           | Ellipsis       |
| Copy                   | Copy           |
| Download               | Download       |
| Upload                 | Upload         |
| Reorder                | GripVertical   |

**Rules:**

- Check existing shared components and Lucide exports before creating any action control.
- Prefer icon-only actions in inputs, composers, toolbars, cards, editors, headers and compact layouts.
- Use text or icon-and-text buttons when the action is ambiguous or represents an important workflow decision.
- Provide accessible names and tooltips for icon-only actions.
- Preserve semantic colors, sizing, disabled, hover, focus, pressed and loading states.
- Use existing theme tokens and shared component variants.
- Match the approved Figma icon and interaction behavior.
- Do not use custom SVGs when an appropriate Lucide icon exists.
- Review action consistency across Light and Dark themes and desktop and mobile layouts.

#### Badge

[Badge](../../public-packages/ui/src/feedback/badge/Badge.tsx) from `@mystudio/ui/badge` shows a status or count. Use `default` for primary emphasis, `secondary` for muted emphasis or `destructive` for danger. The other variants are `outline`, `ghost` and `link`. All are non-interactive.

#### Tag

Use [Tag](../../public-packages/ui/src/feedback/tag/Tag.tsx) for categories and skills. Use `presentation="chip"` for selectable filters. Badge and Tag share a rounded shape, regular text weight and compact sizing. A single filter action shows one focus outline around the pill. When both selection and removal are available, each button shows its own focus outline. Only the outer pill casts a shadow.

#### Card

Use [Card](../../public-packages/ui/src/cards/card/Card.tsx) from `@mystudio/ui/card`. Select a surface with `type`. The default `stack` layout uses `p-md` and `gap-md`. `SectionCard` uses the same surface with optional title and description slots.

[PageBanner](http://localhost:6006/?path=/story/ui-blocks-page-banner--all-variants) defaults to a workspace heading at level 1. Use `variant="highlight"` for a next step at level 2 with a frosted surface, fold artwork, accent lighting and beam border. Optional `media` wraps below the copy on narrow cards. Both variants use PageHeading. In heading columns narrower than 18rem the title scales to 20% of the column width with a 1.75rem minimum. Pass Card options through `cardProps` and all PageHeading options, including `phrases` and `phraseLabels`, through `headerProps`. Use `cardProps={{ asChild: true }}` for a section labelled by the heading. Put details before the actions in `headerProps.children` and a footer in the banner’s children.

Use [`<Section sticky>`](http://localhost:6006/?path=/story/ui-section-section--sticky) to pin a short section while its siblings scroll. Use [`<SectionSplitLayout stickyHeader>`](http://localhost:6006/?path=/story/ui-section-split-layout--sticky-header) to keep a left or right heading beside a scrolling list. Both use the nearest scroll container. For a page title, pass `heading={{ level: 1 }}` to SectionSplitLayout. Other section headings default to level 2. The split heading scrolls normally below 48rem or in the stacked layout. Set `--section-sticky-top` to override the page banner offset, which defaults to zero.

Use [a sticky banner](http://localhost:6006/?path=/story/ui-blocks-page-banner--sticky) with `sticky` to keep a compact heading and actions in view. Place it beside the scrolling content in the same container. Set `--page-banner-top` on an ancestor to leave room for a pinned header. It defaults to zero. Tall banners scroll internally at half the viewport height unless the card allows overflow. For a fixed gap below the banner, use [EditorWorkspace with `scrollContent`](http://localhost:6006/?path=/story/ui-editors-shell-workspace--sticky-heading). Set `--studio-masthead-height` to the space above the workspace.

Use [`<Card loading />`](http://localhost:6006/?path=/story/ui-cards-card--loading) while data loads. The internal `CardSkeleton` follows the visible text slots. Custom bodies and slotted links use a block. Reserve a minimum height on the card for tall media. The loading surface keeps its background, drops hover and click behavior and exposes a busy state. Customize the accessible message with `loadingLabel` or `messages.ui.card.loading`. For a visible message, pass `loadingHeading` with its own announcement. `ViewState loading` and `PageState variant="loading"` use this option to keep the heading outside the busy skeleton.

[Card](http://localhost:6006/?path=/story/ui-cards-card--all-props) and [Background](http://localhost:6006/?path=/story/ui-layout-background--all-props) share `BackgroundOptions`. Omit `pattern` for a plain surface. Set `fill` for the base colour and `surface` for a finish such as glass. Card draws only the layers you choose on the card or through its composition. Use `animation` for the artwork and `motion` for the whole card.

| `type`         | Surface                              | Shadow      |
| -------------- | ------------------------------------ | ----------- |
| `default`      | Card fill and 75% border             | `shadow-md` |
| `elevated`     | Solid lead panel                     | `shadow-lg` |
| `glass`        | Flat tint and background blur        | `shadow-lg` |
| `liquid-glass` | Refraction, saturation and a lit rim | `shadow-lg` |
| `gradient`     | Primary through card to accent       | `shadow-md` |
| `subtle`       | Muted fill with a softer border      | `shadow-md` |
| `ghost`        | Transparent fill and border          | None        |
| `outline`      | Transparent fill and visible border  | `shadow-md` |

`interaction` defaults to `static`, which adds no movement. Opt in to `lift` for actionable cards. It applies the theme's lift recipe on hover or keyboard focus, strengthens the border on fine-pointer hover and uses `shadow-lg` on hover or keyboard focus. `appearance` can override the fill and border. The `none` appearance removes the shadow. Compare the default and elevated cards in [Type](http://localhost:6006/?path=/story/ui-cards-card--type) in both themes.

#### Input and textarea

`public-packages/ui/src/forms/input`

Use `<Input textarea rows={3} />` to show three lines and scroll when the text exceeds them. Omit `rows` to let the styled field grow with its content.

[Input](../../public-packages/ui/src/forms/input/Input.tsx) is 36px tall by default, 44px with `density="comfortable"` and 59px with `size="lg"`. Its multiline variant uses the same minimum heights. Both use `border-input`, `bg-card`, `rounded-2xl` and `shadow-md`. Keyboard focus adds a ring. Errors use a destructive border and a tinted focus ring. Disabled fields use 60% opacity.

Use `label` for a visible name and `required` for the required marker. The `error` message replaces `helperText`, marks the control invalid and is announced as an alert. Both messages preserve any existing `aria-describedby` references. Use `containerClassName`, `labelClassName` or `helperClassName` to style the corresponding parts. Use `className` for the native control.

Use Input’s `icon` and `iconPosition` props for a decorative 16px glyph at the logical start or end. Header, Appearance and CatalogPicker use [SearchBar](../../public-packages/ui/src/navigation/search-bar/SearchBar.tsx) for the search icon. Use the same SearchBar with `layout="wide"` or `layout="compact"` for category filters, reset and live result status.

#### Settings row and file upload

`@mystudio/ui/settings-row` displays a title with an optional icon and description. Its switch variant keeps the 36 × 20px control beside the copy as text wraps and uses the title as the accessible name.

`@mystudio/ui/file-upload` pairs a labeled file chooser with a single-line filename and helper or error copy. The consuming form sets file constraints and handles validation and submission.

#### Dialog

`public-packages/ui/src/overlays/dialog`

The centered panel sits over a 50% black overlay with a small backdrop blur. It uses `bg-card` and a 145° gradient from an 8.5% primary mix to card at the 75% stop, a hairline, `rounded-2xl` (16px at Base), `p-lg` (24px at Comfortable) and `shadow-lg`. The default `md` size caps width at `max-w-lg`. Use `max-w-sm` with `sm` or `max-w-2xl` with `lg`. It fades and scales in over 200ms. The title is 20px semibold and the description is 14px muted. The close control sits `--spacing-md` from the top and right. See [modal styles](../../public-packages/ui/src/overlays/modal-styles.ts) and [Dialog](../../public-packages/ui/src/overlays/dialog/Dialog.tsx).

For [sign-in inside a dialog](../../public-packages/ui/src/forms/site-login/SignInPage.stories.tsx), use `SiteLoginScreen` with `layout="dialog"` inside `DialogPanel`. The dialog supplies the frame, accessible title and close button. Pass the same artwork as the standalone screen to keep the two columns in a wide dialog. MyStudio uses `max-w-6xl` from 900px and hides the artwork on phones. Only the standalone page includes a back link.

#### Typography component

`public-packages/ui/src/typography`

Use the named variants instead of setting size by hand. Choose the appropriate heading level and check the [type scale](theme-reference.md#typography). `body1` is `{typography.body}`. `body2` and `small` are 14px. `caption` and `overline` are 12px. Overline is uppercase with wide tracking. `code` sits on `{colors.muted-foreground}` with `{rounded.sm}` and 6px horizontal padding. Color options are `default`, `muted`, `primary`, `destructive`, `success`, `warning`, and `info`.

#### Flex layout

`public-packages/ui/src/layout/flex`

`Flex` is the layout primitive. Direction, gap, and alignment use the spacing scale (`xs` through `3xl`). `FlexRow`, `FlexCol`, and `FlexStack` are the row, column, and stacked column. Gap defaults to `{spacing.md}` when a stack does not set one.

### Navigation and page chrome

In [Navigation](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#navigation), keep related parts beside the parent and import them from the same package entry. For example, `@mystudio/ui/sidebar` provides `Sidebar`, `TeamSwitcher`, `NavMain`, `SidebarNavigationList`, `SidebarNavRow` and `NavUser`. These parts share the sidebar’s collapsed state. Each keeps its own Figma master, story and tests.

#### Sidebar

The [page and container designs](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5106-53229) share the navigation surface, selected item gradient and 48px icon rail. At base size, page navigation is 256px wide with a scrolling center. The 216px inset container fits its content. Only occupied slots get dividers. The 28px chevron button has a 36px hit area at the header divider or beside the first row. Keep the outer edge visible and honor reduced motion. See the [Sidebar API](../../public-packages/ui/README.md#sidebar).

#### Page frame

Use [PageLayout](../../public-packages/ui/src/layout/page-shell/PageLayout.tsx) for a single layout. MyStudio keeps one `PageShell` at the root and renders `PageFrame` in each route layout. The frame draws a skip link, the only `main` and page effects. Route layouts choose the [PageHeader](../../public-packages/ui/src/layout/header/PageHeader.tsx) and [PageFooter](../../public-packages/ui/src/layout/footer/PageFooter.tsx). Hide the footer in the portfolio editor. Supply account, language and permission-dependent controls from the app. Site pages keep their own branding and navigation.

#### Header

[Header](../../public-packages/ui/src/layout/header/Header.tsx) from `@mystudio/ui/header` accepts leading content, navigation, settings and actions. Choose the `public`, `studio` or `portfolio` context and a viewport preset. The host owns sticky positioning and menu behavior.

Pass `onSearch(query)` to Header or [PageHeader](../../public-packages/ui/src/layout/header/PageHeader.tsx) to show a search icon before the actions. It opens and focuses the shared SearchBar. Enter submits the query. Escape closes the field and returns focus to the icon. Use `searchLabels` to translate the search and close labels. Put custom controls in `actions`.

PageHeader uses [MobileMenu](../../public-packages/ui/src/navigation/mobile-menu/MobileMenu.tsx) below 768px. Its hamburger opens a full-height drawer from the left by default. From 768px up, the drawer closes and a transparent [NavigationMenu](http://localhost:6006/?path=/story/ui-layout-header-page-header--with-dropdown) shows direct links and dropdowns. The current link or its dropdown gets the selection highlight. Horizontal menu items have a 36px minimum height, with at least 44px for drawer links.

Use `navigation.action` for an underlined link with an up-right arrow at the end of the menu. Language and appearance controls precede the account on the right. Hover or activate the current mode to expand a vertical list of alternative modes and the settings palette. Show [Sign in](http://localhost:6006/?path=/story/ui-layout-header-page-header--signed-out) for visitors and the [profile menu](http://localhost:6006/?path=/story/ui-layout-header-page-header--signed-in) for members.

Use [Toolbar](../../public-packages/ui/src/actions/toolbar/Toolbar.tsx) for a group of controls. Import `Toolbar` and `ToolbarItem` from `@mystudio/ui/toolbar`. The [default toolbar](http://localhost:6006/?path=/story/ui-actions-toolbar--default) places `label` and an optional `icon` on the left. Either can appear alone. Supply `actions` for icon buttons on the right. Each action label names the button and provides its tooltip. Pass `tabs` and `tabsLabel` for a [centered second row](http://localhost:6006/?path=/story/ui-actions-toolbar--with-tabs). Set `separator` to draw a line between rows. Custom children alone keep their existing wrap or stacked layout. Use `variant="editor"` for page navigation and save actions or `variant="preview"` for device, zoom and appearance choices. ToolbarItem uses MenuItem for navigation and selection. Mark the current page with `aria-current="page"`, choices with `aria-pressed` and drawer triggers with `aria-expanded`. Use Button for commands such as Save and Add page.

Pass `items` and `aria-label` to [Menubar](../../public-packages/ui/src/overlays/menubar/Menubar.tsx) for a named navigation list. Each [MenuItem](../../public-packages/ui/src/overlays/menu-item/MenuItem.tsx) renders a link or button and marks the active page with `aria-current="page"`. [NavigationMenu](../../public-packages/ui/src/navigation/navigation-menu/NavigationMenu.tsx) uses `<Menubar nav>` inside its own navigation landmark and marks the current dropdown trigger with `data-active="true"`. Navigation bars use a 12px gap at default density, slightly wider lettering, the standard bottom accent on the selected item only and glow on hover. For command menus such as File and Edit, pass menu children directly to Menubar.

[MenuItem effects](http://localhost:6006/?path=/story/ui-overlays-menu-item--effects) use Button’s `effect`, `hoverEffect` and `borderEffect`. With `nav`, the current, open, hovered or keyboard-focused item shows a 3px bottom gradient by default. Set `borderAccent="none"` to hide the stripe. For a persistent stripe, MenuItem, Card and [Background](http://localhost:6006/?path=/story/ui-layout-background--custom-border-accent) accept an edge name or an object such as `borderAccent={{ position: "bottom", size: 3, gradient: "linear-gradient(90deg, var(--accent), var(--primary))" }}`. An edge name alone uses a 4px stripe from primary to accent.

The 2px keyboard focus outline sits inside the item and covers its selected border. Header navigation uses 14px medium labels and semibold for the current item. Long menus with search use 13px labels at tablet widths. Standalone tabs use 14px medium labels. Use `withBackground` to add a tinted panel around the group. Header menus are transparent by default. `layout="tabs"` uses equal columns and defaults to showing the panel. Set `withBackground={false}` to keep the grid without the panel.

#### Profile menu

[ProfileMenu](../../public-packages/ui/src/navigation/profile-menu/ProfileMenu.tsx) from `@mystudio/ui/profile-menu` opens a dropdown by default from a 40px avatar button. Use a 32px circular photo at every PageHeader width, with initials in a tinted circle when the photo is unavailable. Keep the border and elevation on the menu surface. Rows have no individual borders. Pass [localized link groups and a sign-out action](../../public-packages/ui/README.md#account-menu). The app supplies permitted destinations and handles the session. Use `presentation="panel"` for an embedded menu with custom children and a footer.

#### Footer

[Footer](../../public-packages/ui/src/layout/footer/Footer.tsx) from `@mystudio/ui/footer` arranges brand, navigation, settings and copyright in desktop rows or mobile stacks. Place the compact language selector beside theme mode and the appearance shortcut in the home and Studio footers. Keep the final row clear of floating actions.

#### Published page chrome

Use the site’s own navigation, page title, theme and language controls. Preserve the template’s type hierarchy and the author’s palette at every width. For sticky headers, test the first heading and anchor destinations with zoom and a wrapped navigation label. Check the [portfolio presentation guide](../../packages/pageforge/docs/portfolio-presentation.md) for renderer-specific rules.

### Display and media components

#### FolderStack

[FolderStack](../../public-packages/ui/src/collections/folder-stack/FolderStack.tsx) from `@mystudio/ui/folder-stack`

Layered folder tabs. Selecting a tab brings its layer forward and dims the rest. Hover previews a tab without selecting it. A reset control (with an accessible `resetLabel`) clears the selection and returns the stack to its resting layers. Selection and reset must be reachable by keyboard.

#### Steps

[Steps](../../public-packages/ui/src/collections/steps/Steps.tsx) from `@mystudio/ui/steps`

Use numbers for a sequence or icons for named sections. The current marker takes the primary color and a soft glow. In a sidebar, space the markers across its full height and extend the connectors between them. Allow scrolling when the list needs more room. With the default vertical layout, widths below 6rem stack the marker above the label and hide the connector. Set `direction="horizontal"` for a row of markers above their labels. The row scrolls sideways when space runs out. In Appearance, selecting a step scrolls to the section and scrolling updates the current step. Keep Reset beside the search field and use the medium corner radius for the field.

#### Timeline

[Timeline](../../public-packages/ui/src/collections/timeline/Timeline.tsx) from `@mystudio/ui/timeline` with `@mystudio/ui/timeline-item` children

A left connector line with one marker per entry. Markers are small filled dots on the connector. The active or current entry takes the accent marker and stronger text. Items keep 16px padding and vertical rhythm. Connectors use the hairline color, never the accent.

#### Media

`@mystudio/ui/media`, `@mystudio/ui/iframe-preview` and `@mystudio/ui/location-map`

Every external or embedded source defines five states: **preview** (stable aspect ratio, reserved height), **consent** (explain the third-party source and ask before loading), **loading**, **error** (message and safe retry or a link out), and **external source** (label the origin). Never stretch or crop screenshots until the UI becomes misleading. Map frames use the 400px, 12px-radius frame. Do not show blurred private screenshots in public cards.

#### Data display

`@mystudio/ui/data-table`, `@mystudio/ui/collection-grid` and `@mystudio/ui/list`

Tables use semantic tokens with a hairline header, tabular numerals, and a sticky header when scrolling. Filters sit above the data and show active filters as removable tags. Lists reuse Card or Item rows. Every collection defines its **empty state**: an explanation, a clear action if allowed, and no fabricated records.

### Chat and companion components

`public-packages/ui/src/chat`

Compose [ChatWindow](../../public-packages/ui/src/chat/chat-window/ChatWindow.tsx) with `@mystudio/ui/chat-input` and `@mystudio/ui/chat-starters`. Keep requests, permissions and persistence with the host. Existing Studio and visitor screens still use legacy chat contracts.

#### Chat contracts

- **Composer** shows three draft lines in inline and stacked layouts, with scrolling for longer messages. Enter sends, Shift+Enter adds a line and Stop returns focus to the draft. A starter fills the draft without submitting.
- **Feature guide and starters** use the shared effect compositions on individual cards. Use `ChatStarterItem` for one suggestion and `ChatStarters` for a collection. Both come from `@mystudio/ui/chat-starters` and use `detail` for the supporting text. The guide uses a labelled bell-off button to turn off automatic tips.
- **Messages** use `ChatBubble` from `@mystudio/ui/chat-bubble`. Add `sender` and `time` for the message header, `status` for received messages and `delivery` for sent messages. System lines stay plain. All bubbles use the active brand tint, with a stronger fill and border for sent messages. Set `arriving` only for new items. Keep keys stable during streaming. History stays still.
- **Conversation details** use a small monospace note with a transparent background. An optional info button reveals the detail and closes it with Escape.
- **Conversation layout** keeps 6px between the thread and composer. Scrollable threads use a short edge fade where there are more messages to reveal.
- **Motion** uses a 200ms fade and 6px rise for new messages and notices. Respect reduced motion for entrances and the dots in `@mystudio/ui/chat-typing`.
- **Companion** uses `@mystudio/ui/agent-companion` and `@mystudio/ui/agent-notice`. The floating Studio launcher starts at [60 px](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4390-5924) on the homepage and in Studio. The dock and Theme settings share a 16 px zoom step and a 48–208 px range. Preserve saved sizes and positions. The notice carries `shadow-md`. Keep the wrapper transparent.
- **Neutral assistant** uses `agent="neutral"` on the avatar, companion or guided companion to omit the product badge and accessories. Supply the host’s translated name. Studio remains the default avatar.

### Sections and page compositions

#### Section library

Find the [section primitives](../../.agents/skills/using-mystudio-ui/references/CATALOG.md#sections) in `public-packages/ui/src/sections`. Use `Card` for service items and `RadioButton` for labelled choices in `RadioGroup`. Pass the form name and selected value to the group. Existing `SectionCard` wrappers and custom `RadioGroupItem` labels remain supported.

Use `@mystudio/ui/section` for the shared frame. It accepts a background, header, cover, content and footer. Keep screen-specific headings, item counts and calls to action in the consumer.

The [Engineer portfolio](../../packages/pageforge/src/editor/portfolio/EngineerPage.tsx) accepts `heroVariant="plain"` for a transparent, borderless introduction or `heroVariant="framed"` for a tinted panel with a border. The featured layout defaults to plain unless a background image or video needs the framed panel for contrast. Both variants keep the Selected work cards.

#### Homepage and reusable controls

The [homepage](../../apps/devstudio/src/features/platform/home/HomePage.tsx) introduces the product, shows websites and Studio, then lets visitors try a theme and browse the library before the FAQ and final action. Preview changes stay inside the preview. The app supplies localized copy, examples, routes and sign-in state.

| Need | Reuse | Keep with the consumer |
| --- | --- | --- |
| Expand questions | `@mystudio/ui/faq-list` | Translations, heading and page anchors |
| Browse examples | `@mystudio/ui/library-picker` | Item IDs, previews, results text and selected item |
| Try a theme | `@mystudio/ui/theme-choices` | Available options, current value and save behavior |

See the [component guide](../../public-packages/ui/README.md#reusable-page-controls) and [homepage checks](../testing/manual-testing.md#home).

#### PageForge builders

[Site Builder](../../packages/pageforge/src/editor/site-builder) manages the site and its pages. Selecting a page opens [Page Builder](../../packages/pageforge/src/editor/page-builder) to arrange sections. **Edit section** opens [Section Builder](../../packages/pageforge/src/editor/section-builder) for content and appearance. Keep the selected page, section and return action clear.

Inherit the site theme until a page or section sets an override. Verify that clearing the override restores inheritance. Changing Studio appearance must leave the website and its preview intact. Compare the same template, content and revision through preview, application, saved and reopened draft, and confirmed published output. Check neighboring sections for leakage. Use the [PageForge reference](../../packages/pageforge/README.md#section-builder-reference) for saved values, supported variants and inventory commands.

#### Functional sections

Use the shared section frame for reusable presentation. The feature supplies data, permissions, actions and [state handling](ui-review.md#theme-and-state-matrix).

| Feature | Interaction |
| --- | --- |
| Calendar and tasks | Preserve chronological order, show the active date and pair status colors with text or icons. |
| Boards | Keep the current column clear and make horizontal scrolling discoverable on mobile. |
| Fitness | Prioritize touch targets, completion and readable numbers for reps and time. |
| Jobs | Identify sources and access limits before an irreversible action. |
| Assistant | Distinguish loading, proposed changes and confirmed results. Label sources. |

### Website and app templates

#### Website templates

Templates are editorial compositions assembled from reusable sections. Each template has its own **independent brand identity** (palette, type pairing, imagery), expressed through `data-portfolio-theme` and section settings, not by forking shared components. A template never copies a shared control: it composes `public-packages/ui` components and sections, and it adds only a layout and art direction. Template starters live in `packages/pageforge/src/catalog/templates/block-templates.ts`.

The [Editorial Portfolio starter](../../packages/pageforge/src/catalog/templates/portfolio-starters.ts) uses PageForge's cover, split and flow layouts. The Split layout keeps the aside in view while the main content scrolls when the page container is at least 48rem wide. Below that width, the aside follows the main content in reading order.

#### App templates

For Studio editors, keep the workspace title, current selection, save status and preview together. For a schedule or tracking app, lead with the relevant date and task list, then open details for the selected item. Keep app-specific actions outside reusable template controls.
