## Walkthrough & Validation

### App Implementation and Gallery Verification (2026-12-23)
Rebased onto `main` (`fe9bd9f6`) and implemented the sortable and filterable table component promoted from `modernize.server` (`e1f28122`) at commit `720a972c`:
- Extended `src/js/table-state.js` with data-type sorting (`text`, `number`, `bytes`, `date`, missing values last, stable ties), multi-word filtering, sort URL hash persistence (`sort`), and `data-table-state-sort*` / `data-table-state-clear` hooks.
- Added `src/js/table.js` (`createTable`, `attachTable`, `createTimeCell`, `attachTimeTooltips`, `populateSortSelect`, `formatTableCsv`) and responsive card/sortable styles in `src/css/components/table.css`, wrapping pager pairs in `src/css/components/pager.css`, wrapping tooltips and single-open coordination in `src/css/components/tooltip.css` and `src/js/tooltip.js`, and sticky `thead th` positioning in `src/css/shell.css`.
- Added the live sortable and filterable table specimen to `src/demo/visual-style-gallery.html` (`#table`) and `src/demo/gallery.js`, and documented the component and `modernize.server` commit `e1f28122` in `docs/specs/visual-style-guide.md`, `docs/specs/components.md`, and `CHANGELOG.md`.
- Before screenshots (gallery `#table`): [review-wireframe-r8/gallery-table-1280-light.png](review-wireframe-r8/gallery-table-1280-light.png), [review-wireframe-r8/gallery-table-1280-dark.png](review-wireframe-r8/gallery-table-1280-dark.png), [review-wireframe-r8/gallery-table-390-light.png](review-wireframe-r8/gallery-table-390-light.png), [review-wireframe-r8/gallery-table-390-dark.png](review-wireframe-r8/gallery-table-390-dark.png).
- After screenshots (gallery `#table` vs approved wireframe round 8): [app-proof/gallery-table-after-desktop-light.png](app-proof/gallery-table-after-desktop-light.png), [app-proof/gallery-table-after-desktop-dark.png](app-proof/gallery-table-after-desktop-dark.png), [app-proof/gallery-table-after-mobile-light.png](app-proof/gallery-table-after-mobile-light.png), [app-proof/gallery-table-after-mobile-dark.png](app-proof/gallery-table-after-mobile-dark.png).

#### Failing Checks First (Red Phase)
Command: `npx vitest run tests/unit/table-state.test.js tests/unit/table.test.js tests/unit/tooltip.test.js`
Exit code: 1.

```text
 ❯ tests/unit/table.test.js (0 test)
 ❯ tests/unit/tooltip.test.js (15 tests | 1 failed) 53ms
   × keeps only one tooltip open at a time in the same document 9ms
 ❯ tests/unit/table-state.test.js (27 tests | 7 failed) 65ms
   ❯ table-state (27)
     ❯ sorting, filtering, and sort URL state (7)
       × chooses descending first for numbers, bytes, and dates, and ascending first for text 10ms
       × parses, formats, normalizes, and cycles sort state across default and non-default columns 1ms
       × describes sort orders in words per data type 0ms
       × sorts text, numbers, bytes, and dates while keeping missing values last and ties stable 0ms
       × filters rows by multi-word text across filterable columns only and by exact filters 0ms
       × persists non-default sort in the URL hash, drops default sort, resets page, and keeps sort on resetFilters 5ms
       × binds sort headers, Sort by select, and Clear button through data-table-state-* hooks 3ms
[... 82 lines omitted ...]
 Test Files  3 failed (3)
      Tests  8 failed | 34 passed (42)
```

Command: `npx playwright test tests/e2e/table.spec.js --project desktop-light -g "sortable and filterable" --reporter=line --timeout=10000`
Exit code: 1.

```text
  1) [desktop-light] › tests/e2e/table.spec.js:95:1 › sortable and filterable gallery table supports keyboard sorting, filtering, URL reload, cards, menus, and UTC tooltips 

    Error: expect(locator).toBeVisible() failed

    Locator: locator('#table [data-gallery-sortable-table]')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
  1 failed
```

#### Passing Integration, Lint, Fast Tests, and Browser Verification (Green Phase)
Command: `npm run test:integration && python3 scripts/devops.py versions && python3 scripts/devops.py lint && python3 scripts/devops.py tests`
Exit code: 0.

```text
 Test Files  3 passed (3)
      Tests  7 passed (7)
Version file: 0.7.0-pre
CHANGELOG.md: 0.7.0-pre
Versions agree.
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.70s ==============================
 Test Files  70 passed (70)
      Tests  2910 passed (2910)
```

Command: `npx playwright test tests/e2e/tooltip.spec.js tests/e2e/table-state.spec.js tests/e2e/ui-wireframes.spec.js tests/e2e/ui-wireframes-table.spec.js tests/e2e/shell.spec.js --reporter=line`
Exit code: 0.

```text
[478/480] …n's text only between words at 320 px with 200% text and text spacing
[479/480] …› keeps every screen's text inside its boxes at 390 px with 200% text
[480/480] …and Load more out of every Actions menu and below the lists they page
  108 skipped
  372 passed (2.8m)
```

Command: `npx playwright test tests/e2e/verify-ui.spec.js -g "gallery passes every verifier check" --reporter=line`
Exit code: 0.

```text
[neutral system 1440px] 56 stylesheets, 1372 texts, 371 targets, 371 focus records, 225 sprite references, overflow 0px, errors 0
[... 36 lines omitted ...]
[bright light 390px] 56 stylesheets, 1368 texts, 368 targets, 368 focus records, 225 sprite references, overflow 0px, errors 0
  20 passed (1.7m)
```

Command: `T0367_PROOF=... npx playwright test tests/e2e/table.spec.js tests/e2e/word-wrap.spec.js tests/e2e/button-alignment.spec.js --reporter=line`
Exit code: 0.

```text
[226/228] …otes keep their text inside at 320 px with 200% text and text spacing
[227/228] …inbox keeps its text inside at 320 px with 200% text and text spacing
[228/228] …wrap.spec.js:393:1 › hidden inbox and release-notes chips stay hidden
  228 passed (2.3m)
```

### Wireframe Round 8 (2026-12-23)
The branch was rebased onto `main` (`1da3ec4e`, T0395) and committed at `e5b2bb14`. The `#wf-table` screen applies round 7 decision R7-01, resolves findings R7-02–R7-05, leaves R7-06 untouched as a library `field.css` follow-up, and updates read-only rows to show a single `Open log` button per T0395 (`1da3ec4e`).
Screenshots: [review-wireframe-r8/](review-wireframe-r8/). Review page: [review.html](review.html) (live round 7 at `ec1bdaea` beside live round 8 at `e5b2bb14`, plus fresh gallery captures at `1da3ec4e`).
The app, gallery, guide and `table-state.js` stay unchanged until the wireframe is approved.

#### Failing Checks First (Red Phase)
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line --timeout=5000`
Exit code: 1, against round 7 (`ec1bdaea`). All 3 failures are the new/updated R7-02, R7-03, and R7-05 checks.

```text
  3 failed
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:467:1 › shows a load error with Retry that announces loading while visible and keeps keyboard focus off body 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:789:1 › keeps Started aligned with the row text in table mode below 48rem 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:832:1 › shows icon-button names in centered label tooltips with role=tooltip and steps account title aside while open 
  38 passed (18.6s)
```

Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light -g "read-only" --reporter=line --timeout=5000`
Exit code: 1, after rebasing onto `main` (`1da3ec4e`) before updating read-only rows to a single button.

```text
  1 failed
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:512:1 › shows Open log as one row button instead of a menu in the read-only state 
```

#### Passing Wireframe, Escape, Lint, and Fast Suite Checks
Command: `npx vitest run tests/unit/ui-wireframes.test.js && npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/ui-wireframes-table.spec.js --reporter=line`
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
[... 238 lines omitted ...]
[238/240] …n's text only between words at 390 px with 200% text and text spacing
[239/240] …n's text only between words at 320 px with 200% text and text spacing
[240/240] …› keeps every screen's text inside its boxes at 390 px with 200% text
  82 skipped
  158 passed (1.1m)
```

Command: `python3 scripts/devops.py versions && python3 scripts/devops.py lint && python3 scripts/devops.py tests`
Exit code: 0.

```text
Version file: 0.7.0-pre
CHANGELOG.md: 0.7.0-pre
Versions agree.
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.83s ==============================
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
```

#### Screenshot, Sweep, and Review Page Pass
All 29 wireframe views, 8 fresh gallery captures, and 190 sweep renders (5 start states × 3 widths × 3 text modes × 2 themes, client/server paging, 40/48/64rem card thresholds across 640–1440 px in All 6 and Compact 4, Compact 4 across widths/themes/text modes, and expanded filter help across widths/themes/text modes) passed with zero overflow, escaped text, mid-word breaks, select clipping, or console errors.

```text
SWEEP_TOTAL 190 FAILURES 0
gallery-1280-light errors 0
gallery-1280-dark errors 0
gallery-390-light errors 0
gallery-390-dark errors 0
ALL_OK
```

Review page verification (live round 7 at `ec1bdaea` beside live round 8 at `e5b2bb14`, fresh gallery captures at `1da3ec4e`, keyboard persistence, all evidence links):

```text
{"progress":"1 of 17 decided","rows":17,"prevRows":12,"nextRows":12,"prevHasColumns":0,"nextHasColumns":1,"prevAccountTitle":null,"nextAccountTitle":"Alex North","imgWidths":[1136,1136],"missing":[],"errors":[]}
```

### Wireframe Round 7 (2026-12-23)
The branch was rebased onto `main` (`22462ddd`) and committed at `ec1bdaea`. The `#wf-table` screen applies round 6 decision R6-03 and resolves findings R6-01–R6-11 and Z5 across all widths, themes, paging modes, and text modes.
Screenshots: [review-wireframe-r7/](review-wireframe-r7/). Review page: [review.html](review.html) (live round 6 at `88486a6` beside live round 7 at `ec1bdaea`, plus fresh gallery captures at `22462ddd`).
The app, gallery, guide and `table-state.js` stay unchanged until the wireframe is approved.

#### Failing Checks First (Red Phase)
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line --timeout=5000`
Exit code: 1, against the rebased round 6 screen (`998487a4`). All 7 failures are the new/updated R6-01–R6-11 and Z5 checks.

```text
  7 failed
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:52:1 › composes the filters from the toolbar and shows Clear filters only while a filter is active 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:322:1 › places Download CSV in the top-bar Actions menu without Refresh, lists Clear filters when active, and reports progress in toasts 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:467:1 › shows a load error with Retry that shows loading and keeps keyboard focus off body 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:692:1 › keeps paged tables, scaffolding controls, and server logs inside the viewport at 320 and 390 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:741:1 › switches to cards whenever the table would overflow its frame, including Cards below 40rem and 1440 px at 200% text 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:763:1 › keeps Started aligned with the row text in table mode below 48rem 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:804:1 › shows icon-button names in centered label tooltips with role=tooltip instead of native title 
  34 passed (27.7s)
```

#### Passing Wireframe, Escape, Lint, and Fast Suite Checks
Command: `npx vitest run tests/unit/ui-wireframes.test.js && npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/ui-wireframes-table.spec.js --reporter=line`
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
[... 238 lines omitted ...]
[238/240] …n's text only between words at 390 px with 200% text and text spacing
[239/240] …n's text only between words at 320 px with 200% text and text spacing
[240/240] …› keeps every screen's text inside its boxes at 390 px with 200% text
  82 skipped
  158 passed (1.1m)
```

Command: `python3 scripts/devops.py versions && python3 scripts/devops.py lint && python3 scripts/devops.py tests`
Exit code: 0.

```text
Version file: 0.7.0-pre
CHANGELOG.md: 0.7.0-pre
Versions agree.
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.63s ==============================
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
```

#### Screenshot, Sweep, and Review Page Pass
All 27 wireframe views, 8 fresh gallery captures, and 170 sweep renders (5 start states × 3 widths × 3 text modes × 2 themes, client/server paging, 40/48/64rem card thresholds across 640–1440 px, and expanded filter help across widths/themes/text modes) passed with zero overflow, escaped text, mid-word breaks, or console errors.

```text
SWEEP_TOTAL 170 FAILURES 0
gallery-1280-light errors 0
gallery-1280-dark errors 0
gallery-390-light errors 0
gallery-390-dark errors 0
ALL_OK
```

Review page verification (live round 6 at `88486a6` beside live round 7 at `ec1bdaea`, fresh gallery captures at `22462ddd`, keyboard persistence, all evidence links):

```text
{"progress":"1 of 20 decided","rows":20,"prevRows":12,"nextRows":12,"prevApp":"Example app","nextApp":"Example app","prevHasHelp":0,"nextHasHelp":1,"imgWidths":[1136,1136],"missing":[],"errors":[]}
```

### Wireframe Round 6 (2026-12-23)
The branch was rebased onto `main` (`9097fab`). The `#wf-table` screen applies round 5 decisions Z4 and Y8 and resolves findings Z1–Z15 across all widths, themes, paging modes, and text modes.
Screenshots: [review-wireframe-r6/](review-wireframe-r6/). Review page: [review.html](review.html) (live round 5 beside live round 6, plus fresh gallery captures at `9097fab`).
The app, gallery, guide and `table-state.js` stay unchanged until the wireframe is approved.

#### Failing Checks First (Red Phase)
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line --timeout=5000`
Exit code: 1, against the rebased round 5 screen (`1e40010b`). All 8 failures are the new/updated Z1–Z15 checks.

```text
  8 failed
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:52:1 › composes the filters from the toolbar and shows Clear filters only while a filter is active 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:295:1 › places Download CSV in the top-bar Actions menu without Refresh and reports progress in toasts 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:450:1 › shows Started in local time, with the UTC time in a tooltip on hover and focus 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:597:1 › keeps the view title and the intro code names whole 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:645:1 › keeps paged tables, scaffolding controls, and server logs inside the viewport at 320 and 390 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:667:1 › switches to cards whenever the table would overflow its frame, including Cards below 40rem and 1440 px at 200% text 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:687:1 › keeps desktop toolbar selects native and enables wrapping selects in card mode 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:698:1 › shows icon-button names in label tooltips instead of native title 
  32 passed (20.4s)
```

#### Passing Wireframe, Escape, Lint, and Fast Suite Checks
Command: `npx vitest run tests/unit/ui-wireframes.test.js && npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/ui-wireframes-table.spec.js --reporter=line`
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
[... 230 lines omitted ...]
[231/232] …n's text only between words at 390 px with 200% text and text spacing
[232/232] …n's text only between words at 320 px with 200% text and text spacing
  80 skipped
  152 passed (53.1s)
```

Command: `python3 scripts/devops.py versions && python3 scripts/devops.py lint && python3 scripts/devops.py tests`
Exit code: 0.

```text
Version file: 0.7.0-pre
CHANGELOG.md: 0.7.0-pre
Versions agree.
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
============================== 68 passed in 0.64s ==============================
 Test Files  70 passed (70)
      Tests  2895 passed (2895)
```

#### Screenshot, Sweep, and Review Page Pass
All 26 wireframe views, 8 fresh gallery captures, and 180 sweep renders (5 start states × 3 widths × 3 text modes × 2 themes, plus client/server paging and 40/48/64rem card thresholds across 640–1440 px) passed with zero overflow, escaped text, mid-word breaks, or console errors.

```text
default-1280-light overflowing 0 escaped 0 broken 0 errors 0
[... 21 lines omitted ...]
cards40-700-100-light overflowing 0 escaped 0 broken 0 errors 0
cards40-1440-200s-light overflowing 0 escaped 0 broken 0 errors 0
readonly-menu-390-light overflowing 0 escaped 0 broken 0 errors 0
screen-menu-disabled-320-light overflowing 0 escaped 0 broken 0 errors 0
SWEEP_TOTAL 180 FAILURES 0
gallery-1280-light errors 0
gallery-1280-dark errors 0
gallery-390-light errors 0
gallery-390-dark errors 0
ALL_OK
```

Review page verification (live round 5 + round 6 iframes, fresh gallery captures, keyboard persistence, all evidence links):

```text
{"progress":"1 of 23 decided","rows":23,"prevRows":12,"nextRows":12,"prevApp":"plan","nextApp":"Example app","imgWidths":[1136,1136],"missing":[],"errors":[]}
```

### Wireframe Round 5 (2026-12-23)
The branch was rebased onto `main` (`aca9e92`). The `#wf-table` screen answers round 4 findings Y1–Y10, Human Q6, T0369 R5-05, and T0382's escape probes.
Screenshots: [review-wireframe-r5/](review-wireframe-r5/). Review page: [review.html](review.html) (live round 4 beside live round 5).
The app, gallery, guide and `table-state.js` stay unchanged until the wireframe is approved.

#### Failing Checks First (Red Phase)
Command: `npx playwright test tests/e2e/ui-wireframes.spec.js --project desktop-light --reporter=line`
Exit code: 1, against the rebased round 4 screen. All 3 failures are T0382's escape probes on `#wf-table`.

```text
  3 failed
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:131:9 › keeps every screen's text inside its boxes at 390 px with 200% text and text spacing 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:131:9 › keeps every screen's text inside its boxes at 320 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes.spec.js:131:9 › keeps every screen's text inside its boxes at 320 px with 200% text and text spacing 
  15 passed (11.7s)
```

Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line --timeout=5000`
Exit code: 1, against the rebased round 4 screen. All 5 failures are the new/updated Y1–Y7 checks.

```text
  5 failed
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:293:1 › places screen actions in the top bar before the account menu and downloads CSV after a separator 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:322:1 › toggles menus on click, supports type-ahead including disabled items, and scrolls when short of room 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:472:1 › shows one UTC tooltip at a time and gives Started a 44 px tap target on phones 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:493:1 › keeps menus, tooltips, cards, and Sort by inside the viewport at 320 px with 200% text 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:547:1 › keeps an open menu anchored to its button on scroll and resize 
  31 passed (20.2s)
```

#### Passing Wireframe, Escape, Lint, and Fast Suite Checks
Command: `npx vitest run tests/unit/ui-wireframes.test.js && npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/ui-wireframes-table.spec.js --reporter=line`
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
[... 214 lines omitted ...]
[215/216] …n's text only between words at 390 px with 200% text and text spacing
[216/216] …n's text only between words at 320 px with 200% text and text spacing
  72 skipped
  144 passed (1.0m)
```

Command: `python3 scripts/devops.py versions && python3 scripts/devops.py lint`
Exit code: 0.

```text
Version file: 0.7.0-pre
CHANGELOG.md: 0.7.0-pre
Versions agree.
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
```

Command: `python3 scripts/devops.py tests`
Exit code: 0.

```text
============================= 68 passed in 51.99s ==============================
 Test Files  70 passed (70)
      Tests  2892 passed (2892)
```

#### Screenshot & Review Page Pass
All 27 views from `file://` (light and dark, 1280/820/390/320 px, open menus, wrapping tooltip, 200% text) reported zero `#wf-table` overflow and zero console errors.

```text
default-1280-light overflowing 0 errors 0
[... 22 lines omitted ...]
text-200-320-row-menu-light overflowing 0 errors 0
text-200-320-screen-menu-light overflowing 0 errors 0
text-200-320-tooltip-light overflowing 0 errors 0
readonly-menu-390-light overflowing 0 errors 0
client-pages-320-light overflowing 0 errors 0
server-next-1280-light overflowing 0 errors 0
```

Review page verification (live round 4 + round 5 iframes, keyboard persistence, all evidence links):

```text
{"progress":"1 of 18 decided","rows":18,"prevRows":12,"nextRows":12,"missing":[],"errors":[]}
```

### Wireframe Round 4 (2026-12-23)
The branch was rebased onto `eeb3137`. The `#wf-table` screen answers round 3 findings X1 to X9.
Screenshots: [review-wireframe-r4/](review-wireframe-r4/). Review page: [review.html](review.html).
The app, gallery, guide and `table-state.js` stay unchanged until the wireframe is approved.

#### Failing Checks First
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line`
Exit code: 1, against the round 3 screen. The 11 failures are the new X1 to X9 checks.

```text
  11 failed
  22 passed (2.1m)
```

#### Passing Wireframe Checks
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line`
Exit code: 0.

```text
  66 skipped
  98 passed (15.9s)
```

Command: `npx vitest run tests/unit/ui-wireframes.test.js`
Exit code: 0.

```text
      Tests  14 passed (14)
```

#### Screenshot Pass
A Playwright script in the Europe/Brussels zone captured 28 views from `file://`, light and dark.
It covered tooltips on hover and focus, menus near the viewport bottom, a scrolled open menu, read-only menus, paging, and 200% text.
Every line reported no element of `#wf-table` beyond the viewport and no console errors.

```text
$ grep -c "overflowing 0 errors 0" shots4.txt
28
```

#### Review Page
A Playwright script decided Q6 by keyboard, reloaded, and checked every evidence link.

```text
{"q6":"Accept","progress":"1 of 15 decided","rows":15,"frameRows":12,"missing":[],"errors":[]}
```

#### Full Check
Command: `python scripts/devops.py check`
Exit code: 0.

```text
All 29 markdown files passed linting.
All checks passed!
 Test Files  67 passed (67)
      Tests  2814 passed (2814)
  128 skipped
  1408 passed (5.0m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
```

### Wireframe Round 3 (2026-12-22)
The `#wf-table` screen applies the human's Q1–Q5 answers and round 2 findings N-01 to N-15.
Screenshots: [review-wireframe-r3/](review-wireframe-r3/). Review page: [review.html](review.html).
The app, gallery, guide and `table-state.js` stay unchanged until the wireframe is approved.

#### Failing Spec First
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line`
Exit code: 1, against the round 2 screen.

```text
  20 failed
  5 passed (2.2m)
```

#### Passing Wireframe Checks
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line`
Exit code: 0.

```text
[132/132] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:122:1 › scopes the shared screen helpers to one section
  50 skipped
  82 passed (16.4s)
```

#### Screenshot Pass
A Playwright script captured 43 views from `file://`: 1280, 820, 767, 390 and 320 px in both themes.
They include open row and screen menus, sticky header, all five start states, paging, and 200% text at 320 px.
Every line reported `errors 0` and a `scrollWidth` equal to the viewport width.

```text
$ grep -v "errors 0" shots.txt   # no output
$ wc -l < shots.txt
43
```

#### Review Page
A Playwright script decided two rows by keyboard, typed a note, and reloaded.

```text
{"values":{"q2":"Accept","q3":"Discuss","n03":"Looks right","progress":"2 of 20 decided","rows":20},"imgs":[1136,1136],"frameRows":12,"helpShown":true,"errors":[]}
```

#### Full Check
Command: `python scripts/devops.py check`
Exit code: 1. Only T0373's pre-existing `button-alignment.spec.js` failures remain; this branch changes no `src/` file.

```text
All 29 markdown files passed linting.
All checks passed!
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
[... 6 lines omitted: the same two checks in desktop-dark, mobile-light and mobile-dark ...]
  110 skipped
  1286 passed (6.0m)
**[ERROR]** Finished devops check in 375.5s with status: failed
```

### Wireframe Round 2 (2026-12-22)
The branch was rebased onto `2b80327` (T0376). The `#wf-table` screen of `docs/design/ui-wireframes.html` was rebuilt for round 1 findings WF-01 to WF-14.
Screenshots: [review-wireframe-r2/](review-wireframe-r2/). Review page: [review.html](review.html).
The app, gallery, guide and `table-state.js` are unchanged until the wireframe is approved.

#### Failing Spec First
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js --project desktop-light --reporter=line`
Exit code: 1, before the screen existed.

```text
    Error: expect(locator).toBeVisible() failed

    Locator: locator('#wf-table').locator('.toolbar[role="search"]')
    Expected: visible
[... 300 lines omitted ...]
  13 failed
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:44:1 › composes the filter from the toolbar, a stacked field, and a clear button 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:74:1 › sorts a mid-table byte column descending first by keyboard, keeping missing values last 
    [desktop-light] › tests/e2e/ui-wireframes-table.spec.js:167:5 › shows cards with a Sort by select at 390 px 
[... 10 lines omitted ...]
```

#### Passing Wireframe Checks
Command: `npx playwright test tests/e2e/ui-wireframes-table.spec.js tests/e2e/ui-wireframes.spec.js --reporter=line`
Exit code: 0.

```text
[83/84] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:59:9 › shows every screen in the dark theme over http
[84/84] [mobile-dark] › tests/e2e/ui-wireframes.spec.js:122:1 › scopes the shared screen helpers to one section
  26 skipped
  58 passed (8.3s)
```

Command: `npx vitest run tests/unit/ui-wireframes.test.js`
Exit code: 0.

```text
 Test Files  1 passed (1)
      Tests  14 passed (14)
```

Command: `npx eslint tests/e2e/ui-wireframes-table.spec.js tests/unit/ui-wireframes.test.js`
Exit code: 0, no output.

#### Screenshot Pass
A Playwright script captured the screen from `file://` at 1280, 390 and 320 px, light and dark.
It also captured sorted, focused, hovered, filtered, no-match, no-data, client-paged, server-paged and 200% text states.

```text
default-1280-light scrollWidth 1280 errors 0
default-390-light scrollWidth 390 errors 0
default-320-light scrollWidth 320 errors 0
no-match-390-dark scrollWidth 390 errors 0
server-pages-390-dark scrollWidth 390 errors 0
hover-status-1280-light scrollWidth 1280 errors 0
text-200-640-light scrollWidth 640 errors 0
text-200-1280-light scrollWidth 1280 errors 0
[... 17 more lines, all with errors 0 and no page overflow ...]
```

The screen has no menus, popovers or tooltips, so none needed placement checks.

#### Full Check
Command: `python scripts/bootstrap-dev-environment.py`, which ends with `python scripts/devops.py check`.
Exit code: 1. Markdown lint, ESLint, Ruff and 2759 Vitest tests passed.
The only failures are in `button-alignment.spec.js`, from main's second gallery form (`97810f0`). T0373 tracks them; this branch changes no `src/` file.

```text
All 29 markdown files passed linting.
 Test Files  66 passed (66)
      Tests  2759 passed (2759)
  8 failed
    [desktop-light] › tests/e2e/button-alignment.spec.js:142:1 › form and card buttons flow to the end edge 
    [desktop-light] › tests/e2e/button-alignment.spec.js:179:1 › separate bordered controls and containers in the gallery never touch borders 
[... 6 lines omitted: the same two checks in desktop-dark, mobile-light and mobile-dark ...]
  86 skipped
  1262 passed (4.9m)
**[ERROR]** Finished devops check in 305.0s with status: failed
```

### Wireframe Round 1 (2026-12-22)
A preview script checked the first proposal at 390 and 1280 px in both themes.

```text
390 light passed
390 dark passed
1280 light passed
1280 dark passed
```
