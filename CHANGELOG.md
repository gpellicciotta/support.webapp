# Changelog
All notable changes to this project are documented here.

> See [change management guidelines](https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md)
> for the versioning and changelog conventions used across projects.
>
> Areas: `Tokens`, `Looks`, `Components`, `Shell`, `Modules`, `CLI`, and `Template` for the package,
> plus the standard areas such as `FrontEnd`, `DevEx`, and `Docs`.

---

## v1.2.2-pre

## v1.2.1 [released: 2026-12-31]
- Components: Fixed overlapping cards of dense tables with row buttons on touch screens.

## v1.2.0 [released: 2026-12-31]
- Components: Widened toasts, so a message keeps to one line wherever the screen has room for it.
- Components: Added Report an Issue with app-approved paths, context read at each opening, retry and discard confirmation.
  A persistent toast shows the issue ID, in the app's own toast region when it passes one. Every look has the header icon.
- DevEx: Checked keyboard focus on the visible face of compact row buttons.
- Components: Stacked activity and status in narrow table cards to keep enlarged text and controls visible.
- Components: Kept dense row clicks within their buttons and drew one focus ring without resizing the visible button.
- Components: Aligned table text and compact row buttons on one baseline and matched button widths within each column.
- Components: Centered selected text in card table toolbars and kept the full focus ring visible above adjacent cards.
- Components: Enlarged the report expand mark, aligned context in a two-column card and clarified the confirmation.
- Components: Stacked report context values below labels when enlarged text leaves insufficient column space.
- Docs: Designed Report an Issue with a header shortcut, optional context and a persistent confirmation showing the report ID.
- DevEx: Tagged each browser test with the projects it does not need; with the changes below, the full check takes 13 minutes instead of 34.
- DevEx: Split the browser tests over four parallel jobs in the GitHub checks, which the publish workflow now calls.
- DevEx: Raised the browser tests' parallel workers from two to four; `PW_WORKERS` still overrides the count.
- DevEx: Made the browser tests wait for the load event instead of network idle when they open a page.

## v1.1.1 [released: 2026-12-29]
- Docs: Narrowed the Markdown wireframe's side padding on phones, so its nested list fits its code words in wider monospace fonts.

## v1.1.0 [released: 2026-12-29]
- Components: Added [markdown.js](src/js/markdown.js), a safe Markdown renderer from plan with tables, quotes, and copyable code blocks.
- Components: Showed raw HTML and refused links in rendered Markdown as written, as inline code, each element whole up to its matching end tag.
- Components: Pinned Markdown bullets to discs, with open circles for nested bullets, even inside a host list.
- Components: Added [chat.js](src/js/chat.js), an assistant chat panel with streamed Markdown answers, a growing message box, Stop, Retry, and New conversation.
- Components: Added a list of open questions to the chat, each with its own answer box and kept draft.
- Components: Added loading of older messages near the top and a message search that jumps to a found message to the chat.
- Components: Changed the chat's default time format to show the date for messages of another day.
- Components: Changed the inline confirmation to show `Keep` before the confirming action, with wrapped buttons at the end edge.
- Components: Moved the Help page's section buttons and the release notes' show-more button to the end edge.
- Components: Gave the chat's steps summary and its question link a 44 px touch target.
- Docs: Added the mandatory layout rules for button order and search field text to the visual style guide, with a browser test.
- Docs: Allowed components a sticky position inside their own scrolling area, never over shell-positioned parts, with a browser test.
- Docs: Removed references to specific other projects and outdated "proposed" wording from the specs, the wireframes, and the gallery.
- Docs: Added the chat and DOM patching rows to the component catalog and a Markdown and chat section to the visual style guide.
- Docs: Clarified that form, card and row actions stay out of the Actions menu, and that only rows with several actions need a ⋯ menu.

## v1.0.0 [released: 2026-12-24]
- Components: Added sortable, filterable data tables with URL hash state, phone cards, UTC tooltips, and CSV export.
- Components: Added sticky total rows, column header help and links, and Load more paging below data tables.
- Components: Added list and map editor fields, `createListField` and `createMapField`, with optional reorderable list rows.
- Components: Added [chip-combo.js](src/js/chip-combo.js), a chip multi-select combo box with type-ahead, full option lists, and stacked reordering.
- Components: Made the chip combo explain refused text, keep its list beside its input, and keep list semantics.
- Components: **[breaking]** Moved screen actions into the top bar's Actions menu; only `visible: true` actions with a `visible-reason` stay buttons.
- Components: Anchored menus 4 px under their button, flipping or scrolling when space runs out, and added `attachMenus`.
- Components: Kept disabled menu items focusable with a `.menu__hint` reason, and added `.menu__label` and `.menu__group-label`.
- Components: Added `downloadAction` to [file-download.js](src/js/file-download.js), with Preparing, Downloaded, Save, and Try again toasts.
- Components: Showed field help as a tooltip on hover or focus first, and inline under its label on click.
- Components: Added `.form--columns` to align field labels in a start column with each control's first text line.
- Components: Added `icon-button--edge-start` and `icon-button--edge-end` to align icon buttons by their glyph at container edges.
- Components: Added a `gap` option to `attachTooltip` and `createTooltip`, and hid label tooltips while their menu is open.
- Components: Made all text and button labels wrap only between words, keeping every component's text inside its box at 200% text.
- Components: Kept components and the gallery whole at 320 px with text spacing, stacking labels and buttons as needed.
- Components: Aligned banner icons with the first text line, and wrapped chips and avatar stacks inside their container.
- Modules: Added [dom-patch.js](src/js/dom-patch.js) to patch DOM children in place, preserving focus, drafts, checks, and scroll.
- Modules: Made [data-loader.js](src/js/data-loader.js) keep content during refreshes, skip unchanged data, warn inline on failure, and pause after 401.
- Modules: Made [auto-refresh.js](src/js/auto-refresh.js) wait for each poll to settle, and added `pause()` and `resume()`.
- Modules: Exported `attachHelpToggle` from `field.js`, so editors without one control share the field help button.
- Modules: Added a version filter and text search with URL hash state to [admin-changelog.js](src/js/admin-changelog.js).
- Shell: Added [pane-resizer.js](src/js/pane-resizer.js) drag handles that resize the sidebar and side panel, remembering widths per app.
- Shell: Added `brandLogo` to show the app icon before the admin console title.
- Tokens: Added `--color-text-help`, `--field-text-inset`, `--target-floor`, and `--target-glyph-inset`.
- Tokens: Added minimum and maximum width tokens for the resizable sidebar and side panel.
- Looks: Added `icon-chevron-up` and `icon-app-settings` to every look, and drew the bright look's `icon-help` circle.
- Demos: Gave the portal shell demo an Actions menu with a Download summary action and a reasoned Publish button.
- Docs: Added [ui-wireframes.html](docs/design/ui-wireframes.html) with table, list and map, chip combo, Actions menu, and steady refresh screens.
- Docs: Limited the Actions menu rule to view-global actions, with one-action rows as buttons and paging below lists.
- Docs: Normalized LICENSE.md to the shared MIT text and added THIRD-PARTY-NOTICES.md.
- DevEx: Added a browser probe that fails on text escaping its box, and shared Playwright alignment and spacing helpers.
- DevEx: Made reload and wireframe checks ignore only requests that their own navigation aborts.
- DevEx: Made the generated-app integration test borrow Python and `node_modules` from the main checkout in worktrees.

## v0.6.1 [released: 2026-12-11]
- Shell: Landed hash-linked and `scrollIntoView()` targets clear of the sticky page-scroll top bar, and marked the `:target` with the selected ground.
- Components: Made [tooltip.js](src/js/tooltip.js) show a tooltip once a running popover show or hide ends, instead of throwing when a closing menu refocuses its trigger.
- DevEx: Capped Playwright at two workers (override with `PW_WORKERS`) and kept integration tests serial under `VITEST_MAX_WORKERS`.
- Template: Capped Playwright at two workers per run in generated apps; override with `PW_WORKERS`.

## v0.6.0 [released: 2026-12-03]
- Looks: Drew `--color-status-cancelled` gray as the muted text color in the neutral and template looks, instead of the danger color.
- Tokens: Required [contract.json](src/contract.json) `--color-status-cancelled` to stay at least 60 apart from `--color-danger`.

## v0.5.1 [released: 2026-11-24]
- Looks: Added the Hiscores podium app icon in all four styles and previewed it in the app icon gallery.

## v0.5.0 [released: 2026-11-24]
- DevEx: Replaced sibling-application references in source and test comments with app-neutral descriptions and added a neutrality unit test.
- Looks: Added seven admin console screen core icons to [contract.json](src/contract.json), every look sprite, and admin screen defaults.
- Components: Added `attachLabelTooltips` and `.tooltip--label` to [tooltip.js](src/js/tooltip.js), naming icon buttons and icon rail entries on hover and keyboard focus.
- Docs: Enforced non-touching borders via wrapping `gap` in [visual-style-guide.md](docs/specs/visual-style-guide.md), and fixed `.demo-status` top margin in [gallery.css](src/demo/gallery.css).
- Shell: Made the nav toggle draw the next step with the new core `icon-nav-collapse`, `icon-nav-hide`, and `icon-nav-close` glyphs, and added a two-state mode without the rail.
- Components: Aligned `.field__hint`, `.field__status`, and `.field__error` with button, link button, checkbox, radio, and switch label starts in [field.css](src/css/components/field.css), and framed gallery demo status bars in [gallery.css](src/demo/gallery.css).
- Modules: Added [admin-changelog.js](src/js/admin-changelog.js) for the shared admin Changelog screen on the release notes renderer, paged ten at a time.
- Modules: Added [admin-sessions.js](src/js/admin-sessions.js) for the shared admin Sessions screen with single, bulk, and expired revocation plus table multi-select.
- Modules: Added [admin-users.js](src/js/admin-users.js) for the shared admin Users screen with filters, paging, detail panel, creation, and deletion.
- Modules: Added [admin-broadcasts.js](src/js/admin-broadcasts.js) for the shared admin Broadcasts screen with compose, live preview, recipients, history, and retraction.
- Modules: Added [admin-system-events.js](src/js/admin-system-events.js) for the shared admin System events screen with filters, server paging, and JSON details.
- Modules: Added [admin-logs.js](src/js/admin-logs.js) for the shared admin Logs screen with indent-stripped entry cards, filters, and URL paging.
- Modules: Added [admin-overview.js](src/js/admin-overview.js) for the shared admin Overview screen with adapter-fed server facts and visibility-aware reload.
- Modules: Added [view-router.js](src/js/view-router.js) for routed views with sign-in guards, history, titles, route marks, and outside loads.
- Modules: Added [admin-console.js](src/js/admin-console.js) with screen registry, hash router, signed-out shell, and centered gate pages in [shell.css](src/css/shell.css).
- Modules: Added [table-state.js](src/js/table-state.js) with URL hash filter and page state, client slicing, server parameters, and pager wiring.
- Modules: Added [data-loader.js](src/js/data-loader.js) with loading, Retry, 401 Sign in, newest-wins cancellation, and quiet refresh states.
- Modules: Added [dom-builders.js](src/js/dom-builders.js) with `h`, `setChildren`, and catalog component builders, promoted from the admin consoles.
- Components: Added [help-page.js](src/js/help-page.js) and [help-page.css](src/css/components/help-page.css) with search, topic chips, FAQ, query links, and feedback mail links.
- Components: Added [inbox.js](src/js/inbox.js), [inbox.css](src/css/components/inbox.css), and the top-bar unread count button in [shell.css](src/css/shell.css).
- Modules: Added [notices.js](src/js/notices.js) to route app and sticky inbox notifications to shell banners and toasts.
- Modules: Added [action-registry.js](src/js/action-registry.js) to manage app and view actions, disabled reasons, state events, and `data-action` click delegation.
- Modules: Added [screen-action-bar.js](src/js/screen-action-bar.js) to render routed view actions in `.app__action-bar`, with disabled hints and empty-bar removal.
- Modules: Added [file-download.js](src/js/file-download.js) and persistent download actions in [toast.js](src/js/toast.js) that revoke URLs on dismiss.
- Components: Added [view-header.css](src/css/components/view-header.css) for screen titles and optional muted summary lines that collapse when empty.
- Shell: Added sidebar end lists, nav badges, brand logos, hidden top bar parts, and banner dismiss in [shell.css](src/css/shell.css).
- Components: Deferred blur validation in [field.js](src/js/field.js) until pointer release, so new error lines never shift pressed buttons.
- Modules: Added [install-prompt.js](src/js/install-prompt.js) to track installable and installed state and trigger browser install prompts.
- Components: Added [theme-boot.js](src/js/theme-boot.js) for pre-paint theme loading with legacy key migration, and account theme sync to [theme-switch.js](src/js/theme-switch.js).
- Template: Added `<meta name="color-scheme">` and the `theme-boot.js` pre-paint script to the starter [index.html](template/src/index.html).
- Components: Added the [release-notes](src/js/release-notes.js) renderer with filters, category and Breaking badges, area groups, status chips, and paging.
- Components: Added [page.css](src/css/page.css) for body text, headings, links, code, and a `[hidden]` guard sparing `until-found`.
- CLI: Normalized CRLF to LF in text integrity hashes, so LF and CRLF checkouts of vendored copies both pass.

## v0.4.0 [released: 2026-11-23]
- Docs: Followed support.js v4.0.0, which dropped its UI; the comparison now links its stylesheets at commit `7738fab`.
- Components: Added the entry list: log lines and events as spaced cards, with the message first and chips for time, severity, and source.
- Modules: Added `view.js` with `View` and `RoutedView`, the view lifecycle base promoted from Auth's `Component` and `AppView`, which support.js v4 removed.
- Shell: Added pull-to-refresh for installed apps, as `pull-refresh.js` and the `app__pull-indicator` overlay part, promoted from Auth's SPA.
- Looks: Added the core `icon-refresh` glyph to every look sprite, and the pull-to-refresh indicator now draws it.
- Modules: Added the Refresh pattern and `auto-refresh.js`, which polls while the tab is visible and reports returns, promoted from Auth's SPA.
- Docs: Added the Auth webapp audit, which ranks 18 UI and view parts and 7 admin screens to promote into the package.

## v0.3.0 [released: 2026-11-23]
- Looks: Refreshed the bright look with sea-tinted slate, cerulean blue, raspberry red, and self-hosted Lexend, keeping every contrast pair at AA.
- DevEx: Paused the page clock in the form spec's async check and valid submit tests, so a slow run keeps their busy states.
- DevEx: Set the `package-lock.json` root versions in both release version edits, so the lockfile tracks `package.json`.

## v0.2.1 [released: 2026-11-17]
- Components: Painted the forced colors focus outline in the `Highlight` system color instead of a mapped transparent outline.
- DevEx: Checked forced colors focus outlines against the platform's `Highlight`, which Linux Chromium renders at 0.8 alpha.

## v0.2.0 [released: 2026-11-17]
- Components: Gave banner actions one spacing step to the top, bottom, and end borders, wrapping them below multiline text.
- Components: Put labeled row actions on the row text's first baseline, and ended row actions at the row's end edge.
- Components: Added `.card__actions`, which flows static card buttons to the end edge instead of stretching them.
- Components: Colored the error summary title with the danger color and its links with the text color.
- Shell: Padded the top bar like the main area, so its title and content text share a start edge at every width.
- Shell: Pulled the top bar's first and last icon buttons outward by their glyph inset, so glyphs align with content.
- Looks: Redrew `icon-more` as vertical dots in every look's sprite.
- Docs: Moved the toolbar demo's overflow menu button to the end of the top bar.
- DevEx: Paused the page clock in the form spec's pending-check edit test, so a slow run cannot settle the old check early.
- DevEx: Paused the page clock in the form spec's submit-time check test, so the address is cleared before the send.
- Looks: Added 16, 48, and 96 px app icons, apple touch icons, and maskable install icons on opaque plates.
- Looks: Left the app icons out of releases, so `vendor` no longer copies every app's icons into each app.
- Docs: Documented the app icon styles, files, and adoption, and embedded the Lucide notice in the todos icon.
- DevEx: Declared the Pillow dependency of the app icon generator.
- Components: Dropped the border of read-only fields and inset field messages to align with the control's text.
- Components: Kept field rows at their natural height, so status and error lines sit one small step below the control.
- Components: Indented field group content from its legend, and gave selects a chevron inset like the collapsible's.
- Docs: Added a [Select section](src/demo/visual-style-gallery.html#select) to the gallery with every select state.
- Components: Gave link buttons side padding, and made badges smaller and lower with corners at least as round as controls.
- Components: Lowered switch tracks by 2 px and rounded them by one border width, keeping the thumb concentric.
- Components: Separated segmented options by a full spacing step and drew their focus glow inside, so outlines never touch.
- Components: Restyled tabs with top-only rounded corners and a straight primary bar on the divider, with inset focus.
- Components: Replaced the focus outline with a glow, a solid contour plus a soft halo, keeping a transparent outline for forced colors.
- Tokens: Added the `--focus-glow`, `--focus-glow-inset`, `--focus-glow-danger`, and `--focus-glow-danger-inset` base tokens.
- Components: Drew menu focus inside each item and widened menu side padding, so focus clears neighbors and borders.
- DevEx: Made the browser verifier check glow contours at 3:1 against their ground and their halo.
- Looks: Added app icons for the planned quiz, stocks, calories, time, tools, and demos apps in all four styles.
- Looks: Added the shared hexagon app icons in four styles as SVG, PNG, and ICO, with a generator script and an [icon gallery](src/demo/app-icon-gallery.html).
- Looks: Refreshed the neutral look with slate grays and a brighter blue accent, keeping every contrast pair at AA.
- Docs: Recorded the Narrator and Edge check of the tooltip, which announces its name, role, and description once each.
- Components: Sized the account menu's small avatar inside its round button, which it overhung by 2 px per side.
- Docs: Rewrote source comments that named sibling apps as generic rationale, keeping license notes.
- Components: Added `.detail-panel`, bordered `.list--facts` and `.list--compact` rows, `.chip--status` variants, and the [admin console demo](src/demo/shell-admin-console.html).
- Components: Added the filter `.toolbar`, `.pager`, bordered `.table__frame`, and table row hover and `aria-selected` states with gallery specimens.
- Components: Gave switches rounded-rectangle tracks with `--radius-control` and concentric thumbs instead of elliptical `50%` tracks.
- Docs: Planned auth's move to the neutral look, with an Admin Console rebuilt after ToDo's console.
- Template: Added the `generate-app` devops action, which creates an offline-ready app per look and shell options with a vendored design system.
- DevEx: Made browser verification wait for complete look stylesheet loads before inspecting rendered pages.
- Shell: Renamed demos to list editor, toolbar, single screen, and portal examples, with descriptive gallery links.
- Docs: Explained component purposes, look choices, and shell layouts without requiring knowledge of existing applications.
- Shell: Spanned the top bar and the action bar over every wide column, with the sidebar and side panel between them.
- Shell: Added the `app__nav-toggle` hamburger, which cycles the wide sidebar through open, an icon rail, and hidden.
- Shell: Opened the sidebar as a drawer under the top bar below 64rem, with a backdrop, Escape, and focus return.
- Modules: Added `attachAppNav` in `app-nav.js`, which drives the nav toggle through `aria-expanded`, `hidden`, and the popover state.
- Looks: Added the core `icon-nav-menu` glyph, three horizontal lines, to every look's sprite.
- Docs: Moved the admin console demo's brand into the top bar and its page title into the content heading.

## v0.1.0 [released: 2026-11-13]
- Modules: Shared field, form, and toast announcements through one polite live region per document.
- Modules: Added app-scoped theme preferences and user-controlled worker updates, including reload prompts after activation in another tab.
- Components: Added native checkbox multi-select with Shift ranges, mixed select all, announced counts, and bulk action events.
- Components: Added accessible tooltips with focus, hover, Escape dismissal, reversible controllers, and a fallback for unavailable popover methods.
- Components: Added labeled native progress bars and decorative status spinners that stay static under reduced motion.
- Components: Added non-interactive badges for counts and labeled statuses, with neutral, success, warning, and danger tones.
- Components: Added native lists, description pairs, and captioned data tables with scoped headers and contained keyboard-accessible scrolling.
- Components: Added the floating action button with accessible states, gallery specimens, and shell overlay placement above bottom bars.
- DevEx: Synchronized gallery look checks with stylesheet loading and color transitions before measuring dimensions and accent colors.
- Components: Added accessible tabs with automatic activation, arrow navigation, disabled states, reversible enhancement, and responsive gallery specimens.
- Components: Added accessible native switches with keyboard support, system-palette focus, disabled and invalid states, and position-based state cues.
- Components: Added loading feedback with polite status, busy content regions, and static skeleton rows for slow lists.
- Components: Added the collapsible and the account menu, with initials or person icon, current route mark, and gallery sections.
- Modules: Added `attachCollapsible` in `collapsible.js`, `attachAccountMenu` and `initialsOf` in `account-menu.js`, and `align` to `attachMenu`.
- Shell: Added `shell.css` with optional areas, both scroll modes, width options, safe-area padding, and a skip link.
- Shell: Added demo pages for the todos.webapp, counters, meteo, and family-portal setups, linked from the gallery.
- Components: Moved the fixed position of the toast region into `shell.css`, the only stylesheet with fixed or sticky positions.
- DevEx: The browser verifier checks the shell demo pages and waits for color transitions before measuring contrast.
- Components: Added toasts with Undo, persistent toasts, Ctrl+Z, modal holding, and a gallery section with a working toaster.
- Modules: Added `createToast` in `toast.js`, with a deprecated `createToaster` alias, and `createLiveRegion` in `live-region.js`.
- Components: Added menus and popovers with gallery sections, roving focus, type-ahead, and light dismiss.
- Modules: Added `attachMenu` in `menu.js`, `attachPopover` in `popover.js`, and RTL-aware `anchorPanel` in `anchor.js`.
- Components: Moved menus and popovers from `hidden` to the native `popover` attribute, with top layer and light dismiss.
- Modules: `attachPopover` and `attachMenu` add `popover="auto"` and the trigger link, keeping `anchorPanel` placement.
- Components: Added native dialogs, responsive sheets, inline confirmations, and typed-word gallery examples with keyboard and focus management.
- Looks: Added bright with accessible accents, cascade-tested light fallbacks, system fonts, attributed glyphs, and gallery controls.
- Components: Added fields, checkboxes, radios, field groups, forms, and error summaries, with help toggles, validation states, and gallery sections.
- Modules: Added `createField` and `attachField` in `field.js`, and `attachForm` in `form.js`, with error summaries and busy states.
- Components: Fixed hidden banners, which their flex display showed.
- DevEx: Made the verifier skip controls in disabled fieldsets, and the warm season check wait for the look stylesheet.
- Components: Added cards, distinct tile sizes, and avatars with fallbacks, stacks honoring explicit sizes, and gallery specimens.
- Looks: Added warm with seasonal accents, self-hosted fonts, its glyph sprite, gallery controls, and a complete look template.
- Template: Added optional role mappings, variant examples, and complete token and core glyph contract checks.
- Components: Added empty states with up to two actions and container-responsive row layouts with keyboard-accessible trailing actions.
- Components: Added the link button with five states, accessible targets, source underline spacing, gallery specimens, and browser coverage.
- Components: Added the button, icon button, chip, segmented control, and banner, with the global focus ring and gallery sections.
- Components: Added the `.icon` class with three sizes, the `createIcon` builder, the neutral sprite, and sprite checks in the tests and verifier.
- FrontEnd: Added the visual style gallery with look and theme switchers, specimens of every token group, and the [visual style guide](docs/specs/visual-style-guide.md).
- DevEx: Added the browser verifier for status, loading, errors, overflow, contrast, targets, and focus, and widened desktop tests to 1440 px.
- DevEx: Added the GitHub Packages publish workflow for published releases, documented the release flow, and declared the changelog areas.
- CLI: Added `vendor` and `check` commands, with a hashed package manifest, the `design.json` pin, and integrity and conformance checks.
- FrontEnd: Added flat translation catalogs, parameter interpolation, and scoped translation of text, accessibility labels, tooltips, and placeholders.
- FrontEnd: Added shared base tokens, a machine-readable contract, the neutral look, self-hosted Inter, and contrast and conformance checks.
- DevEx: Added npm tooling, isolated tests with automatic browser-server ports, a static server, bootstrap automation, and continuous integration.
- Docs: Accepted the ADRs, roadmap, and specifications after review round 2, renaming three ground tokens.
- Docs: Recorded the decisions on look names, `data-accent` variants, per-look sprites, shape details, and the copy step in the ADRs.
- Docs: Revised the eight ADRs and the [roadmap](docs/roadmap.md) after review round 1, and added the [component catalog](docs/specs/components.md) and [naming conventions](docs/specs/naming.md).
- Docs: Added [devops.py](scripts/devops.py) with a one-command release, excluded `CHANGELOG.md` from `lint-markdown`, and required Python 3.15.
- Docs: Updated to dev-guidelines v2.0.0: restructured [devops.md](docs/devops.md), added agent instructions to [AGENTS.md](AGENTS.md), and required support.python v3.1.0 for `lint-markdown`.
- Docs: Added eight architecture decision records and the [roadmap](docs/roadmap.md) for building and adopting the design system.
- Docs: Added the [UI design comparison](docs/analysis/ui-design-comparison.md) of five sibling apps, from tokens to app shells.
- Docs: Created the project with its requirements, documentation index, and planning store.
