---
task: T0367
round: 7
verdict: rejected
reviewer: '@gpellicciotta'
---
# T0367 Wireframe Review, Round 7 (Agent)
**TL;DR: Reject.** R6-01 to R6-11 and Z5 hold, but two Medium findings remain: unlisted visible actions and a silent loading status.

Agent review of the `#wf-table` wireframe at `ec1bdaea`, before the human sees it.

## Verdict
- **Reject** the wireframe at `ec1bdaea`.
- 173 sweep renders pass `midWordBreaks`, `escapingText`, overlap, clipping, viewport and page-scroll probes, with zero console errors.
- Two Medium findings remain:
  - The pager buttons and Retry are visible actions that the Actions menu never lists (R7-01).
  - Retry reveals a pre-filled live region, so "Loading sessions…" is likely never announced (R7-02).
- Four Low findings follow; none blocks on its own.

## Scope and Method
- `git diff main...HEAD` touches `CHANGELOG.md`, `docs/design/ui-wireframes.html` and `tests/e2e/ui-wireframes-table.spec.js` only.
- The merge base is `22462ddd`, today's `main`; the head is `ec1bdaea`.
- The task folder has no `technical-spec.md`; this review read the task file, `validation-proof.md`, `review.html` and every earlier findings file.
- Playwright Chromium, zone `America/New_York`, so local and UTC times differ.
  - The wireframe page loads from `file://`, since `scripts/serve.mjs` serves only `src/`.
  - The gallery loaded from `node scripts/serve.mjs --port 53817` (PID 976831, HTTP 200), stopped with `processes kill 976831 --yes`.
- Sweep: 1280, 390 and 320 px, light and dark, five start states, at 100%, 200%, and 200% text plus WCAG 1.4.12 spacing (90 renders).
  - Plus client and server paging (18), and "Cards below" 40, 48 and 64rem at 640 to 1440 px (27).
  - Plus expanded filter help and an active filter at every width, theme and text mode (36), and 1440 px at 200% text with 40rem (2).
- Overlays: top-bar Actions, account menu, first and last row menus, time tooltips, Status and Sort by pickers, in 18 contexts.
- Extras: label tooltips, field help preview, Download CSV toasts, Retry, menu contents per state, and a gallery style comparison.
- Keyboard: a full Tab walk at 1280 and 390 px, header sort, Sort by, row and screen menus, Clear filters, Retry.
- Scripts, JSON results and screenshots: [review-wireframe-r7-agent/](review-wireframe-r7-agent/), scripts in [scripts/](review-wireframe-r7-agent/scripts/).

## Required Spec Run
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --output /tmp/claude-t0367-r7-pw`
Exit code: 0.

```text
Running 76 tests using 2 workers
  ✓  70 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:169:1 › switches the theme in place and keeps it in the address (315ms)
  ✓  69 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:132:5 › wraps every screen's text only between words at 320 px with 200% text and text spacing (831ms)
  ✓  71 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:185:1 › follows the system theme without a theme parameter (316ms)
  ✓  72 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:151:9 › keeps every screen's text inside its boxes at 390 px with 200% text (770ms)
  ✓  73 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:194:1 › reloads into the chosen start state and keeps the screen anchor (618ms)
  ✓  74 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:210:1 › scopes the shared screen helpers to one section (207ms)
  ✓  75 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:252:1 › draws the Actions menu more icon as vertical dots matching icon-more (270ms)
  ✓  76 [mobile-dark] › tests/e2e/ui-wireframes.spec.js:276:1 › offers no Refresh item in any Actions menu on the page (7.8s)

  76 passed (51.3s)
```

Also run: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line`.
Exit code: 0, 41 passed (10.2s).

## Human Decisions
- Q1, one Sort by select in words: **kept.** At 320 px with 200% text and spacing, the chosen option wraps to 226 px tall.
- Q2, cards below 48rem, overridable: **kept**, and on overflow. See R7-03 on the 40rem option.
- Q3, header sticky to the page: **kept.**
- Q4, two-state default column: **kept.** Log size by Enter, Space, Enter: largest, smallest, then Started newest first.
- Q5, dates newest first: **kept.**
- Q6, each time one tab stop: **kept.** 49 Tab stops at 1280 px, 45 at 390 px; link, time, then ⋯ per row.
- Z4, no manual Refresh: **applied.** Main's "offers no Refresh item" check passes.
- Y8, hyphen wraps only: **applied.** Every split token in 173 renders breaks at a hyphen, or is a code token wider than its line.
- R6-03, visible filters with a stated reason: **applied.** The intro states the reason; the menu lists Clear filters while filtering.

## Round 6 Findings and Review Entries
| ID          | Status | Measurement                                                                                                                        |
| :---------- | :----- | :--------------------------------------------------------------------------------------------------------------------------------- |
| R6-01       | Fixed  | Enter, Space and click at 1280, 390 and 320 px: loading shows, focus goes to the title, then the filter after 250 ms.              |
| R6-02 / Z5  | Fixed  | At 320 px with 200% text and spacing, "48rem" needs 99 px of a 120 px inner box; Paging needs 126 of 228 px.                       |
| R6-03       | Done   | Clear filters, separator, Download CSV while filtering; Download CSV alone otherwise. Clear filters focuses the filter.             |
| R6-04       | Fixed  | Label tooltips center within 0 px at 1280 px; they clamp 4 px inside the viewport at 390 and 320 px. They carry `role="tooltip"`.  |
| R6-05       | Fixed  | The CSS works, but the real screen never shows table mode below 48rem; the evidence hides two columns (R7-03).                     |
| R6-06       | Fixed  | Table mode at 820, 900 and 1024 px keeps every name on one line; 767 px at 40rem and 1440 px at 200% text switch to cards.         |
| R6-07       | Fixed  | The region reads "Notifications".                                                                                                  |
| R6-08       | Fixed  | Review page, proof and log name `22462ddd` and `ec1bdaea`; 2,896 Vitest plus 68 pytest match the pasted output.                    |
| R6-09       | Fixed  | `git diff main...HEAD -- CHANGELOG.md` adds one line.                                                                              |
| R6-10       | Fixed  | "1–5" stays on one line at 320 px with 200% text, with and without spacing, and at 390 px with spacing.                            |
| R6-11       | Done   | Help toggle and inline help match T0390's `attachField`; the review entry overstates "zero shift" (R7-04).                         |

Details:
- R6-01: after Retry, the next Tab goes to Status, so focus order holds. The loading announcement fails (R7-02).
- R6-03: menu items by state, at 1280 px:
  - filled: Download CSV.
  - `q=fail`, `status=failed`, read-only with `q=fail`: Clear filters, separator, Download CSV.
  - `q=zzz`: Clear filters, separator, Download CSV disabled with "No matching sessions".
  - empty, loading or error: Download CSV disabled with its reason. Clear filters stays out, as the toolbar is hidden.
- R6-04: at 390 px the account tooltip sits 5 px off center, the row ⋯ tooltip 28 px; both clamp to the viewport, as `placeLabel` does.
  At 320 px with 200% text, "Actions for iris…" ends in the library's ellipsis.
- R6-05: at 1280 px, Started text and the session link end at the same 979 px line. Card times are 44 px tall.
- R6-11:
  - The input lists the help in `aria-describedby`; the toggle names its preview only while help is collapsed.
  - Keyboard focus on the toggle opens no preview; mouse hover opens it 4 px away, flipping above near the viewport bottom.
  - The help glyph equals the neutral sprite's `icon-help` path; the toggle's computed styles equal the gallery's.
  - Help text starts 1 px from the control's text start at every width.

## New Findings
| ID    | Severity | Finding                                                                         |
| :---- | :------- | :------------------------------------------------------------------------------ |
| R7-01 | Medium   | The pager buttons and Retry are visible actions missing from the Actions menu   |
| R7-02 | Medium   | Retry reveals a pre-filled loading status, so screen readers likely miss it     |
| R7-03 | Low      | R6-05 evidence hides two columns by script; the 40rem option is now inert       |
| R7-04 | Low      | The R6-11 review entry claims "zero toolbar control shift"                      |
| R7-05 | Low      | The account button lacks the `title` the Account menu rule requires             |
| R7-06 | Low      | Expanded field help leaves a 64 px gap at 320 px with 200% text (library)       |

### R7-01: Visible actions missing from the Actions menu (Medium)
- Observed:
  - Client and server paging at 1280 px: First, Previous, Next and Last show below the table.
    The Actions menu lists Download CSV only. See [menu-gap-filled-client-1280.png](review-wireframe-r7-agent/menu-gap-filled-client-1280.png) and [menu-gap-filled-server-1280.png](review-wireframe-r7-agent/menu-gap-filled-server-1280.png).
  - Error state at 390 px: Retry shows in the empty state.
    The menu lists only Download CSV, disabled with "Sessions did not load". See [menu-gap-error-all-390.png](review-wireframe-r7-agent/menu-gap-error-all-390.png).
- Rules, from the style guide's Actions menu section on `main` (T0369, `f5465d9`):
  - "Actions do something, such as Download, Load more, Open task, or Delete."
  - "A visible action stays in the Actions menu too, so the menu always lists every action."
  - "Keep a control visible only where it adds a lot of value, and state that reason in the screen's spec."
- T0369's log place lists Load earlier and Load more in its menu, with disabled hints such as "This is the last page".
- The R6-03 decision covers the filters and Clear filters only; the intro gives no reason for the visible pager or Retry.
- Earlier rounds missed this; the pager existed in round 6.
- Proposed:
  - In paged modes, add a "Pages" group to the Actions menu: Previous page and Next page, at least.
    Disable each at its boundary with a hint, as T0369 does.
  - In the error state, list Retry in the menu above the download separator.
  - State in the intro why the pager and Retry stay visible.
  - Assert the menu twins in `ui-wireframes-table.spec.js`.
- **[Feedback Needed]** Should the menu list all four pager buttons, or only Previous page and Next page?
  - Recommended: Previous and Next only; First and Last add length without much value in a menu.

### R7-02: Silent loading status after Retry (Medium)
- Observed with start state "error" at 390 px, Retry by Enter, with a MutationObserver on `#wf-table`:
  - Before Retry, the loading status already holds "Loading sessions…" inside the hidden `#wf-table-loading`.
  - At 384 ms the section un-hides; at 650 ms it hides again. Its text never changes while visible.
  - Only the count changes text while visible: "" to "12 sessions".
- Revealing a live region that already holds its text rarely triggers an announcement.
  Focus lands on the "Sessions" heading, which does not say that loading started.
- Rules:
  - The style guide's Loading section: "Mount an empty status before a request, then update its localized text without replacing the live region."
  - WCAG 2.2 SC 4.1.3 Status Messages.
- Screenshots: [r6-01-loading-390.png](review-wireframe-r7-agent/r6-01-loading-390.png), [r6-01-after-390.png](review-wireframe-r7-agent/r6-01-after-390.png).
- Proposed:
  - Keep `.loading__status` empty while hidden, un-hide the section, then set "Loading sessions…".
  - Clear the text when loading ends, so a second Retry announces again.
  - Assert the status text changes after the section becomes visible.

### R7-03: Doctored R6-05 evidence and an inert 40rem option (Low)
- The R6-05 spec hides columns 4 and 5 by script before measuring (`ui-wireframes-table.spec.js`, test at line 763).
  The review page's "aligned at 767 px 40rem" capture shows that doctored table and does not say so.
  See [r6-05-started-aligned-767-40rem-light.png](review-wireframe-r7/r6-05-started-aligned-767-40rem-light.png): no Log size or Task column.
- The real screen at 767 px with 40rem shows cards. See [r6-05-started-767-40rem.png](review-wireframe-r7-agent/r6-05-started-767-40rem.png).
- Since R6-06, 640, 700, 767 and 769 px show cards at 40, 48 and 64rem.
  At 820 to 1440 px, 40rem and 48rem give the same layout. So the 40rem option changes nothing on this screen.
- Proposed:
  - Label the capture and the spec as "Log size and Task hidden by script".
  - Or add a narrow-table variant to the scaffolding, so 40rem and the R6-05 alignment show on a real screen.

### R7-04: "Zero toolbar control shift" overstated (Low)
- The review page's R6-11 entry claims zero toolbar control shift when help expands.
- Observed: the label and toggle stay, but the controls move down together:
  - 1280 px: Filter, Status and the count move from 791 to 874 px (83 px).
  - 390 px: 62 px; 320 px with 200% text and spacing: 348 px.
- The controls stay aligned with each other, so the layout is sound; only the claim is wrong.
- Screenshots: [r6-11-expanded-1280-100-light.png](review-wireframe-r7-agent/r6-11-expanded-1280-100-light.png), [r6-11-expanded-320-200s-light.png](review-wireframe-r7-agent/r6-11-expanded-320-200s-light.png).
- Proposed: reword to "the controls stay aligned with each other while help pushes them down".

### R7-05: Account button lacks its `title` (Low)
- The guide's Account menu section: "The button's `title` and accessible name carry the user name."
- The wireframe's account button has `aria-label="Alex North"` and no `title`.
- The intro names two app options, a `selector` or `attachAccountMenu`'s own `title`, without choosing one.
- `attachLabelTooltips` already steps a native `title` aside while its tooltip shows.
- Proposed: keep `title="Alex North"` on the button, and state that the app passes `selector: '.icon-button, .account-menu__button'`.

### R7-06: Help gap at 200% text (Low, library)
- At 320 px with 200% text and spacing, expanded help ends at 786 px; its control starts at 850 px.
  The grid row is 340 px for a 284 px help box, leaving 64 px empty.
- The gallery's Field specimen shows the same 64 px gap (help ends at 744 px, control starts at 808 px).
  So the wireframe matches the library; the cause sits in `field.css` from T0390.
- See [r6-11-expanded-320-200s-light.png](review-wireframe-r7-agent/r6-11-expanded-320-200s-light.png) and [help-gallery-320-2.png](review-wireframe-r7-agent/help-gallery-320-2.png).
- Proposed: no change in T0367; raise it against the field help layout.

## Rebase Drift Against Main
- T0369 (`f5465d9`): `place()` and `attach()` match `#wf-actions-menu` line for line, apart from its project-switcher and tab code.
  Toasts differ only in class and helper names. R7-01 applies its menu rule.
- T0384, chip combo: the guide keeps one value in a select, so Status stays a select. No drift.
- T0390, field help toggle: markup, ARIA, hover-only preview, 4 px gap, glyph and computed styles match the gallery. No drift.
- `7b84626`, no Refresh: holds.
- No review entry is out of date from the rebase.

## Checks Without Findings
- No mid-word break, escaping text, overlap, clipped box, select clip or page scroll in 173 renders.
- Targets under 44 px appear only above 48rem: desktop times, 20 px tall, as Q6 allows.
- Menus open 4 px below their button, or 4 px above, inside the viewport in 18 contexts; at 320 px with 200% text they clamp to 4–292 px.
- With a row menu open, a 120 px scroll carries it with its button off screen, as T0369 does. Round 6 accepted this.
- One time tooltip opens at a time; Escape closes it and focus stays on the time.
- Every menu opens on its first item; End, type-ahead, Escape and Tab work; Escape returns focus to ⋯.
- A disabled Download CSV keeps the menu open on Enter and reads its hint.
- Every Tab stop shows the focus glow; menu items glow inset, destructive items in danger red.
- Download CSV toasts sit in the region "Notifications" inside the viewport, with no text escaping.
  At 320 px with 200% text and spacing, a toast spans 32–301 px in a 32–288 px region, as in round 6; library behavior.
- Gallery comparison: toolbar, fields, help toggle, badges, buttons, pager, menus and tooltips match.
  The differences are the documented sticky header, the card layout, card-mode `base-select`, and states under test. Results: `compare.json`.
- `review.html` evidence links resolve; the round 6 frozen page exists.
- Contrast was not re-measured; round 7 changed no colors.

## Screenshots
- Findings: [menu-gap-filled-client-1280.png](review-wireframe-r7-agent/menu-gap-filled-client-1280.png), [menu-gap-error-all-390.png](review-wireframe-r7-agent/menu-gap-error-all-390.png), [r6-01-loading-390.png](review-wireframe-r7-agent/r6-01-loading-390.png), [r6-05-started-767-40rem.png](review-wireframe-r7-agent/r6-05-started-767-40rem.png).
- Round 6 fixes: [r6-03-menu-filtered-1280.png](review-wireframe-r7-agent/r6-03-menu-filtered-1280.png), [r6-03-menu-nomatch-1280.png](review-wireframe-r7-agent/r6-03-menu-nomatch-1280.png), [r6-03-menu-status-390.png](review-wireframe-r7-agent/r6-03-menu-status-390.png), [r6-04-label-row-1280-100.png](review-wireframe-r7-agent/r6-04-label-row-1280-100.png), [r6-04-label-row-320-200s.png](review-wireframe-r7-agent/r6-04-label-row-320-200s.png), [r6-11-preview-1280-100-light.png](review-wireframe-r7-agent/r6-11-preview-1280-100-light.png), [r6-11-preview-320-200s-light.png](review-wireframe-r7-agent/r6-11-preview-320-200s-light.png).
- Toasts: [toast-server-320-200s-progress.png](review-wireframe-r7-agent/toast-server-320-200s-progress.png), [toast-all-1280-100-done.png](review-wireframe-r7-agent/toast-all-1280-100-done.png).
- Screen: [sweep-filled-1280-light-100.png](review-wireframe-r7-agent/sweep/sweep-filled-1280-light-100.png), [sweep-filled-1280-dark-100.png](review-wireframe-r7-agent/sweep/sweep-filled-1280-dark-100.png), [sweep-filled-390-light-100.png](review-wireframe-r7-agent/sweep/sweep-filled-390-light-100.png), [sweep-filled-320-dark-200s.png](review-wireframe-r7-agent/sweep/sweep-filled-320-dark-200s.png).
- Sweep per start state, width, theme and text mode: `sweep/sweep-*`. Overlays per context: `overlays/ov-*`.
