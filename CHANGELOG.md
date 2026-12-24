# Changelog
All notable changes to this project are documented here.

> See [change management guidelines](https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md)
> for the versioning and changelog conventions used across projects.
>
> Areas: `Tokens`, `Looks`, `Components`, `Shell`, `Modules`, `CLI`, and `Template` for the package,
> plus the standard areas such as `FrontEnd`, `DevEx`, and `Docs`.

---

## v0.7.0-pre
- Components: Kept row-header and non-sortable data columns in table CSV export, omitting Actions without shifting array-row values.
- Components: Added a sticky total row, header help at the column edge and in the first card, header label links beside sort buttons, and Load more paging to data tables.
- Components: Added list and map editor fields, `createListField` and `createMapField`, promoted from modernize.server `ba7a8ae9`.
- Modules: Exported `attachHelpToggle` from `field.js`, so editors without one control share the field help button.
- Components: Scrolled opened field help into view, so a help button near the bottom edge never opens help off-screen.
- DevEx: Made reload specs ignore only requests their own reload aborts, so an in-flight icon sprite no longer fails them.
- Modules: Added [dom-patch.js](src/js/dom-patch.js) to patch DOM children in place while preserving focus, drafts, checks, scroll, and recorded listeners.
- Modules: Made [data-loader.js](src/js/data-loader.js) keep content during refreshes, skip unchanged data, delay first-load status 300 ms, and warn inline on failures.
- Modules: Made [auto-refresh.js](src/js/auto-refresh.js) wait for each poll promise to settle and added `pause()` and `resume()`.
- Components: Wrapped an avatar stack onto more rows when large text makes its portraits wider than the container.
- Docs: Kept the gallery's Look and Accent selects inside a 320 px viewport at 200% text.
- Tokens: Added `--color-text-help` to every look, defaulting to `--color-text-muted`, for field help text.
- Components: Kept help buttons beside labels, previewed help on focus too, and styled `.field__help` in `--color-text-help`.
- Components: Gave a column-form counter its own track beside the hint when the field has a help button, so they never overlap.
- Components: Opened column-form help right under its label, wrapping inside the label column, so hints stay under the control.
- Components: Stacked a reorderable chip combo's chips one per row, with Move up and Move down buttons.
- Looks: Added `icon-chevron-up` to every look's sprite and to the core icon list.
- Docs: Put Load earlier and Load more below the list they page, out of the Actions menu.
- Docs: Limited the Actions menu rule to view-global actions, and showed a row's single action as one button.
- Components: Added `role="list"` to the chip combo's markerless chosen-chip list so screen readers keep list semantics.
- Docs: Removed the manual Refresh item from the Actions menu wireframe's Sessions place, matching the Refresh pattern.
- Components: Added sortable, filterable data tables with URL hash state, responsive cards, UTC tooltips, and CSV export.
- Components: Opened the chip combo's full option list on click or tap, so touch users see choices without typing.
- Docs: Wrapped long chip labels in the chip combo wireframe status line, preventing 320 px overflow at 200% text.
- Docs: Drew a task detail in [ui-wireframes.html](docs/design/ui-wireframes.html) that refreshes in place, pauses after a 401, and shows UTC tooltips.
- Docs: Drew the Actions menu wireframe's more icon as vertical dots, matching `icon-more` and the visual style guide.
- Components: Stacked field help toggles below their label below 12em so labels stay whole at 200% text.
- Components: Kept help page and nested card words whole at 320 px with 200% text and text spacing.
- Components: Kept menu, popover, tooltip, toast, account menu, and detail panel text inside its boxes at 200% text.
- Components: Kept form, field, field-group, segmented, and switch text inside its boxes at 320 px with 200% text.
- Components: Kept inbox rows, release notes, and page headings inside their boxes on phones with 200% text.
- Components: Grouped chip combo buttons so they wrap below the label together, keeping labels whole at 200% text.
- Components: Made the chip combo show and announce why typed text cannot be chosen, with reasons from `exclude`.
- Components: Hid a chip combo option's value line when its label already starts with that value.
- Components: Kept banners, top bars, help steps, headings, inline code, and summary tables inside their boxes at 200% text.
- Components: Kept the chip combo list inside the viewport and next to its input, placing it again after its options render.
- Components: Kept chip combo buttons on one row, level with a wrapped label's first line.
- Tokens: Added `--target-floor`, the 44 CSS px touch target floor a narrowed target never goes below.
- Components: Aligned banner icons with the first text line instead of centering them beside wrapped text.
- Components: Made library text and button labels wrap only between words at 200% text, replacing `overflow-wrap: anywhere` with `break-word`.
- Components: Kept selection rows and entry-list chips inside their boxes at 320 px with 200% text and text spacing.
- Components: Made chips stop at their container's width and wrap their text between words.
- DevEx: Added a browser probe that fails on text escaping its box in the gallery, the wireframes, and the help page.
- Components: Kept chip-combo buttons beside a wrapped label, and help page steps inside their card at 200% text.
- Components: Made `.form--columns` labels wrap only between words, stacking a label above its control when a word does not fit.
- Components: Added `.form--columns` to align field labels in a start column with each control's first text line.
- Looks: Drew the bright look `icon-help` with its circle, as the neutral and warm looks do.
- Docs: Normalized LICENSE.md to the shared MIT text and added THIRD-PARTY-NOTICES.md.
- Looks: Added the core `icon-app-settings` sliders to every look and the icon gallery.
- Tokens: Added `--target-glyph-inset`, the gap between an icon button's touch target and its glyph, and made the shell use it.
- Components: Added `icon-button--edge-start` and `icon-button--edge-end` to align an icon button by its glyph at a container edge.
- Tokens: Added `--field-text-inset`, the inline inset of text inside field controls, so message lines outside a `.field` wrapper can align with control text.
- DevEx: Added reusable Playwright helpers for alignment, spacing, and field text positions.
- Shell: Added `brandLogo` to show the app icon before the admin console title.
- Modules: Added a version filter and text search toolbar with URL hash state to [admin-changelog.js](src/js/admin-changelog.js).
- Components: Hovering a field help button now previews collapsed help. Clicking still toggles inline help.
- Shell: Added [pane-resizer.js](src/js/pane-resizer.js) drag handles that resize the sidebar and side panel and remember each width per app.
- Tokens: Added `--width-sidebar-min`, `--width-sidebar-max`, `--width-side-panel-min`, and `--width-side-panel-max` to bound the resizable panes.
- Docs: Added a shared [ui-wireframes.html](docs/design/ui-wireframes.html) page with one theme and start-state control, a screen index, and scoped screen scripts.
- DevEx: Fixed the gallery button-alignment checks to cover both the stacked form and the column form.
- Gallery: Attached the column form Title field, so its help toggle collapses on click and previews its help on hover.
- Components: Opened the field help preview 4 px below its button, and dropped it from the button description while help is expanded.
- Components: Added a `gap` option to `attachTooltip` and `createTooltip`.
- Docs: Drew the chip combo box in [ui-wireframes.html](docs/design/ui-wireframes.html) with plan's Needs, Agents, and agent-model uses.
- Components: Added [chip-combo.js](src/js/chip-combo.js), a chip multi-select combo box with type-ahead over labeled array or async choices.
- DevEx: Made the generated-app integration test borrow Python and `node_modules` from the main checkout when a worktree lacks them.
- Docs: Added an anchored Actions menu wireframe with download states, promoted from modernize.server commit `4bf44532`, for design approval.
- Docs: Added the Actions-menu rule to the visual style guide: every screen action and view option goes in its Actions menu, while tables keep their sort headers and phone Sort by select.
- Docs: Drew the screen action bar in the Actions menu wireframe, where actions with a `visible-reason` also show as bar buttons, and kept it whole at 200% text.
- Docs: Kept every action in the wireframe's Actions menu, put Delete task last, and kept dates and Sort by whole at 320 px.
- Components: Made [screen-action-bar.js](src/js/screen-action-bar.js) list every screen action in the top bar's Actions menu; only actions with `visible: true` and a `visible-reason` still show as bar buttons, so apps must mark them.
- Components: Kept the action bar's authored footer, grouped its buttons at the end edge, and hid the ⋯ while a route has no actions.
- Components: Anchored menus 4 px under their button with `data-menu-align="end"`, scrolling on the roomier side when neither side fits, and added `attachMenus`.
- Components: Hid label tooltips in [tooltip.js](src/js/tooltip.js) while their trigger's menu or popover is open, so open menus never sit over a button's tooltip.
- Components: Kept disabled menu items focusable with a `.menu__hint` that says why, and added `.menu__label` and `.menu__group-label`.
- Components: Added `downloadAction` to [file-download.js](src/js/file-download.js), with Preparing, Downloaded, Save, and Try again toasts that keep file names whole.
- Demos: Gave the portal shell demo an Actions menu, a Download summary action, and Publish as its one reasoned bar button.
- Docs: Added Mode twins to the wireframe's log Actions menu, as the human decided for W6.
- Docs: Added the list and map editor field screen to [ui-wireframes.html](docs/design/ui-wireframes.html#wf-list-map), promoted from modernize.server commit `ba7a8ae9`.
- Docs: Drew plan's Needs, Agents, and Agent models pickers in the list and map screen, composed from the chip combo box.
- Docs: Showed plan's settings table as labeled cards below 40rem, with wrapping help rows.
- DevEx: Stopped the wireframe page checks from counting requests that a navigation aborts as errors.
- Docs: Stacked the list and map screen's form labels that do not fit, and kept its words whole with 200% text.
- Docs: Kept the list and map screen's errors, read-only rows, and card help rows in their boxes, and made `setError` return its row.
- Docs: Spanned opened card help rows, kept map error words whole at 320 px, and kept map Escape in step with form data.
- Docs: Kept hidden list and map errors hidden below 16rem, restored list errors on Escape, and kept map row notes whole.
- Docs: Wrapped read-only map values, placed open column-form help above list and map editors, and cleared stale list duplicate errors on remove.
- Docs: Added `role="list"` to the list and map wireframe's markerless lists, placed open card help above Value, labeled read-only map values, and kept version numbers whole.
- Docs: Grouped `file://` picker chip buttons with break chances matching `#wf-chip-combo`, made hint tokens breakable, updated pickers copy for click-to-open, and scrolled opened form help into view.
- Docs: Applied round 12 to the list and map wireframe: add rows first, reorderable Project roots, full picker lists, plain inline help with tooltips, phone headings, and stacked Agents chips.
- Docs: Aligned the list and map settings table's help buttons on the Name column's end edge, and opened form help under its label, inside the label column.
- Docs: Let the list and map screen use field.css and form.css help placement and the chip combo's up and down move buttons, as T0397 and T0398 define them.
- Docs: Made the list and map screen's Copybook libraries reorderable, as in the gallery, since its folders are searched in order.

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
