---
task: T0390
round: 1
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-23T16:33:10Z
reviewed_commit: "e3a6cbe"
base_commit: "030269d"
branch: task/T0390-keep-field-labels-beside-a-help-toggle-whole
session: antigravity-20261223-fdbb56
session_agent: antigravity
session_created_at: 2026-12-23T16:25:46Z
---
# Review Findings: Task T0390 (Round 1)

## Summary
TL;DR: Approved. `.field` now stacks `.field__help-toggle` below `.field__label` under `12em`, keeping `Copybook libraries` and other labels whole at 320 px with 200% text and WCAG 1.4.12 text spacing without breaking 100% text or column-form layouts.

- `src/css/components/field.css` adds `.field:has(> .field__help-toggle)` to the `field` inline-size container rule and spans `.field__label`, `.field__help-toggle`, and `.field__counter` across `grid-column: 1 / -1` inside `@container field (inline-size < 12em)`.
- `tests/e2e/word-wrap.spec.js` adds a regression test reproducing X6 (`Copybook libraries` beside a help toggle inside a `.card` at 320 px, verifying side-by-side layout at 100% text and stacked whole-word layout with a `>= 44 px` target at 200% text + WCAG 1.4.12 text spacing).
- `tests/e2e/ui-wireframes.spec.js` extends the 390 px and 320 px `midWordBreaks` check to cover WCAG 1.4.12 text spacing in addition to 200% text (confirmed no `Copybook libraries` exemption existed on `main`).
- `docs/specs/visual-style-guide.md` and `CHANGELOG.md` reflect the change accurately.
- Automated checks passed on `e3a6cbe`:
  - `npm run lint` (0 errors)
  - `npx vitest run` (70 files, 2864 tests passed)
  - `lint-markdown check docs/specs/visual-style-guide.md` (passed)
  - `PW_WORKERS=4 npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js tests/e2e/field.spec.js tests/e2e/field-polish.spec.js tests/e2e/form.spec.js` (352 passed)
  - `plan tasks validate T0390 --completion` (passed)
- Independent browser geometry probes across `neutral`, `warm`, and `bright` looks, `light` and `dark` themes, `ltr` and `rtl`, and `320`, `390`, and `1440 px` confirmed 0 console/page/HTTP errors, 0 escaping text, 0 mid-word breaks at 200% text + WCAG 1.4.12 text spacing across all five field combinations (hint+counter, hint-only, counter-only, plain, expanded inline help), `0.00 px` hint/counter inset alignment with control text, and working click toggle on `#field-live`.
- Side-by-side wireframe (`docs/design/ui-wireframes.html#wf-chip-combo`, the sole implemented approved wireframe screen) vs running app (`src/demo/visual-style-gallery.html#chip-combo`) captures show 0 structural or styling deviations across all wireframe widths (1280, 390, 320 px) and themes (light, dark), plus 320 px at 200% text with WCAG 1.4.12 text spacing (0 console/page/HTTP errors, 0 mid-word breaks, 0 escaping text, 0 wireframe horizontal scroll):

![UI pair: chip-combo 1280 light](round-1-chip-combo-1280-light.png)

![UI pair: chip-combo 1280 dark](round-1-chip-combo-1280-dark.png)

![UI pair: chip-combo 390 light](round-1-chip-combo-390-light.png)

![UI pair: chip-combo 390 dark](round-1-chip-combo-390-dark.png)

![UI pair: chip-combo 320 light](round-1-chip-combo-320-light.png)

![UI pair: chip-combo 320 dark](round-1-chip-combo-320-dark.png)

![UI pair: chip-combo 320 light 200% text and text spacing](round-1-chip-combo-320-light-200-spacing.png)

![UI pair: chip-combo 320 dark 200% text and text spacing](round-1-chip-combo-320-dark-200-spacing.png)

## Defects
None.

## Process Gaps
- Non-blocking (pre-existing on `main`): inside a `.card` at 320 px with 100% text (`240 px` field width, `>= 12em`), a `.field` with `.field__help-toggle` and `.field__counter` but no `.field__hint` uses three columns (`77px 44px 95px`) because column 3 reserves the counter's full width plus both-side inset padding; that leaves `77 px` for row 1's label and breaks `Copybook` (`80 px`) at 100% text. This reproduces identically on `main` and is outside T0390's 200% text + text-spacing goal; consider a small follow-up so `.field__counter` without a hint does not narrow column 1.
- Non-blocking: `tests/e2e/word-wrap.spec.js`, `docs/specs/visual-style-guide.md`, and `CHANGELOG.md` were not listed in Declared Files; the Execution Log documents them and `plan tasks validate T0390 --completion` passes.
- Non-blocking: the task completion check mentions `tests/e2e/gallery*.spec.js`, which matches no files in `tests/e2e/`; the worker appropriately ran the relevant gallery specs (`word-wrap`, `field`, `field-polish`, `form`) alongside `ui-wireframes`.

## Required Rework
None.
