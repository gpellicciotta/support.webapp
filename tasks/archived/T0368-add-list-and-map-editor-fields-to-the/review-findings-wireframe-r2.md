# T0368 wireframe review, round 2

## Verdict
**Reject the wireframe.**
Rejected: get() breaks modernize's error check, plan's nowrap cells overflow lists, agent aliases look unknown, stacked values clip, validator contradicts plan.

## Scope
- Branch `task/T0368-add-list-and-map-editor-fields-to-the` at `45c4d3f`.
- Reviewed `review.html` entries W1 to W13, `technical-spec.md`, and the `#list-and-map-editors` wireframe.
- Checked consumers: plan `views/config.js`, `css/app.css`, `core/config.py`, `core/quota_limits.py`, `agents/__init__.py`.
- Checked modernize.server `views/profile.js` at `a7023854`: `chipPicker`, `control`, and `edited()`.
- No library code landed: the branch changes only `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `docs/index.md`.
- The worktree was left clean; no server or background process was started.

## Method
- Playwright opened the wireframe from `file://` at 1280, 390 and 320 px, light and dark.
- Each width loaded the filled, read-only and empty starts: 18 full-page captures.
- Probes measured page and table scroll, editor spill, stacking, select and value text fit, labels, and targets.
- Probes drove add, remove, unknown key, alias key, case key, blank value, Save, Escape, Tab order and change events.
- One probe added plan's real table cell rule, `white-space: nowrap`, to the wireframe table.
- One probe applied WCAG 1.4.12 text spacing at 390 px; one ran at 640 px for 200% zoom.
- No console errors, page errors or failed requests at any width, theme or start.
- Screenshots and the probe scripts are in [review-wireframe-r2/](review-wireframe-r2/).

## Round 1 items
- **F1, fixed in the wireframe, open in plan.**
  - No page or editor overflow at 1280, 390, 320, 640, or with text spacing.
  - Plan's table cells inherit `white-space: nowrap`; see N2.
- **F2, fixed for unknown keys, open for aliases.**
  - `old-agent` keeps its option, shows a note, and is emitted.
  - Alias and case variants of known agents are called unknown; see N3.
- **F3, fixed for keys, open for values.**
  - Rows stack at 390 and 320; `claude-code` has 38 px spare at 320.
  - Stacked value inputs now clip their values; see N4.
- **F4, fixed.** Read-only hides Add, remove and the add input; Save and Discard are disabled.
- **F5, partly open.** A blank value is a row error and Save focuses it; see N5.
- **F6, fixed at 1280 and 390.** At 320 labels break mid-word; W13 defers it, with no task queued yet.
- **F7, fixed, with N2 and N3 caveats.** Plan's four settings appear in a form and a table.
- **F8, key order fixed, contract open.**
  - Remove `codex`, re-add it with `100%`: order and `edited: false` hold.
  - The `{ value, error }` shape breaks modernize; see N1.
- **F9, fixed, with extra events.** Add, remove and key changes reach the form; see N10.
- **F10, partly open.** Both Add buttons share label and icon, but not placement; see N8.
- **F11, fixed.** Escape restores value inputs and add inputs.
- **F12, fixed as an option.** `ignoreCase` is the wrong rule for plan's agents; see N3.

## New findings
- **N1, major: `get()` always returns an `error` key, which modernize reads as invalid.**
  - Observed: modernize's `control()` returns `{value?, error?}` and `edited()` tests `'error' in read`.
  - The wireframe returns `{ value, error: '' }` when valid.
  - Emulating `edited()` on the wireframe fields returned `{treatedAsError: true, error: ""}`.
  - Modernize would then keep `current` and drop every edit silently.
  - Round 1's F8 described the source shape inexactly; the spec copied it.
  - Proposed: omit `error` when valid, matching the source, and state it in the spec.
- **N2, major: in plan's real table, long list items overflow again.**
  - Observed: plan's `.app__table-wrap .table :is(th, td)` sets `white-space: nowrap`.
  - The editors inherit it, so a long root needs 627 px in a 354 px row at 1280.
  - The path runs under the remove button and over the Context and Help columns.
  - See [plan-nowrap-table-1280-light.png](review-wireframe-r2/plan-nowrap-table-1280-light.png).
  - Proposed: set `white-space: normal` on both editors; show plan's cell rule in the table example.
- **N3, major: plan's agent aliases show as unknown, and allow two rows for one agent.**
  - Observed: plan's own example for `work-agent-default-models` is `{"gemini": "gemini-2.5-pro"}`.
  - Plan resolves `gemini`, `agy`, `claude` and any case variant to the canonical agent.
  - The wireframe says "gemini is not a configured agent" and still offers `antigravity`.
  - Adding it emitted `{"gemini": …, "antigravity": "gemini-3"}`; plan would ignore the `gemini` row.
  - A stored `Codex` gets the same false note, and its select lists both `Codex` and `codex`.
  - Proposed: replace `ignoreCase` with a `keyOf(key)` canonicalizer used for notes, choices and duplicates.
- **N4, major: stacked value inputs clip their values on phones.**
  - Observed: below 30rem the key takes the full row, and the value shares row 2 with remove.
  - Value text room is 114 px at 390 and 102 px at 320.
  - The hint's own `5h=90%,week=80%` needs 155 px; `claude-sonnet-4-5` needs 139 px.
  - The worker check measures select text only.
  - See [filled-320-dark.png](review-wireframe-r2/filled-320-dark.png).
  - Proposed: give the value the full row, put remove beside the key, and measure value text too.
- **N5, major: the example validator contradicts plan's grammar, and server errors have no row.**
  - Observed: it refuses `80`, `0.8`, `week=80%, 90%`, `1.5d=80%`, `Week=80%` and `5h = 90%`.
  - Plan's `parse_quota_limits` accepts all six and keeps stored strings as written.
  - It accepts `foo=80%` and `101%`, which plan rejects.
  - Since `report()` marks every row, a valid stored value could block unrelated Saves.
  - No API sets a server message on one row, as round 1 asked.
  - Proposed: drop the duplicate grammar or match plan; add `setError(key, message)` for server errors.
- **N6, minor: the spec omits integration with the design system's own `attachForm`.**
  - Observed: `attachForm` takes `[data-field]` and reads `element.querySelector('.field__control').name`.
  - In these editors that finds the unnamed add input or key select; an empty read-only map finds none.
  - `FormData` carries neither value, and `setErrors` by control name cannot reach a row.
  - `attachForm` has no dirty tracking, though round 1's F9 assumed it.
  - Proposed: state whether the editors join `attachForm`, and how: a named hidden input, or a field API.
- **N7, minor: modernize's names map cannot keep its default values.**
  - Observed: modernize adds a name row with `defaultJavaName(key)` as its value.
  - The map field adds a blank value, which is now an error.
  - The spec's `choices` list variant, which modernize's folder lists need, is not wireframed.
  - Proposed: add a `defaultValue(key)` hook, and wireframe the `choices` variant or drop it.
- **N8, minor: the two Add buttons sit at opposite edges.**
  - Observed: the list's Add ends its add row at the right; the map's Add starts at the left.
  - At 1280 the map's Add leaves a 598 px gap to the field end.
  - The UI guidelines align buttons right unless the screen documents a reason.
  - Proposed: place both alike, or document why the map's Add starts its row.
- **N9, minor: hints and help are not tied to the editors.**
  - Observed: each `role="group"` has no `aria-describedby`.
  - Hints carry the case rule and the limit syntax, so screen readers miss both.
  - Gallery fields describe their control by hint and help.
  - Proposed: describe each group by its hint and help ids.
- **N10, minor: the form sees changes that change nothing.**
  - Observed: typing in an add input and tabbing away raised one form `change`; the value was unchanged.
  - A key change raises the native select `change` and the dispatched one.
  - Plan flips Context from default to project on any `input` or `change`.
  - Proposed: stop inner add-input events at the editor; dispatch one `change` per edit.
- **N11, minor: a remove button shows no hover in a light-theme list row.**
  - Observed: hover paints `rgb(241, 245, 249)`, the same as the sunken row.
  - Dark theme shows `rgb(30, 41, 59)` over `rgb(23, 32, 51)`.
  - See [list-remove-hover-focus-390-light.png](review-wireframe-r2/list-remove-hover-focus-390-light.png).
  - Proposed: use a hover ground that differs from the row, or an unsunken row.
- **N12, minor: the form shows visible Discard and Save buttons.**
  - Observed: the human rule puts every screen action in the Actions menu.
  - The inline Add and remove controls are field parts, not screen actions; they pass.
  - Plan's config view shows a sticky Discard and Save bar today.
  - Proposed: mark the form buttons as harness only, or show Save and Discard in the Actions menu.
- **N13, nit: read-only text and notes.**
  - Read-only list rows have no end padding, so text touches the row's end edge.
  - Read-only map values end short of the list rows' end edge.
  - The unknown-key note says "until you remove it", which read-only users cannot do.
  - See [readonly-390-light.png](review-wireframe-r2/readonly-390-light.png).
- **N14, nit: task records disagree.**
  - The size estimate says 6 files and 350 lines; the spec declares 14 files.
  - W13 keeps `form.css` unchanged, yet the spec declares `src/css/components/form.css`.
  - The task file's Decide step still names W1 to W8.
  - The worker's overflow check skips the table editors.
- **N15, nit: the review panes scroll away from the entries.**
  - Stepping with `j` and `k` moves the entries away from both wireframe panes.
  - Proposed: make the panes sticky, or repeat them beside each entry.

## Checks that passed
- No page scrolling at 1280, 390, 320 or 640 px, in any start or theme.
- Text spacing at 390 px adds no spill and clips no key select.
- No control is smaller than 44 by 44 px in the form.
- At 1280, hint, item, input and key select text all start at x = 393.
- Remove focuses the next remove button, then Add; the empty line returns.
- Tab order runs key, value, remove per row.
- Add focuses the new key select; Save focuses the first invalid value.
- `review.html` loads both panes, steps with `j` and `k`, keeps decisions after reload, and exports Markdown.

## Comment for the worker
Omit `error` when valid; set `white-space: normal`; canonicalize agent aliases; give stacked values the full row; match plan's limit grammar.
