# Visual Style Guide
Principles, token groups, patterns, and the shell of the shared design system, with links to the gallery.

- Style sheet: [style.css](../../src/css/style.css), imported by each look's `index.css`.
- Gallery: [visual-style-gallery.html](../../src/demo/visual-style-gallery.html), served by `python scripts/devops.py serve`.
- Component catalog: [components.md](components.md).
- Looks: [neutral](looks/neutral.md), [warm](looks/warm.md), [bright](looks/bright.md), and the [look template](../../src/looks/_template/README.md).

---

## Principles
- Start each sentence on a new line in all short UI text, including hints, messages and questions.
- One system serves multiple apps; apps vendor it instead of copying files ([ADR-0005](../adrs/ADR-0005-distribution-and-versioning.md)).
- Components and pages use semantic role tokens only; primitives stay private to their look.
- Light and dark themes redefine semantic tokens only; `data-theme` overrides the system preference.
- Primary fills require 4.5:1 label contrast; primary icons and borders require 3:1 against their grounds.
- Use link tokens for text; primary is an action fill and icon role, without a universal text contrast guarantee.
- Every text pair reaches WCAG 2.2 AA, every target reaches 44 px, and every control shows its focus.
- A look holds palette, fonts, shapes, and icons; its variants redefine semantic tokens only ([ADR-0002](../adrs/ADR-0002-looks.md)).

---

## Mandatory Layout Rules
These rules hold for every wireframe, component, demo, and app screen. [layout-rules.spec.js](../../tests/e2e/layout-rules.spec.js) enforces them.

- Buttons of a panel, form, dialog, card, or in-place question sit at its end edge, which is the right edge in left-to-right text.
  This holds for a single button too, such as the Help page's `Send Feedback` and the release notes' show-more button.
- `Cancel`, or its counterpart such as `Keep`, comes before the main action, so the main action is last.
- Text that explains the contents or the effect of what we type or choose in a search or filter field starts where the field text starts.
  This covers the hint, help, status, count, and error lines directly above or below the field.
  The field's label is not such text: it stays at the outer edge of the field.
- Buttons in the action bar sit in one `app__action-group` at its end edge.
  This holds for a single button and for view switches too.
- A screen that deviates states its reason in its specification, and the browser test names the exemption.

Known exemptions:
- An empty state centers its actions with its text.
- Filter chips, pagers, toolbars, selection bars, and the actions of a single row are not panel buttons; they follow their own sections.

**[Decided]** The inline confirmation puts `Keep` before its confirming action and keeps wrapped buttons at the end edge.
**[Why]** It was the one shared component that put the main action first, which made the chat's question differ from every other.
**[Alternatives]** We rejected keeping the destructive action first, because one order everywhere is easier to learn.

## Token Groups
[contract.json](../../src/contract.json) lists every token with its group and owner.
Base tokens live in [base.css](../../src/css/base.css); look tokens live in each look's `look.css`.
The gallery shows each group in the selected look and theme, with computed values.

| Group               | Intent and usage                                                       | Gallery                                                                                    |
| :------------------ | :--------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| Grounds             | Page and surface backgrounds; pick by elevation and state.             | [Grounds](../../src/demo/visual-style-gallery.html#tokens-grounds)                         |
| Text                | Body, muted, help, disabled, and link text; keep key text in body.     | [Text](../../src/demo/visual-style-gallery.html#tokens-text)                               |
| Lines and focus     | Dividers, control borders, and the focus ring color.                   | [Lines and focus](../../src/demo/visual-style-gallery.html#tokens-lines-and-focus)         |
| Main action         | The one primary action per view, with its states.                      | [Main action](../../src/demo/visual-style-gallery.html#tokens-main-action)                 |
| Danger              | Destructive actions and errors only, never decoration.                 | [Danger](../../src/demo/visual-style-gallery.html#tokens-danger)                           |
| Success and warning | Outcomes and cautions; pair the color with a label or icon.            | [Success and warning](../../src/demo/visual-style-gallery.html#tokens-success-and-warning) |
| Overlay             | Shadow tint and dialog backdrop.                                       | [Overlay](../../src/demo/visual-style-gallery.html#tokens-overlay)                         |
| Optional per look   | Accents, tones, and statuses a look may define; guard each use.        | [Optional per look](../../src/demo/visual-style-gallery.html#tokens-optional-per-look)     |
| Fonts               | Body, heading, and mono stacks, and the weight steps.                  | [Fonts](../../src/demo/visual-style-gallery.html#tokens-fonts)                             |
| Type                | The type scale, line heights, and letter spacing.                      | [Type](../../src/demo/visual-style-gallery.html#tokens-type)                               |
| Space               | Gaps, padding, and margins; use scale steps, never raw lengths.        | [Space](../../src/demo/visual-style-gallery.html#tokens-space)                             |
| Radius roles        | Corner radii by role, so a look can reshape all controls at once.      | [Radius roles](../../src/demo/visual-style-gallery.html#tokens-radius-roles)               |
| Lines               | Border widths and focus ring geometry.                                 | [Lines](../../src/demo/visual-style-gallery.html#tokens-lines)                             |
| Elevation           | Shadows for raised surfaces and overlays.                              | [Elevation](../../src/demo/visual-style-gallery.html#tokens-elevation)                     |
| Layers              | Stacking order; use the named layer, never a raw `z-index`.            | [Layers](../../src/demo/visual-style-gallery.html#tokens-layers)                           |
| Motion              | Durations, easing, and offsets; reduced motion zeroes the durations.   | [Motion](../../src/demo/visual-style-gallery.html#tokens-motion)                           |
| Sizes               | Touch targets, control heights, and icon sizes.                        | [Sizes](../../src/demo/visual-style-gallery.html#tokens-sizes)                             |
| Widths              | Content, column, and panel widths, and the page gutter.                | [Widths](../../src/demo/visual-style-gallery.html#tokens-widths)                           |

---

## Components
[components.md](components.md) is the catalog: keys, markup skeletons, variants, states, and accessibility minimums.
Each component gains a gallery section `id="{{key}}"` in the task that builds it.

### Dialogs and confirmations
Use the [Dialog section](../../src/demo/visual-style-gallery.html#dialog) for consequential actions and irreversible bulk operations.
- Modal: use a native `dialog.dialog` with a labeled title, body, and actions, following the catalog skeleton.
- In-place: use the [Inline confirmation section](../../src/demo/visual-style-gallery.html#inline-confirm) for a single item's question.
- Typed word: reuse `.field` inside the dialog; enable confirmation only when the input exactly matches the required word.
- Offer a backup before irreversible bulk deletion; explain what disappears and whether recovery exists.
- Prefer recycle-bin deletion with Undo when recovery is possible.

Import `openDialog` and `confirmDialog` from [dialog.js](../../src/js/dialog.js).
`openDialog(dialog, options)` returns a close function accepting a return value.
Options include `opener`, `initialFocus`, `modal` (default `true`), and `onClose(returnValue)`.
The element's owner document supplies focus management, including for injected test documents.
Escape and native cancellation return `cancel`; closing restores focus to a connected opener and removes listeners.
`confirmDialog` resolves `false` for `cancel` or an empty value, and `true` for any other value.
Use `data-dialog-close` buttons or a native `form method="dialog"` to return values.
Nested components can prevent their keyboard event to retain control of Escape.
Modal dialogs trap Tab; `modal: false` opens non-modally without trapping Tab.
Below 64rem, the modal becomes a full-height sheet; desktop dialogs remain centered.

Import `attachInlineConfirm(row, { onConfirm, onCancel })` from [inline-confirm.js](../../src/js/inline-confirm.js).
The row contains `data-inline-confirm-content`, its `data-inline-confirm-trigger`, and a hidden `data-inline-confirm` question group.
Label the group and use `data-inline-confirm-answer="yes"` and `data-inline-confirm-answer="no"` buttons.
Put the `no` button first and the `yes` button last; the group keeps them at its end edge.
Opening focuses the question; Keep or Escape restores the row and trigger focus.
Confirmation restores the row before invoking `onConfirm`; the caller performs the actual operation.
Call the returned controller's `destroy()` to restore content and remove listeners.
Typed confirmation remains caller-owned: check the exact word again in the action handler before executing an irreversible operation.

### Floating action button
Use the [Floating action button section](../../src/demo/visual-style-gallery.html#fab) for one primary action per screen.
Place a native `button.fab` directly inside `.app__overlays`, with `type="button"` and an action-specific `aria-label`.
Its icon is decorative; set `aria-hidden="true"` and `focusable="false"`.
Use `disabled` for unavailable actions and `hidden` while the action does not apply.
Prefer a labeled button when the icon cannot clearly convey the action.
The partial uses primary colors, a round shape, elevation, and the global focus glow.
The shell owns fixed positioning, bottom-bar offsets, safe-area spacing, and trailing content clearance.
Gallery specimens remain in flow; [shell examples](../../src/demo/visual-style-gallery.html#shell) demonstrate overlay placement.
Shared primary roles keep the floating action visually consistent with other primary controls.

### Menus and popovers
Use the [Menu section](../../src/demo/visual-style-gallery.html#menu) for a short list of actions or one choice.
Use the [Popover section](../../src/demo/visual-style-gallery.html#popover) for a small panel, such as filter choices.
- Menu items are buttons with `role="menuitem"`, or `role="menuitemradio"` and `aria-checked` for a choice.
- Mark disabled items with `aria-disabled="true"`, and destructive items with `.menu__item--danger`.
- Separate item groups with `.menu__separator` and `role="separator"`.
- Give a popover a `.popover__title` and end it with `.popover__actions`.

Import `attachMenu(trigger, menu, options)` from [menu.js](../../src/js/menu.js).
Enter, Space, ArrowDown, or a click open the menu at its first item; ArrowUp opens it at the last.
Arrows move with wrap, Home and End jump, and a letter jumps to the next item starting with it.
Enter, Space, or a click select an item; Escape, Tab, or an outside click close the menu.
Options are `onSelect(item, event)`, `anchor` (default `true`), `onOpen`, and `onClose(reason)`.

Import `attachPopover(trigger, panel, options)` from [popover.js](../../src/js/popover.js).
Escape, an outside click, or focus leaving the panel closes it.
The platform's light dismiss handles outside clicks and reports them to `onClose` as `outside`.
Closing returns focus to the trigger unless another control took it.
Options are `anchor`, `align` (`start` or `end`), `initialFocus`, `onOpen`, and `onClose(reason)`.
Both controllers return `open`, `close`, `isOpen`, and `destroy`; `attachMenu` builds on `attachPopover`.

Import `anchorPanel(panel, trigger, gap, align)` from [anchor.js](../../src/js/anchor.js).
It places the panel below the trigger, or above it when room runs out, inside the viewport.
Its alignment mirrors for right-to-left text.

Menus and popovers use the native `popover` attribute, so open panels sit in the top layer above sticky bars.
- Give the panel `popover` and an `id`, and give its trigger button `popovertarget` with that `id`.
- Without JavaScript, the trigger still opens the panel, and a click outside or Escape closes it.
- Both modules add `popover="auto"` and link the trigger as invoker when the markup lacks them.
- The modules keep `anchorPanel` for placement and take over trigger clicks to manage focus.
- Closed panels no longer use `hidden`; the modules remove it, and the styles still hide it.

#### Actions menu
Each screen lists its view-global actions and view options in one Actions menu.
A ⋯ icon button in the top bar, before the account menu, opens it with its end edge under the button's end edge.
The ⋯ hides while the screen has no actions; if it had focus, focus moves to `#main`.
- Actions do something, such as Download, Open task, or Delete.
- View options change what the screen shows, such as a sort order or a filter.
- A view-global action acts on the whole screen, such as Download or Delete of the screen's item.
- Keep controls that act on part of the screen where they act; never list them in the Actions menu:
  - An action on data or choices in a form or card is a control on that form or card, such as Save, a step's checkbox, or Run job beside its job select.
  - An action on one table row stays in that row, such as Remove.
- When in doubt, ask what the action needs: if that is chosen or shown in a form, card or row, the action belongs there.
- Put paging controls, such as Load earlier, Load more or a pager, below the list or table they page; never list them in the Actions menu.
- Put every view-global action and view option in the Actions menu by default.
- Keep a control visible only where it adds a lot of value, and state that reason in the screen's spec.
- A visible view-global action stays in the Actions menu too, so the menu lists every view-global action.
- Put downloads after a separator, below the other actions.
- Put a destructive action, such as Delete, last, in its own Danger section after a separator.
- Give a disabled item a `.menu__hint` that says why; it stays focusable, so keyboard users can read the reason.
- A log page keeps its mode switch and Live toggle visible, since readers use them while reading.
- A table keeps its sortable column headers, and below 48rem its cards keep a Sort by select, since sorting belongs to the rows it orders.
- A row with one action may show it as a button; a row with two or more must use its own ⋯ menu, holding only that row's actions.
- A card may collect secondary actions in its own ⋯ menu, but keeps an action visible beside the input it uses.
- A screen action also shows as an action bar button only with `visible: true` and a non-empty `visible-reason`.
- The screen action bar warns in the console about `visible: true` without a reason, and shows that action only in the menu.
- The action bar groups its buttons at its end edge, and the group wraps as a whole under the footer.

**[Decided]** The Actions menu holds view-global actions only; controls for part of the screen stay where they act.
**[Why]** One predictable place for screen actions, without moving row, step, card and form controls away from what they change.

### Data table
Use the [Data table section](../../src/demo/visual-style-gallery.html#table) for structured records that users scan, sort, or filter.
The sortable headers and the table sorting pattern were promoted from an app that already used them.
- Use native `table.table` markup with a `caption`, `<th scope="col">` column headers, and `<th scope="row">` row headers.
- Align the first lines of short and multiline cells. Keep badges and chips smaller on that baseline.
- Keep row actions in their row. Use `.button--row` for compact borders and `.table__row-button` for equal widths.
- Let single card actions use their natural width. Align Load more with the table’s end edge.
- Wrap tables in `.table__scroll` or `.table__frame`; use `.table__view` for sortable, filterable, card-responsive views.
- Import `createTable`, `attachTable`, `createTimeCell`, `attachTimeTooltips`, `populateSortSelect`, and `formatTableCsv` from [table.js](../../src/js/table.js).
- Sortable headers place a full-cell `.table__sort` button inside `<th scope="col">`, setting `aria-sort="ascending"` or `aria-sort="descending"` on the active column only.
- Text columns start ascending (`A to Z`); numeric, byte-size, and date columns start descending (`highest`, `largest`, or `newest first`).
- Non-default columns cycle first direction, opposite direction, then default; the default sort column toggles between its two directions only.
- Missing values (`—`, `null`, `undefined`, `NaN`) stay last in both directions, and ties keep original order.
- Every sort change announces politely through [live-region.js](../../src/js/live-region.js).
- Filters, active sort (`sort`, with `-` prefix for descending), page size, and client page persist in the URL hash query through [table-state.js](../../src/js/table-state.js) via `history.replaceState`.
- Non-default values only appear in the hash; default sort, page 1, and empty filters drop out.
- Filter text matches every space-separated word across filterable columns; non-sortable Actions columns never sort or filter.
- Clear filters appears in the toolbar only while a filter is active beside rows; the no-match empty state provides its own Clear filters button and returns focus to the filter input.
- Below `data-table-cards-below` (`48rem` by default) or whenever the table overflows its frame, `.table__view[data-table-cards]` renders each row as a labeled card and reveals a synchronized "Sort by" select (grouped per column above six sortable columns).
- Show local times in `<time class="table__time" datetime="{{utc}}" tabindex="0">` with one library UTC tooltip open at a time and a 44 px target on phones.
- Sticky `thead th` headers live in [shell.css](../../src/css/shell.css) and sit under `--_app-top-offset` in page-scroll shells.
- A row with one action may show it as a button; a row with two or more must use an anchored ⋯ Actions menu.
- A total row sums the filtered rows and sticks directly below the sticky header; in cards it leads as the Total card.
- Header help is a muted help icon at the header cell's end edge, after the column name.
  Hover and focus preview its sentence in a tooltip; a click opens it under the label. A help page uses a help link instead.
- A header label that links elsewhere keeps an icon-only sort button beside it, never a link inside a button.
- In cards, the first card showing a field puts the column help beside its label; later cards stay plain.
- A non-sortable data column keeps its card label and help; only an Actions column takes the card's action slot.
- Load more sits below the table with its status text; the last page keeps the button focusable and says why it is disabled.

**[Decided]** The total row, header help, and Load more were promoted from apps that already used them.
**[Why]** Those apps already ship them, so the shared table must offer them before an app adopts it.

**[Decided]** Header help sits at the header cell's end edge and follows the column name in Tab order.
**[Why]** In tables, help buttons aligned on one edge read as a column of controls, as in T0368's settings table.
The name must still be read before its help.

**[Decided]** In cards, column help sits beside the field label in the first card showing that field.
**[Why]** Help stays beside the label it describes, without repeating the same button on every card.

**[Decided]** A field that the Total card leaves out takes its help to the first data card.
**[Why]** Help must stay reachable on phones, and an empty total line would read as a missing value.

**[Decided]** The row header column labels the first data card's title, on its own line above it.
**[Why]** The Total card's title is its own label, and a label beside the title would read as part of it.

**[Decided]** A card title's column help opens right under its label, above the title.
**[Why]** Clicked help opens inline under its label everywhere, and the title must not split the button from its text.

**[Decided]** A numeric column with help ends its label against the help button, not where the numbers end.
**[Why]** The help button holds the end edge; only one of the two can, and every help button shares that edge.

**[Decided]** Opened header help has no background and uses the muted hint color.
**[Why]** Help reads like a hint, as T0397 decides for field help.

**[Decided]** Numeric, byte-size, and date columns sort descending on first click, and the default column toggles two states only.
**[Why]** Readers usually inspect the largest or newest entries first, and a third unsorted state on the default column is redundant.

**[Decided]** Narrow tables switch to labeled cards with one Sort by select below 48rem or on frame overflow.
**[Why]** Cards avoid horizontal scrolling and mid-word wrapping on phones while preserving every field label and sort order.

### Account menu
Use [the account menu](../../src/demo/visual-style-gallery.html#account-menu) at the end of the top bar ([ADR-0004](../adrs/ADR-0004-app-shell.md)).
- `.account-menu` holds a round `.account-menu__button` and a `.menu.account-menu__panel` with `popover`.
- The button shows an `.avatar--sm` face: initials when signed in, the `icon-user` glyph when signed out.
- The button's `title` and accessible name carry the user name, or `Not signed in`.
- An optional `.account-menu__name` line with `data-account-menu-name` and an id names the menu.
  Hide it with `aria-hidden="true"`; the menu's `aria-labelledby` still reads it.
- Items are links or buttons with `role="menuitem"`; the current route link carries `aria-current="page"`.

Import `attachAccountMenu(root, options)` from [account-menu.js](../../src/js/account-menu.js); it builds on `attachMenu`.
Options are `account` (`{name}` or nothing), `route`, `signedOutLabel`, `onSelect(item, event)`, `anchor`, `onOpen`, and `onClose`.
The controller adds `setAccount(account)` and `setRoute(route)` to the menu methods.
`setRoute` marks the item whose `href` attribute equals the route, so apps call it on navigation.
A link chosen by keyboard is followed through a click, which reaches `onSelect` once and can be cancelled.
`initialsOf(name)` returns the first letters of the first and last words.

**[Decided]** The menu aligns its end edge with the button, so `attachMenu` gained an `align` option.
**[Decided]** The name line sits inside the menu hidden from assistive technology, since a menu owns only items.
`attachAccountMenu` renders initials or the person icon; it does not accept an avatar image option.

### Notifications and toasts
Notifications follow three tiers, separating ongoing states, action feedback, and durable messages:
- Tier 1, banner: a lasting or urgent state, such as offline, an outage, or an account problem.
  Show the most severe banner only; danger banners alone use `role="alert"`.
- Tier 2, toast: brief feedback on the user's own action, with Undo when the action can be reversed.
- Tier 3, inbox: durable messages, such as broadcasts and finished exports; use [inbox.js](../../src/js/inbox.js) and the [inbox section](../../src/demo/visual-style-gallery.html#inbox).
- Toasts never enter the inbox, and banners never rotate on their own (WCAG 2.2.2).

Use the [Toast section](../../src/demo/visual-style-gallery.html#toast) for the toast specimens and a working toaster.
- Place one `.toast-region` with `role="region"` and `aria-label="Notifications"` in the shell overlay layer.
- Keep the message to one short sentence that names the object, such as "Task moved to the recycle bin."
- Offer at most one action, as a `.button--quiet`; Undo is the default label.
- Use a persistent toast only when the user must choose the moment, such as Reload for a new version.

Import `createToast(options)` from [toast.js](../../src/js/toast.js); `createToaster` is a deprecated alias.
- Options are `document`, `region`, `liveRegion`, `duration` (default 8000 ms), `max` (default 3), and `undoShortcut`.
- `show(message, settings)` returns a dismiss function.
  Settings are `onAction`, `actionLabel`, `persistent`, `undo`, and `onDismiss(reason)`.
- Reasons are `action`, `timeout`, `escape`, `overflow`, `dismiss`, and `destroy`.
- Expiry pauses while the pointer or focus is on the toast; Escape dismisses it, and focus returns.
- Toasts raised while a modal dialog is open wait until it closes, since the page behind is inert.
- With `undoShortcut`, Ctrl+Z or Cmd+Z outside text fields and modals runs the newest Undo.
  Other actions answer it only with `undo: true`; `undoLatest()` does the same from code.
- Action buttons carry `data-toast-action`: `undo` for Undo actions and `other` for the rest.
- To show one toast at a time, pass `max: 1`, so a new toast replaces the old one.

**[Decided]** Toasts default to eight seconds and at most three visible messages, allowing time to read feedback.
- Four seconds for plain feedback: rejected as a default, because short timeouts hinder slow readers.

Import `createLiveRegion(options)` from [live-region.js](../../src/js/live-region.js) once, at page load.
- It adds a polite `role="status"` region and an assertive `role="alert"` region, both `.visually-hidden`.
- `announce(message, { politeness })` clears the region first, so a repeated message is read again.
- Use the assertive region only for blocking errors; pass the announcer to `createToast` as `liveRegion`.
- Field and form defaults share these regions, creating them lazily if the page has no announcer yet.
- Repeated `createLiveRegion` calls share one pair per document; the first caller supplies placement and timer options.
- Each handle's `destroy()` releases ownership; the last release removes both regions and cancels pending messages.
- Custom field and form `announce` callbacks remain supported.
- Import document-level `announce(document, message)` from [live-region.js](../../src/js/live-region.js); the existing field export remains compatible.

### Icons
Each look ships one sprite, `looks/{{look}}/icons.svg`, with one 24-unit `<symbol>` per glyph ([ADR-0002](../adrs/ADR-0002-looks.md#icons)).
Every sprite provides the core ids that `icons` in [contract.json](../../src/contract.json) lists.
Components reference only core ids; apps may add local glyphs in their own sprite.

- Draw an icon with `<svg class="icon" aria-hidden="true" focusable="false"><use href="{{sprite}}#icon-{{name}}"/></svg>`.
- The plain class draws the md size; `icon--sm`, `icon--md`, and `icon--lg` pick a size token.
- The lg size uses `--icon-stroke-thin` when the look defines it.
- Glyphs carry no color; they follow the text color through `currentColor`.
- An icon that carries meaning alone sets `role="img"` and `aria-label` instead of `aria-hidden`.
- In script, call `setSpriteUrl` once with the vendored sprite path, then `createIcon(document, 'close')`.
- `createIcon` takes the name without the `icon-` prefix, plus `size`, `className`, and `label` options.
- `spriteIcon` is a deprecated compatibility alias; it goes away in the next minor release.
- Use `createIcon(document, 'app-settings')` for three horizontal sliders in every look.
  The existing `icon-settings` varies by look, including a gear in Bright.
- The [Icon section](../../src/demo/visual-style-gallery.html#icon) shows every size and every glyph.

**[Decided]** `createIcon` throws until the app calls `setSpriteUrl`.
- A default path: rejected, because a wrong path renders blank icons without any error.
- A default of the neutral sprite: rejected, because other looks would silently show neutral glyphs.

**[Decided]** The core list adds `icon-chevron-down` for disclosure toggles, such as the collapsible and select menus.

**[Decided]** The core list adds `icon-chevron-up`, the down chevron turned upside down, for the chip combo's Move up button.
**[Why]** A stacked chip list moves chips up and down, and each look draws its own glyphs.

**[Decided]** The core list adds `icon-nav-menu`, three horizontal lines, for the shell's nav toggle.
- `icon-menu`: rejected, because the warm look already draws a utensils glyph under that id.

**[Decided]** with the user on 2026-11-24: the core list adds three nav toggle glyphs that show what a press does.
Each draws the menu lines with a shortened bottom line and a symbol in the bottom-right corner.
- `icon-nav-collapse`: a left chevron, to narrow the sidebar to its icon rail.
- `icon-nav-hide`: a left chevron against an edge, to hide the sidebar.
- `icon-nav-close`: a cross, to close a two-state sidebar or the drawer.
- `icon-nav-menu` stays the glyph that shows the navigation.
- Glyphs of the current layout, such as a framed pane: rejected, because the user preferred the next step.
- A symbol beside full-height shortened lines: rejected by the user, who wanted the plain menu shape kept.

**[Decided]** with the user on 2026-11-23: the core list adds `icon-refresh`, one clockwise arrowed arc, for pull-to-refresh.
- `icon-sync-syncing`: rejected, because its two arrows mean a sync in progress, not a refresh.

**[Decided]** The core list adds seven admin console screen icons promoted from an app's admin console.
- `icon-overview`: dial gauge for the Overview screen.
- `icon-people`: two figures for the Users screen.
- `icon-sessions`: key for the Sessions screen.
- `icon-events`: pulse waveform for the System events screen.
- `icon-logs`: lined document for the Logs screen.
- `icon-broadcast`: megaphone with waves for the Broadcasts screen.
- `icon-note`: folded note for the Changelog screen.

**[Decided]** The core list adds `icon-issue-report`, a speech bubble with an exclamation mark, for Report an Issue.
**[Why]** Every app opens the same panel from its header, so every look must have the glyph.

### Focus
- One global `:focus-visible` glow marks focus, from [reset.css](../../src/css/reset.css).
- The glow is a solid `--focus-ring-width` contour in `--color-focus`, plus a soft halo at 20% of that color.
- The contour reaches 3:1 against every ground, also where the halo tints it.
- Danger buttons, icon buttons, menu items, and invalid controls glow in `--color-danger` with `--focus-glow-danger`.
- Components with their own shadow compose `var(--focus-glow)` before it, such as the elevated floating action button.
- Menu items and collapsible toggles touch their neighbors, so they glow inside the box with `--focus-glow-inset`.
- Menus add `--space-2` of inline padding, so the inset glow keeps clear of the side borders.
- A transparent outline stays in place, so forced colors mode, which drops shadows, paints it in a system color.
- `.is-hover`, `.is-focus`, and `.is-active` force a state on gallery specimens only; apps never set them.

### Text wrapping
- Library text wraps only between words, with `overflow-wrap: break-word`.
  A word breaks only when it is wider than its whole line, such as a long heading word at 200% text on a 320 px phone.
- Paths, URLs, and IDs break when they are wider than their line, so a chip or code sample still shows them in full.
- Text never escapes its own box or a clipping ancestor; only a scroll container may hold wider content.
  Truncate only where the design says so, with a visible ellipsis and the full text as tooltip and accessible name.
- A chip stops at its container's width and wraps its text between words.
  Entry-list chips may also break a long token, such as an email, beside their icon.
- Never set `overflow-wrap: anywhere` or `word-break: break-all` on a container.
  They let flex and grid items shrink below their words, so labels read as "R/e/t/r/y".
- A button label never breaks inside a word, even inside a container that breaks anywhere.
  The button grows instead, and `.card__actions` or the row around it wraps the button to a new line.
- A layout gives each text box room for its words, rather than squeezing a column narrower than a word:
  - `--gutter` stops at 5% of the viewport width, so 200% text on a 320 px phone keeps room.
  - Card padding stops at 7.5% of the viewport width, and nested cards ease padding below 12em for inner text.
    A card holding nested cards uses inline-size containment, so place it in a parent with a definite width.
  - Banner inline padding and icon gap stop at a viewport share, so text keeps room beside the icon.
  - `.list--facts` stacks each term above its value when the list is narrower than 16em.
  - `.chip-combo__chip` wraps its move and remove buttons below the label when they do not fit beside it.
  - `.selection` and `.entry-list__item` padding and the selection row gap stop at a share of the viewport width.
  - `.selection__row` stacks its checkbox above its words when the fieldset is narrower than 9em.
  - `.menu` and `.popover` clamp their minimum width to their container and viewport, and menu items wrap beside icons.
  - `.toast` wraps its action button onto a new end-aligned row instead of shrinking it narrower than its label.
  - `.detail-panel__title` wraps between words inside a flex header instead of clipping behind `white-space: nowrap`.
  - `.tooltip--label` ends an overlong icon-button label with an ellipsis so one-line tooltips never escape their box.
  - `.button` caps its inline size and inline padding on narrow screens so long labels stay inside their box.
  - `.form--columns` stacks every label above its control when the form is narrower than 16em.
  - `.field` stacks its help toggle below its label and its hint above its counter below 12em.
  - `.field-group` caps its indent at 5% of the viewport; `.checkbox` and `.radio` stack below 9em.
  - `.switch` stacks its track above its label below 11em, aligning messages with the stacked label.
  - `.inbox__item` stacks its body below the checkbox below 14em, and shrinks metadata chip text tracks beside icons.
  - `.release-notes` constrains its grid tracks to `minmax(0, 1fr)` and stacks status chip icons above text below 9em.
  - Below 12em, `.help-page` eases section and FAQ toggle padding and moves step markers inside so words stay whole.
  - `.app__top-bar` wraps its actions to a new row when brand and actions exceed the bar width.
  - Headings and inline `code` wrap with `overflow-wrap: break-word` in [page.css](../../src/css/page.css).

**[Decided]** Replace `overflow-wrap: anywhere` with `break-word` in every library and gallery stylesheet.
**[Why]** Reviews of T0367, T0369, and T0370 at 200% text found words broken mid-word, Retry included.
- `anywhere` everywhere: rejected, because it lets items shrink to one letter per line.
- `overflow-wrap: normal`: rejected, because a long path or URL would then overflow its box.
- Hyphenation with `hyphens: auto`: rejected, because it still splits ordinary words that would fit after a wider layout.

**[Decided]** Browser checks probe every gallery section and wireframe screen for text escaping its box.
**[Why]** The T0382 review found overflow that the mid-word probe missed, such as selection rows and clipped chips.
They run at 390 and 320 px with 200% text, with and without WCAG 1.4.12 text spacing.
Sections still failing are listed in [word-wrap.spec.js](../../tests/e2e/word-wrap.spec.js) with the task that fixes each.

### Controls
Buttons, chips, and segmented controls keep a 44 px target in every variant, including the small button.

### Badge
Use [badges](../../src/demo/visual-style-gallery.html#badge) for non-interactive counts and status labels.
The neutral `.badge` and `--count`, `--success`, `--warning`, and `--danger` variants always carry meaningful text.
Add context to numeric counts with visible text or a `.visually-hidden` word, such as “unread”.
Use spans without keyboard focus or actions; use chips for interactive labels and banners for notices.
**[Decided]** Use filled semantic badge tones and paired text tokens to meet contrast requirements.
Explicit status labels preserve meaning when tones coincide or forced colors replaces them.

**[Decided]** Badges use `--text-xs` and half-step block padding, so they sit lower than chips.
Their corners take the rounder of `--radius-chip` and `--radius-control`.
- A new `--radius-badge` token: rejected, because every look would need a value for one component.

### Controls and notices
| Key           | Use it for                                                    | Avoid it for                                      | Gallery                                                                 |
| :------------ | :------------------------------------------------------------ | :------------------------------------------------ | :---------------------------------------------------------------------- |
| `button`      | One action with a text label; the default marks the main one. | Navigation, which is a link.                      | [Button](../../src/demo/visual-style-gallery.html#button)               |
| `icon-button` | A frequent action whose icon is clear; toggles add a state.   | Rare or ambiguous actions, which need a label.    | [Icon button](../../src/demo/visual-style-gallery.html#icon-button)     |
| `link-button` | A secondary action with an underlined text label.             | Navigation, which needs an anchor.                | [Link button](../../src/demo/visual-style-gallery.html#link-button)     |
| `chip`        | Short metadata, removable values, and filter toggles.         | Actions, which are buttons.                       | [Chip](../../src/demo/visual-style-gallery.html#chip)                   |
| `segmented`   | One choice among 2 to 5 short options, all visible.           | Longer lists, which use a select or radio group.  | [Segmented control](../../src/demo/visual-style-gallery.html#segmented) |
| `banner`      | A lasting state of the page, above its content.               | Short confirmations, which are toasts.            | [Banner](../../src/demo/visual-style-gallery.html#banner)               |
| `switch`      | A binary setting that applies immediately.                    | Choices submitted together, which use checkboxes. | [Switch](../../src/demo/visual-style-gallery.html#switch)               |

- Button variants: default, `--secondary`, `--danger`, the `--secondary.button--danger` outline, `--quiet`, `--inverse`, and `--small`.
- A filled danger button confirms a delete; the danger outline starts one.
- `aria-disabled="true"` keeps a disabled button focusable, for example to explain why it is disabled.
- `--inverse` uses `--color-inverse`, or the text color when the look leaves it undefined.
  A look that defines `--color-inverse` must give it 4.5:1 against `--color-surface`.
- Icon buttons need an `aria-label` naming the action and its object, such as "Delete Groceries".
- Align a borderless icon button at a container edge by its glyph, not its touch target: add `icon-button--edge-start` or `icon-button--edge-end`.
  The modifier pulls the button outward by `--target-glyph-inset`; use that token, never a scaled `--target-min`, for the same gap elsewhere.
- Link buttons use underlined labels, transparent backgrounds, and link colors, with a 44 px target.
  The underline offset stays at `0.2em`, keeping the underline clear of the label.
  `--space-2` side padding keeps the label clear of the focus glow and of neighbors.
  Hover and active share `--color-link-hover`; focus uses the global glow, and native `disabled` prevents activation.
- Toggles set `aria-pressed`; pressed toggles take the selected ground and a primary border.
- Static chips are spans and never tab stops; filter chips are buttons with `aria-pressed`.
- Status chips use `.chip--status` with an icon shape and word; `.chip--warning` and `.chip--danger` color the icon.
- Overdue chips pair the danger color with an alert icon and a word, never color alone.
- A segmented control is a `fieldset` of native radios, so arrow keys move the choice.
  Disable one option with `disabled` on its radio, or the whole control with `disabled` on the fieldset.
  Options sit `--space-2` apart and draw outlines and the focus glow inside, so outlines never touch.
- Banners come in info, success, warning, and danger; only danger banners use `role="alert"`.
- A banner icon aligns with the first line of text rather than centering beside wrapped lines.
- A banner action keeps one spacing step to the top, bottom, and end borders, and wraps to the end edge.
  It wraps below the text whenever the text would need a second line beside it.
  Text keeps its full end inset, so text-only banners look unchanged.
- Forced colors mode drops shadows, so pressed chips and toggles thicken their border, and checked options gain one.
- Separate bordered controls and containers never touch borders; only shared dividers inside a list, table, or collapsible touch.
- Action rows and control groups space items with flex or grid `gap`, keeping first and last edges margin-free.

**[Decided]** Enforce border separation on action rows and control groups with wrapping flex or grid `gap`.
- Side margins on individual controls: rejected, because first and last items in a row must stay margin-free.

**[Decided]** One partial per key, so the icon button gets `icon-button.css` beside `button.css`.
- One shared controls file: rejected, because the naming link of ADR-0003 maps each key to its own file.

**[Decided]** The `segmented__options` wrapper separates the option track from the fieldset legend.
- Grid on the fieldset itself: rejected, because the rendered legend would sit inside the sunken track.

**[Decided]** The banner error variant is `banner--danger`, matching `button--danger` and the danger tokens.
- `banner--error`: rejected, because two names would mean the same role.

### Switch
Use a [switch](../../src/demo/visual-style-gallery.html#switch) for a binary setting that applies immediately.
Use a checkbox for choices submitted together. Keep the label unchanged when toggling.

**[Decided]** The catalog's native checkbox retains keyboard, form submission, and reset behavior without JavaScript.
Apply `role="switch"` to the input. Native `checked` owns the state; do not duplicate it with `aria-checked`.
Listen for the native `change` event when applying a setting.
The thumb changes position, so color alone never conveys the state.
Logical properties support RTL. No animation is used.

The label provides a 44 px target. Hover, active, focus, disabled, and invalid specimens use semantic tokens.
The low track is two border widths taller than `--space-5`.
Its radius is one border width above `--radius-control`, and the thumb radius stays concentric.
Use native `disabled`, including disabled fieldsets. Connect invalid controls to visible error text with `aria-describedby`.
Keyboard focus replaces the danger outline with the glow. Forced colors preserve the track, thumb, and focus outline.
Forced colors use `Highlight` for focus and a dashed `CanvasText` outline for invalid controls.

### Fields and forms
Fields, choices, and forms share markup for labels, help, character counts, errors, and asynchronous validation states.

| Key             | Use it for                                                        | Avoid it for                                      | Gallery                                                                 |
| :-------------- | :---------------------------------------------------------------- | :------------------------------------------------ | :---------------------------------------------------------------------- |
| `field`         | One labeled text input, textarea, or select with its messages.    | Choices among a few options, which are radios.    | [Field](../../src/demo/visual-style-gallery.html#field)                 |
| `checkbox`      | An independent yes or no choice, alone or in a group.             | Settings that apply at once, which are switches.  | [Checkbox](../../src/demo/visual-style-gallery.html#checkbox)           |
| `radio`         | One choice among options that need a full label each.             | Two to five short options, which are segmented.   | [Radio](../../src/demo/visual-style-gallery.html#radio)                 |
| `field-group`   | Checkbox groups, radio groups, and related fields under a legend. | A single control, which needs no fieldset.        | [Field group](../../src/demo/visual-style-gallery.html#field-group)     |
| `chip-combo`    | Several values from a known set, picked from a list or typed.     | One value, which is a select; free text lists.    | [Chip combo box](../../src/demo/visual-style-gallery.html#chip-combo)   |
| `list-field`    | A list setting edited one item at a time, such as folders.        | Values from a known set, which are a chip combo.  | [List field](../../src/demo/visual-style-gallery.html#list-field)       |
| `map-field`     | A per-key setting, one value for each key from a known set.       | Free-form keys, which need their own editor.      | [Map field](../../src/demo/visual-style-gallery.html#map-field)         |
| `form`          | Data the user submits, validated on blur and on submit.           | Filters that apply at once, which need no submit. | [Form](../../src/demo/visual-style-gallery.html#form)                   |
| `error-summary` | The list of invalid fields after a failed submit.                 | A single field error, which stays on the field.   | [Error summary](../../src/demo/visual-style-gallery.html#error-summary) |

- `createField(doc, options)` builds the skeleton; `attachField(element, options)` enhances server-rendered markup.
- `createField` returns the field element, control, and validation methods; its help toggle enhances the markup.
- The help toggle is a real button with `aria-expanded` and `aria-controls`; collapsed help stays described.
- The help button sits beside its label, never in a column of its own.
- Hover or focus the button to preview collapsed help. Click or use the keyboard to toggle inline help.
- The button names the preview in `aria-describedby` only while help is collapsed.
- Inline help renders without a background in `--color-text-help`, which defaults to `--color-text-muted`.
- Opened help always appears right under its label; in a column form, it wraps inside the label column.
  **[Decided]** Help leaves the control column, so the control's hint, counter, and error stay right under it.
  **[Why]** Help keeps its visual tie to the label, as in a settings table's name cell.
- The counter shows the length against `maxlength` and joins `aria-describedby`.
- Invalid: `aria-invalid` on the control, a danger border, and an error line with the alert icon.
- Pending: `aria-busy` on the field, and a muted status line with the more icon.
- Valid: a success border, and a status line with the check icon and a message.
- Read-only: a sunken ground without a border; focus still shows the focus border and glow.
- Hint, counter, status, and error lines align their text start with the text inside their control.
  Help lines do too in stacked fields; in a column form's label column, help text starts with the label text.
  This applies to fields, buttons, link buttons, checkboxes, radios, and switches.
- A message line outside `.field` takes `padding-inline: var(--field-text-inset)` to align with the control text.
  End-aligned numeric controls use the same inset on the end side.
- Section-wide status lines sit in their own full-width container, visually distinct from single-control messages.
- Field rows keep their natural height, so messages sit one small step below the control in any grid.
- A select replaces the native arrow with a chevron one small step inside the edge, like the collapsible's.
  The [Select section](../../src/demo/visual-style-gallery.html#select) shows its states.
- A field group indents its items, hint, and error from the legend, so they read as part of the group.
- An edit discards a pending or valid state; an overtaken check then checks the current value instead.
- `createField` always adds the hidden status line, so created fields show pending and valid states too.
- Field messages reach screen readers through one shared polite live region per document.
- Checkboxes and radios keep the native input, with `accent-color` in the primary color and the global focus glow.
- Their label row is the 44 px target; an invalid checkbox draws a danger outline beside the group's error text.
- `attachForm` sets `aria-busy` on the form and `aria-disabled` on its submit buttons while sending.
- One submit runs at a time, from validation through sending, so a double submit never sends twice.
- A value edited while a submit validates triggers another validation, so every sent value was checked.
- After a failed submit, the error summary takes `role="alert"` and focus, and each link focuses its field.
- Like a danger banner, the error summary uses the danger color for its edge and title.
  Its links use the text color.
- The form actions row flows its buttons to the end edge and puts the main action last.
- Use `.form--columns` in editor panels and settings to place labels in a shared start column level with each control's first text line.
  Place segmented controls and radio or checkbox groups inside `.field` with `.field-group` so their labels share the start column.
  Avoid `.form--columns` in narrow dialogs and single-field forms, where stacked labels give controls more room.
  Column form labels wrap only between words; `fitColumnLabels` stacks a label above its control when one word does not fit.
  Forms narrower than 16em stack every label above its control so controls keep full width.
  `attachForm` runs it for column forms; without the script, a word too long for the column still breaks.
- The static error summary specimen omits `role="alert"`, so the gallery announces nothing on load.

**[Decided]** The pending state uses the `icon-more` glyph, because the core glyph contract has no progress glyph.
- A new required glyph: rejected, because every look and the look template would need it first.

**[Decided]** The character count joins `aria-describedby`, so screen readers receive the same length information as sighted users.
- A hidden character count: rejected, because length limits must remain available to screen reader users.

**[Decided]** The select chevron is two gradient strokes in `--color-text-muted`, sized from `--icon-md` and `--icon-stroke`.
- The native arrow: rejected, because it ignores padding and sits against the border.
- A wrapper with the sprite's `icon-chevron-down`: rejected, because every existing select would need new markup.
- An SVG data URL: rejected, because it needs a raw color that cannot follow the theme.
- Forced colors drop gradient backgrounds, so there the select restores its native arrow in system colors.

**[Decided]** A field group indents through fieldset padding, and its legend pulls back by the same step.
- A margin on each item: rejected, because it widens the gaps between row variant columns.

**[Decided]** [field.css](../../src/css/components/field.css) owns control message alignment for buttons, checkboxes, radios, switches, and fields.
- Per-component message classes: rejected, to avoid duplicating hint, status, and error styles across controls.

- `createChipCombo(doc, options)` shows chosen values as removable chips under a combobox input, as wide as the field.
- Its list opens in the top layer under the input, so dialogs and scrolling panels never clip it.
- Clicking or tapping the input opens the full option list, so touch users see every choice without typing.
- The active option carries the focus glow, since focus stays in the input during type-ahead.
- Chips wrap long values, such as folder paths, instead of widening the field.
- Chip labels never break inside a word that fits; at 200% text, chip buttons wrap below the label instead.
- A refusal reason reads in body color on the message line, since it answers what the user typed.
- Use `reorderable` only when order carries meaning, such as agent preference; its move buttons keep 44 px targets.
- A reorderable field stacks its chips one per row at full width, with Move up, Move down, and Remove at the end edge.
- The first chip's Move up and the last chip's Move down are disabled, with the reason in `title` and `aria-description`.

**[Decided]** with the user on 2026-12-23: a reorderable chip combo stacks its chips one per row.
**[Why]** The order then runs top to bottom, so Move up and Move down replace back and forward.

- `createListField(doc, options)` and `createMapField(doc, options)` replace raw JSON text for list and per-key settings.
- Both emit the value shape of a JSON setting, an array or an object, so apps swap them in without API changes.
- The list add row stays first, so it stays put as the list grows; item rows are sunken and end in remove.
- Item and value text wraps between path parts, keeping version numbers whole, and never widens the page.
- Map rows share their columns; below 30rem the value takes its own line, and below 16rem every part does.
- Use `reorderable` on a list only when order carries meaning, such as search paths.
- Error lines start where the control text starts, as field messages do.
- Below 40rem of form width, a settings form should drop `form--columns` and show labels as semibold headings.

**[Decided]** The list and map editors build their field shell and share the field help button through `attachHelpToggle`.
**[Why]** An editor group has no single `.field__control`, which `attachField` needs, but its help must match other fields.

**[Decided]** Chip combo move buttons use the sprite's `icon-chevron-up` and `icon-chevron-down`, not arrow icons.
**[Why]** Chevrons match the field's other disclosure glyphs and every look already draws the down chevron.
- Turning one chevron with CSS: rejected, because a look may draw an asymmetric chevron.

**[Decided]** Chip buttons wrap below the label as one group, instead of shrinking the label.
**[Why]** At 200% text, three 44 px targets left a label one letter wide.
- Overlaying the buttons or hiding them in a menu: rejected, because both hide the 44 px targets.

**[Decided]** The valid state needs no attribute: a visible status line on a field without `aria-busy` styles it.
- A `data-field-state` attribute: rejected, because ADR-0003 keeps state in native and ARIA attributes.

**[Decided]** Unit tests use happy-dom for events, focus, validity, and form data without starting a browser.
- A hand-written fake DOM: rejected, because forms need events, focus, validity, and `FormData`.

---

### Empty state
Use [the empty state](../../src/demo/visual-style-gallery.html#empty-state) when a view has no content or search results.
Compose `.empty-state` with an optional decorative `.icon.icon--lg`, `.empty-state__title`, `.empty-state__text`, and optional `.empty-state__actions`.
Choose the heading level for the surrounding page hierarchy; hide decorative icons from assistive technology.
Provide zero, one, or two actions using existing button components.
The two-action maximum is an authoring contract; CSS never hides extra controls.
Use a banner for errors or loading feedback instead.

### Row base
Use [the row base](../../src/demo/visual-style-gallery.html#row) for dense items with optional trailing actions.
Use native list markup: `.list.row__list` contains `.row`, with `.row__main` and optional `.row__actions`.
The `.row__list` class establishes the `row-list` size container and removes default list spacing and markers.
Below 36rem of container width, actions wrap below the content and remain keyboard reachable.
Actions end at the row's end edge.
A labeled first action puts its label on the row text's first baseline, also when that text wraps.
Icon-only actions stay centered, because they have no label to align.
Long content wraps without truncation; action buttons retain their existing focus, disabled, and touch-target behavior.
Task status, drag handles, selection, navigation, and row interactions remain app-local.
Use a table when columns need shared alignment across rows.

### Lists and data tables
Use [lists](../../src/demo/visual-style-gallery.html#list) for collections and term/value descriptions.
Plain collections use `.list` and `.list__item`; action rows compose `.list.row__list` with the row base.
Use native `ol.list` for sequences; it retains decimal markers.
Add `role="list"` to markerless unordered lists to preserve list exposure across accessibility implementations.
Description pairs use `.list.list--definitions`, `.list__term`, and `.list__value`; pairs stack below 36rem viewport width.
Bordered facts grids use `.list.list--facts` with muted `.list__term` and `.list__value` rows; `.list--compact` narrows the term column.
Long text wraps; nested controls retain their own focus and disabled states.
Use [toolbars](../../src/demo/visual-style-gallery.html#toolbar) for filter fields and secondary actions above a table or list.
Avoid toolbars for submitted forms, which use `.form`, or command button strips that require roving arrow-key focus.
Give filter bars `role="search"` and an accessible label so inputs and selects keep ordinary Tab and arrow keys.
Items align to their bottom edge and wrap below `--width-menu` per field without overflowing narrow screens.
Use [data tables](../../src/demo/visual-style-gallery.html#table) when values share column relationships.
Keep the native table display, a visible or visually hidden caption, and scoped column and row headers.
Use `.table__numeric` for end-aligned numbers with tabular figures.
Use `.table--dense` to reduce cell padding in compact data views; nested controls retain their own touch targets.
Wrap tables, including compact summary tables, in `.table__scroll` or `.table__frame` with `role="region"`, `tabindex="0"`, and `aria-labelledby`.
The wrapper contains horizontal overflow; its keyboard focus uses the global glow.
Tab visits the wrapper and nested controls; static cells stay outside the tab order.
Body rows show hover feedback; `tr[aria-selected="true"]` adds `--color-surface-selected` and a primary inline-start edge.
Use `aria-selected="true"` when inspecting one row in a side panel; use [multi-select](#multi-select) for bulk row selection.
Use [pagers](../../src/demo/visual-style-gallery.html#pager) below paged tables or lists to pair status text with First, Previous, Next, and Last buttons.
Avoid pagers for step-by-step forms or tab panels; applications own paging requests and disable unavailable boundary buttons natively.
Use an [entry list](../../src/demo/visual-style-gallery.html#entry-list) for log lines and events, whose long messages crowd table cells.
Each spaced card shows the message first, then chips for time, severity, and source.
The time chip carries the clock icon.
Use `.entry-list__message--code` for log lines and `.entry-list__code` for identifier chips such as logger names and event types.
Keep the chip order stable across cards, so the eye finds the time, severity, and source in the same place.
Use [detail panels](../../src/demo/visual-style-gallery.html#detail-panel) inside `.app__side-panel` for a fixed header, scrolling sections, and an in-place danger zone.
Use existing loading, banner, and empty-state patterns for request outcomes.

**[Decided]** Tables share row tokens while retaining native table layout, because flex rows would break column alignment.
**[Decided]** A focusable, named scroll wrapper makes wide data keyboard accessible without converting cells into widgets.
**[Decided]** with the user on 2026-11-23: log lines and events use entry list cards, as in an existing Admin Console.
**[Decided]** Filter toolbars use `role="search"` instead of `role="toolbar"`, because roving arrow keys would hijack text inputs and selects.
**[Decided]** Selected rows pair `--color-surface-selected` with a primary inline-start edge and a forced-colors `Highlight` border, avoiding color-only state.

### Markdown and chat
Use [markdown.js](../../src/js/markdown.js) for text that people or an assistant write in Markdown, such as help topics and answers.
- Render through `renderMarkdown` only; it builds elements itself and shows unsafe input as written.
- Wide tables and long code lines scroll inside their own boxes, so the page never scrolls sideways.
- See the [Markdown section](../../src/demo/visual-style-gallery.html#markdown) and the [component entry](components.md#markdown).

Use the chat for a conversation with an assistant in a side panel or a phone sheet.
- The app supplies a source object; the chat never calls the server itself.
- Offer search only when the server can search and can return the page around a message.
- Do not use the chat for a list of notifications; use the [inbox](components.md#inbox) for that.
- See the [Chat section](../../src/demo/visual-style-gallery.html#chat), the [chat demo](../../src/demo/chat.html), and the [component entry](components.md#chat).

### Collapsible
Use [the collapsible](../../src/demo/visual-style-gallery.html#collapsible) to show and hide a secondary group, such as done tasks.
- `.collapsible` holds a `.collapsible__toggle` button and the `.collapsible__panel` it names in `aria-controls`.
- The toggle carries `aria-expanded`; an optional `.collapsible__icon` chevron turns while expanded.
- Mark a collapsed panel `hidden`, or `hidden="until-found"` so find in page can reveal it.
- Render panels with essential content expanded, since collapsed panels stay closed without JavaScript.

Import `attachCollapsible(root, options)` from [collapsible.js](../../src/js/collapsible.js).
The toggle is a native button, so a click, Enter, or Space toggles it.
The option `onToggle(expanded)` runs after each change, such as to keep one row of a group open.
The controller returns `expand`, `collapse`, `toggle`, `isExpanded`, and `destroy`.

**[Decided]** The package ships single collapsibles; apps coordinate a one-open accordion with `onToggle`.

### Cards, icon tiles, and avatars
Use [cards](../../src/demo/visual-style-gallery.html#card) for grouped content or one linked destination.
Compose `.card__media`, `.card__body`, `.card__title`, and `.card__text`; select headings appropriate to the page hierarchy.
Link cards must not contain nested controls; static cards may contain buttons.
Put static card buttons in `.card__actions`, which flows them to the end edge and wraps them on narrow cards.
Card text wraps between words; see [Text wrapping](#text-wrapping).
Use rows instead for dense collections.
Use [icon tiles](../../src/demo/visual-style-gallery.html#icon-tile) as decorative containers, never standalone controls.
Sizes are `--sm`, `--md` (default), and `--lg`; tones are `--tone-1` through `--tone-4`.
Tile sizes use spacing tokens, independent of controls, with distinct 32, 48, and 64 pixel dimensions in every look.
Hide decorative icons with `aria-hidden="true"`.
Use [avatars](../../src/demo/visual-style-gallery.html#avatar) for identity, with the same size and tone modifiers.
Use an image with meaningful alt text, authored initials with `.avatar--initials`, or the `icon-user` fallback.
Give standalone fallback spans `role="img"` and an accessible name; hide decorative avatars beside visible names.
Applications choose fallback markup when images are absent or fail; CSS does not detect broken image requests.
Use `.avatar-stack` to overlap portraits, with an optional named group and individually named members.
Unmodified stack members use responsive sizing; explicit `avatar--sm`, `avatar--md`, and `avatar--lg` modifiers preserve their normal dimensions.
A stack wraps onto more rows when its portraits outgrow the container, such as at 200% text on a phone.
Avoid stacks for large rosters, where a list provides clearer navigation.

**[Decided]** Avatar sizes use existing space tokens; responsive stacks use ground-colored rings to separate overlapping faces.
**[Decided]** Optional tones fall back to sunken surfaces and text; shared radius roles keep shapes consistent across looks.
**[Decided]** Cards use the global focus glow above their elevation; avatars provide initials and icon fallbacks when images are unavailable.
**[Decided]** Static card buttons sit in `.card__actions`, an end-aligned row like `.form__actions`, at their natural width.
- Stretched buttons in the card column: rejected after the 2026-11-17 gallery review, because buttons should flow to the end edge.
- A `.card > .button` selector: rejected, because the card styles would couple to another component.
**[Decided]** The placeholder portrait uses a fixed mid-gray fill for visibility in light and dark themes.

## Patterns
### Theme preference
Use the gallery's [theme control](../../src/demo/visual-style-gallery.html) for an immediate System, Light, or Dark preference.
Use a segmented radio group, rather than a binary switch, because System is a distinct choice.
Import `attachThemeSwitch(element, options)` from [theme-switch.js](../../src/js/theme-switch.js) and provide a unique `appName`.
The element contains native radios named `theme`, with values `system`, `light`, and `dark`.
The controller restores `${appName}.theme` from local storage and checks the matching radio.
Missing or invalid stored values default to System.
Light and Dark set the root `data-theme`; System removes it, allowing CSS to follow operating-system changes.
Use `applyTheme(document, theme)` early during startup when applying a choice before rendering is essential.
The controller exposes `getTheme()`, `setTheme(theme)`, and `destroy()` to remove listeners.
`setTheme` returns whether persistence succeeded; `onChange(theme, saved)` lets apps report failures with localized feedback.
Inject `getStorage()` and `document` for testing or alternate storage.
Avoid using the preference to select a look; looks and themes are independent.

### Service worker update
Use a persistent [toast](../../src/demo/visual-style-gallery.html#toast) when a new worker waits behind an existing controller.
Import `watchWorkerUpdates(options)` from [sw-update.js](../../src/js/sw-update.js).
Provide `script`, an existing `toaster`, and optional localized `messages: {ready, action}`.
The promise resolves to a controller with `destroy()`, removing listeners and dismissing its toast.
Registration errors reject the promise; handle them with the app's localized error feedback.
Without service worker support, the controller does nothing.
The first install shows no update toast.
Update sends `{type: 'skip-waiting'}` to the latest waiting worker; that worker must handle this message with `skipWaiting()`.
The worker must claim clients after activation so the page receives `controllerchange`.
Only a tab that requested Update reloads, once, after that event.
When another tab activates an update, the stale Update toast becomes an explicit Reload action.
Localize that action with `messages.reload`; `onUpdatedElsewhere()` optionally reports the external activation to app code.
Do not reload automatically while users edit content, or label Update as Undo.
The app owns worker registration scope, cache strategy, and preservation of unsaved data before enabling the action.

### Delete and Undo
Use the [toast Undo action](../../src/demo/visual-style-gallery.html#toast) after moving an item into an app-owned recycle bin.
Preserve the item and enough context to restore its position; Undo calls the app's restore operation.
Report a completed move, rather than showing success before persistence succeeds.
Use `toaster.show(message, {onAction: restore})`; the default action label is Undo.
Provide a localized `actionLabel` and `undo: true` when translating Undo.
Keep the recycle bin accessible after the toast expires; expiry must not permanently delete the item.
Use the appropriate [confirmation tier](../../src/demo/visual-style-gallery.html#dialog) for irreversible deletion instead.
The package supplies feedback and keyboard behavior; apps own deletion, restore, errors, and retention policies.

### Offline page
Compose the [empty state](../../src/demo/visual-style-gallery.html#empty-state) with a heading, offline explanation, and Retry button.
Explain which content remains available and preserve unsent work.
Retry performs the actual app request or navigation and reports failure without discarding local data.
Use a [banner](../../src/demo/visual-style-gallery.html#banner) when useful cached content remains visible.
Do not replace usable offline content with a blocking page or promise connectivity based only on `navigator.onLine`.
The app owns offline routing, cached resources, and retry behavior.

### Current navigation
Set `aria-current="page"` on the current destination link in each [shell navigation](../../src/demo/visual-style-gallery.html#shell).
Keep only one current page per navigation landmark; update it after app-local routing succeeds.
Keep the link's accessible name and destination intact; the shell styles its current state.
Use `aria-selected` for tabs and other selection widgets, rather than page navigation.

### Refresh
Do not add a manual Refresh button; screens refresh themselves, as [ADR-0003](../adrs/ADR-0003-components-and-patterns.md) defines.
Import `attachAutoRefresh(options)` from [auto-refresh.js](../../src/js/auto-refresh.js) once a session starts.
- `onPoll` runs every `interval`, 60 seconds by default, only while the tab is visible.
- `onReturn({ away, long })` runs when the tab shows again; `long` turns true after `longAbsence`, 60 seconds by default.
- Refresh small, cheap data on each poll and return, such as an unread count.
- Reload the current screen only on a long return, and only when that screen opts in.
- Never reload a screen with a form, so typed input survives.
- Compare the new data with the shown data, and update the UI only when it changed.
- Call `destroy()` when the session ends, such as at sign-out.
- Installed apps add [pull-to-refresh](#shell) for an explicit refresh.
The [portal demo](../../src/demo/shell-portal.html) shows the time of its last sample check.

---

## Shell
[shell.css](../../src/css/shell.css) lays out the app shell of [ADR-0004](../adrs/ADR-0004-app-shell.md).
Copy a layout skeleton from [components.md](components.md#app-shell) and keep only the areas you use.
The runnable examples demonstrate these combinations:
- [List editor](../../src/demo/shell-list-editor.html): sidebar, bottom navigation, side panel, and a scrolling main area.
- [Toolbar](../../src/demo/shell-toolbar.html): an overflow menu at the bar end, with sticky bars and page scrolling.
- [Single screen](../../src/demo/shell-single-screen.html): narrow content with no navigation and app-owned screen toggles.
- [Portal](../../src/demo/shell-portal.html): breadcrumbs, account actions, and a footer in the action bar.
- [Admin console](../../src/demo/shell-admin-console.html): nav toggle, brand, sidebar, open detail panel, and scrolling main area.
  It has no bottom or action bar, so below 64rem its navigation opens as a drawer.
Open the five demo pages from the [App shell section](../../src/demo/visual-style-gallery.html#shell) of the gallery.

Areas are direct children of `<body class="app">`; only `app__main` is required:
- `app__top-bar`, with `app__nav-toggle`, `app__title` or `app__brand`, `app__menu-button` or `app__breadcrumb`, and `app__top-actions`.
- `app__sidebar` and `app__bottom-nav`, both `<nav aria-label="Main">`, with `app__nav-list` and `app__nav-item` links.
- `app__banners`, which takes no room while every banner inside it is hidden.
- `app__main`, with `id="main"` and `tabindex="-1"` as the skip link target.
- `app__action-bar`, a footer and the screen's reasoned visible actions, at the bottom in both scroll modes.
- `app__side-panel`, shown by removing `hidden`.
- `app__overlays`, which holds the `.toast-region` and has no box of its own.

Layout rules:
- The grid drops the tracks of absent areas through `:has()`, so no class names the present areas.
- Below 64rem the sidebar hides, the bottom bar shows, and the side panel covers the window as a sheet.
- From 64rem the top bar and the action bar span every column; the sidebar and side panel sit between them.
  The bottom bar hides.
- Media queries cannot read custom properties, so 64rem is a constant; components use container queries instead.
- `app--scroll-main`, the default without a scroll class, makes the main area the scroll container between the bars.
- `app--scroll-page` scrolls the document; the top bar, the action bar, and the bottom bar stick.
- A hash link or `scrollIntoView()` lands an element with an `id` in the main area a `--space-2` gap clear of the bars.
- The linked `:target` shows the selected ground, spread `--space-1` past its box, or a Highlight outline in forced colors.
- A router that scrolls without changing the hash marks its own target, since `:target` follows the URL only.
- `app--width-reading`, `app--width-narrow`, and `app--width-content` center the top bar, banners, main area, and action bar.
- The top bar's first and last icon buttons reach outward by their glyph inset, so the glyphs align with content text.
- With a sidebar in the wide layout, the top bar starts on the sidebar's glyph column instead.
- Put an overflow menu's `icon-more` button, drawn as vertical dots, at the end of the top bar.
- The toast region sits above the action bar and the bottom bar.
- Mark the current navigation entry, and the last breadcrumb link, with `aria-current="page"`.
- Add `viewport-fit=cover` to the viewport meta tag, so bars pad with the safe-area insets of phones.

Nav toggle:
- Put the `app__nav-toggle` icon button first in the top bar, drawing `icon-nav-menu`.
  The script swaps the glyph to the next step: `icon-nav-collapse`, `icon-nav-hide`, `icon-nav-menu`, or `icon-nav-close`.
- Give the sidebar an `id` and the `popover` attribute, and point the toggle's `popovertarget` and `aria-controls` at it.
- Call `attachAppNav(toggle, sidebar)` from [app-nav.js](../../src/js/app-nav.js).
- From 64rem each press cycles the sidebar through open, an icon rail, and hidden.
  `aria-expanded` is true only while it is open, and the label names the next step.
- Pass `states: ['open', 'hidden']`, or set `data-app-nav-states="open hidden"`, to skip the rail.
  The open sidebar then draws `icon-nav-close`, labeled "Hide navigation".
- Below 64rem each press opens or closes a drawer under the top bar, with a backdrop.
  Escape, a click outside, and a followed link close it; Escape returns focus to the toggle.
- Below 64rem the toggle hides when a bottom bar holds the navigation.
- The rail clips the link labels, which stay the links' accessible names; its glyphs keep their open-state column.
  Hovering or focusing an entry in the rail shows its label as a tooltip beside it; pass `tooltips: false` to skip it.
- Without the script, the toggle still opens the drawer at every width through `popovertarget`.

```html
<header class="app__top-bar">
  <button class="app__nav-toggle icon-button" type="button" popovertarget="app-nav" aria-controls="app-nav"
          aria-expanded="true" aria-label="Navigation" data-app-nav-toggle>...</button>
  <a class="app__brand" href="/">Admin Console</a>
</header>
<nav class="app__sidebar" id="app-nav" aria-label="Main" popover>...</nav>
```

Pull-to-refresh:
- Call `attachPullRefresh(document.body, { onRefresh, container })` from [pull-refresh.js](../../src/js/pull-refresh.js) at page load.
  Pass the overlay layer as `container`, and set the sprite url first.
- It acts only while the app runs installed; browser tabs keep their own pull-down reload.
- Use it on screens whose data can change elsewhere, such as dashboards and inboxes.
- Do not make it the only way to refresh, since browser tabs never show it.
- The indicator slides down under the top bar, turns as the pull nears 64 px, and spins while refreshing.
- Reduced motion stops the spin; the "Refreshing" announcement reaches screen readers.
- The [portal demo](../../src/demo/shell-portal.html) runs a sample refresh when installed.

Resize handles:
- Call `attachPaneResizer(pane, { appName })` from [pane-resizer.js](../../src/js/pane-resizer.js) for the sidebar and the side panel.
- The module inserts an `app__resizer` separator on the pane's inner edge, as a sibling in the shell grid.
- Dragging the handle sets the width; a double-click restores the default and forgets the stored width.
- The focusable handle takes arrow keys in 16 px steps, and Home and End jump to the limits.
- Its accessible name is "Resize navigation" or "Resize side panel"; pass `label` to change it.
- `--width-sidebar-min`, `--width-sidebar-max`, `--width-side-panel-min`, and `--width-side-panel-max` bound the widths.
  Dragging also leaves the main column at least 20rem wide.
- Each width persists in local storage as `{{app-name}}.sidebar-width` or `{{app-name}}.side-panel-width`.
- The handles show from 64rem only; phones keep the drawer and the full-window sheet.
  They also hide beside a hidden pane and in the icon rail.
- The [list editor demo](../../src/demo/shell-list-editor.html) resizes both panes.

**[Decided]** The handle is an 8 px grid sibling over the pane's inner edge, drawing a primary line on hover.
**[Why]** A strip within the pane's track never covers the main column, and the sidebar padding leaves that room.
- A 44 px touch target: rejected, because handles show only in the wide, pointer-driven layout and would cover content.
- Handles as children of the panes: rejected, because the panes scroll, and the handle would scroll away.

`shell.css` is the only package stylesheet with fixed positions; it also pins the toast region and pull indicator.
A component may use a sticky position only inside a scrolling area that it owns itself.
Such a part never leaves that area.
It never overlaps a part that the shell positions, such as a bar or the sidebar.
[shell.spec.js](../../tests/e2e/shell.spec.js) lists each component that does so and measures both conditions in the browser.
The chat is the one case today: `Jump to latest` sticks to the bottom of the chat's own message list.

**[Decided]** on 2026-12-29: components may use sticky inside their own area; fixed positions stay with the shell.
**[Why]** A part that sticks inside a component's own scrolling list cannot cover the shell, which is what the earlier ban protected.
**[Alternatives]** We rejected rebuilding `Jump to latest` with an absolute position in an extra wrapper, since it adds structure for the same look.
The `.skip-link` sits above the top edge until focused, keeping its 44 px target.

**[Decided]** The width options center the top bar, banners, and action bar with the main area, so their content lines up.
- Centering the main area alone: rejected, because the action bar would then span the full window.

**[Decided]** The nav toggle keeps its state in native states and ARIA, as [naming.md](naming.md) requires.
- The toggle's `aria-expanded`, the sidebar's `hidden`, and `:popover-open` carry open, rail, hidden, and the drawer.
- A state class on `.app`: rejected, because assistive technology cannot see it.
- Reusing `app__menu-button`: rejected, because that part opens a menu, not the navigation.

**[Decided]** Apps own responsive moves between the action bar and `app__top-actions`.
The shell defines placement areas without moving controls; see [ADR-0004](../adrs/ADR-0004-app-shell.md) for layout decisions.

---

## Gallery
- The look switcher swaps the look stylesheet link; the theme switch sets or removes `data-theme`.
- Specimens use classes only; [gallery.css](../../src/demo/gallery.css) maps each token to `--specimen`.
- The gallery shows placeholder content only.
- Add a look to `looks` in [gallery.js](../../src/demo/gallery.js) and to the look select.
- The look switcher also points every gallery icon at the selected look's sprite.
- No look defines a `data-accent` variant yet, so the gallery has no variant switch.

**[Decided]** One mapping rule per token in `gallery.css`, such as `.token--color-bg { --specimen: var(--color-bg); }`.
- Inline `style` attributes: rejected, because the ui-guidelines forbid inline styles on specimens.
- Specimens built by script from `contract.json`: rejected, since script-set custom properties are inline styles too.
- The gallery unit test fails when a contract token lacks a specimen or a mapping rule.

---

## Verification
We check alignment at 390 and 1280 CSS pixels with the [geometry helpers](../../src/testing/geometry.js).
Install Playwright in the consuming app and import the helpers in browser tests.

```js
import { expectRightAligned, expectTextStartAligned } from '@gpellicciotta/support.webapp/src/testing/geometry.js';

await expectRightAligned(saveButton, form, { tolerance: 1 });
await expectTextStartAligned(hint, input, { label: 'Email hint' });
```

The `expect*` helpers read locators. Their `assert*` counterparts accept measured boxes or numeric text coordinates.
Edges allow 2 px by default. Centers and text starts or ends allow 1 px.
Text checks compare rendered message contents with the control’s inner edge after border and padding.

- [tokens.test.js](../../tests/unit/tokens.test.js) checks the contract, contrast pairs, fallbacks, and raw colors statically.
- [gallery.test.js](../../tests/unit/gallery.test.js) checks the switchers and that the gallery covers every token.
- [icon.test.js](../../tests/unit/icon.test.js) checks `createIcon`, the icon class, and that every look sprite holds the core ids.
- [field.test.js](../../tests/unit/field.test.js) and [form.test.js](../../tests/unit/form.test.js) check the field and form modules in happy-dom.
- [field.spec.js](../../tests/e2e/field.spec.js) and [form.spec.js](../../tests/e2e/form.spec.js) drive the gallery fields and form by keyboard.
- [toast.test.js](../../tests/unit/toast.test.js) and [live-region.test.js](../../tests/unit/live-region.test.js) check Undo, expiry, Ctrl+Z, modal holding, and announcements.
- [toast.spec.js](../../tests/e2e/toast.spec.js) raises gallery toasts and checks Undo by pointer and keyboard.
- [collapsible.test.js](../../tests/unit/collapsible.test.js) and [account-menu.test.js](../../tests/unit/account-menu.test.js) check both modules in happy-dom.
- [collapsible.spec.js](../../tests/e2e/collapsible.spec.js) and [account-menu.spec.js](../../tests/e2e/account-menu.spec.js) drive both by pointer and keyboard.
- [app-nav.test.js](../../tests/unit/app-nav.test.js) checks the nav toggle's states, labels, drawer, and focus in happy-dom.
- [pull-refresh.test.js](../../tests/unit/pull-refresh.test.js) checks the pull gesture, threshold, indicator, and inactive cases.
- [pane-resizer.test.js](../../tests/unit/pane-resizer.test.js) checks the resize limits, storage, pointer, keyboard, and reset in happy-dom.
- [pane-resizer.spec.js](../../tests/e2e/pane-resizer.spec.js) drags, reloads, and resizes by keyboard in the list editor demo.
- [pull-refresh.spec.js](../../tests/e2e/pull-refresh.spec.js) pulls the portal demo as an installed app and as a browser tab.
- [shell.spec.js](../../tests/e2e/shell.spec.js) checks areas, scroll owners, sticky bars, widths, the nav toggle, and the side panel on each demo page.
- [verify-ui.spec.js](../../tests/e2e/verify-ui.spec.js) is the browser verifier for contrast, layout, focus, and runtime failures.
- [word-wrap.spec.js](../../tests/e2e/word-wrap.spec.js) and [ui-wireframes.spec.js](../../tests/e2e/ui-wireframes.spec.js) check for mid-word breaks.
  They test the gallery and the wireframe page at 390 and 320 px with 200% text.
- [word-wrap.test.js](../../tests/unit/word-wrap.test.js) bans `overflow-wrap: anywhere` and `word-break: break-all` from every stylesheet.

The verifier runs the gallery and each shell demo page in each look at 390 and 1440 px, with system and explicit themes:
- HTTP 200, every stylesheet and import loaded, no font errors, no console errors, and no failed requests.
- No horizontal scroll.
- Every `<use>` reference resolves to a symbol in a loaded sprite file.
- Rendered text contrast of 4.5:1, or 3:1 for large text.
- Targets of at least `--target-min`, except links inside sentences.
  A row of targets in a container too narrow for `--target-min` may narrow each one to `--target-floor`, 44 CSS px at any text size.
- A `:focus-visible` outline of at least 2 px at 3:1, or a glow, on every interactive element.
- A glow contour of at least 2 px at 3:1 against its ground and against its halo over that ground.
- A screenshot per look, theme, and width in the Playwright output folder.

Run it with `npx playwright test tests/e2e/verify-ui.spec.js`.

## Tabs
Use [tabs](../../src/demo/visual-style-gallery.html#tabs) for related, preloaded panels, such as settings categories.
Use links for navigation between pages; use a collapsible for independently expandable sections.

Import `attachTabs(root)` from [tabs.js](../../src/js/tabs.js) after rendering the [catalog skeleton](components.md#tabs).
The root, list, buttons, and panels carry `data-tabs-root`, `data-tabs-list`, `data-tabs-tab`, and `data-tabs-panel`.
Keep IDs unique across the page, label the tablist, and connect tabs and panels through ARIA references.
Only the selected enabled tab participates in the tab order.
Left and Right wrap across enabled tabs; Home and End select the first and last enabled tabs.
Focus automatically selects a preloaded panel; Tab then leaves the tablist.
Native button activation supports pointer, Enter, and Space.
The selected bar and bold label distinguish selection from the focus glow, which tabs draw inside.
Tabs round only their top corners, so the `--border-width-strong` primary bar stays straight on the divider.
Forced colors show the bar in `Highlight` on the selected tab only.
Disabled tabs use native `disabled`; narrow lists scroll horizontally without widening the page.
No animation is applied, including under reduced motion.
For script-free pages, omit panel `hidden` attributes so every panel remains readable.
The controller's `destroy()` removes listeners and restores authored selection, tab order, and panel visibility.
Destroy before replacing tab markup; reattach after changing the tab or panel collection.

## Loading
Use the [progress specimens](../../src/demo/visual-style-gallery.html#progress) when completion can be measured.
Set native `max` and `value`; omit `value` when duration is unknown.
Keep a visible associated label and show meaningful completion text.
**[Decided]** Indeterminate progress stays static in every motion preference, avoiding native indeterminate animation.
Use the [spinner specimens](../../src/demo/visual-style-gallery.html#spinner) beside a visible status for short waits.
The default ring is medium; `.spinner--sm` fits compact status lines.
**[Decided]** Rings rotate normally and become static under reduced motion, preserving status text and the ring outline.
Both components use semantic tokens, support forced colors, and require no scripts.
Do not use spinners alone, imply measured completion with fake values, or add keyboard focus to these indicators.
See [components.md](components.md#progress) for progress and spinner markup contracts.

Use the [loading specimens](../../src/demo/visual-style-gallery.html#loading) for ordinary loads, slow lists, and completed content.
**[Decided]** Keep the polite status outside the busy content, preventing busy-state suppression of progress announcements.
**[Decided]** Skeleton rows stay static for every motion preference; they communicate layout without requiring motion.
Use skeletons only for slow list requests; ordinary loads need only a visible status and busy content region.
Applications choose the slow threshold from their request behavior; the package supplies no timer or request wrapper.
Mount an empty status before a request, then update its localized text without replacing the live region.
Set content to aria-busy=true during updates; preserve useful existing content during refresh.
Replace placeholders with results, an empty state, or an error, then clear busy and update the status.
Never put controls inside aria-hidden skeletons. Preserve focus, and avoid repeated announcements for each placeholder.
See [components.md](components.md#loading) for the markup contract.

## Multi-select
Use the [selection specimen](../../src/demo/visual-style-gallery.html#selection) for independently selectable rows and bulk actions.
Use [selection.js](../../src/js/selection.js) to enhance the [catalog skeleton](components.md#selection).
**[Decided]** Native labeled checkboxes preserve ordinary Tab and Space behavior; Shift adds optional range selection.
The count remains outside the hidden bulk bar so clearing selection announces zero.
Keep bulk actions in document flow; the shell owns any placement that sticks to the page.
Use unique values, localize counts with `formatCount`, and refresh after replacing or hiding rows.
The host handles `selection:action`, clears selection after success, and offers Undo after moving items to the bin.
Use ordinary navigation lists when people cannot select multiple records.

## Tooltip
Use the [tooltip specimen](../../src/demo/visual-style-gallery.html#tooltip) for short, supplementary descriptions of focusable controls.
Keep essential instructions visible; use a popover or dialog for interactive content.
Use the [catalog skeleton](components.md#tooltip) and enhance it with `attachTooltip` from [tooltip.js](../../src/js/tooltip.js).
**[Decided]** Explicit tooltip text and `aria-describedby` expose descriptions to assistive technology without duplicate native titles.
Keep an independent accessible name on the trigger and unique IDs on descriptions.
Keyboard focus and mouse hover reveal the tooltip; Escape closes it while focus stays on the trigger.
**[Decided]** The help button shows its preview on hover and keyboard focus, a 4 px gap below the button.
**[Why]** Keeping hover and focus consistent lets keyboard users preview help before toggling inline text.
Hover persists over the tooltip, and scrolling or resizing repositions the open panel.
Native mode requires both popover methods; otherwise, attachment removes `popover` and uses hidden-state positioning.
The tooltip uses surface, text, border, spacing, and elevation tokens across every look and theme.
No animation is applied under any motion preference.
For translations, apply `data-i18n` to the tooltip text; avoid the legacy `data-i18n-tooltip` title hook.
Destroy the controller before removing its trigger or replacing its text element.
Without JavaScript, keep description markup visible; do not add `hidden` or `popover` to the authored skeleton.

Label tooltips:
- Icon-only controls show their name as a `tooltip--label` on mouse hover and keyboard focus.
- Call `attachLabelTooltips(document)` once at page load; it names every `.icon-button` by delegation.
- The name comes from `aria-label`, `aria-labelledby`, `title`, or the text, in that order.
- The tooltip stays `aria-hidden`, since the name is already the control's accessible name.
- It sits below the control on one line, flipping above, and follows label changes such as the nav toggle's.
- A native `title` steps aside while the tooltip shows, so only one tooltip appears.
- Touch shows nothing; keep icon-only controls to clear, frequent actions.
- `attachAdminConsole` and `createAdminConsole` attach it to their shell; `attachAppNav` adds it to the rail.

**[Decided]** with the user on 2026-11-24: icon-only controls always show their name as a tooltip on desktop.
- Native `title` attributes: rejected, because they show late, never on keyboard focus, and in no look's style.
- `aria-describedby` labels: rejected, because screen readers would read the name twice.
