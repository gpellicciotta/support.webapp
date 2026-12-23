# T0385 Technical Specifications

## Technical Specifications

### Declared Files
- `src/css/page.css`
- `src/css/components/form.css`
- `src/css/components/field.css`
- `src/css/components/field-group.css`
- `src/css/components/checkbox.css`
- `src/css/components/radio.css`
- `src/css/components/segmented.css`
- `src/css/components/switch.css`
- `src/demo/gallery.css`
- `docs/specs/visual-style-guide.md`
- `tests/e2e/word-wrap.spec.js`
- `tests/unit/word-wrap.test.js`

### Tests
- Unit: Verify CSS wrapping and narrow container-query stacking contracts across `form.css`, `field.css`, `field-group.css`, `checkbox.css`, `radio.css`, `switch.css`, and `page.css`, with no `overflow-wrap: anywhere` or `word-break: break-all`.
- Integration: Verify `#form`, `#field`, `#field-group`, `#segmented`, and `#switch` keep all text, `.field__help-toggle` controls, and stacked switch errors inside their boxes without mid-word breaks at 390 and 320 px with 200% text and WCAG 1.4.12 text spacing, alongside the full browser and unit suites.

Completion check: npm run lint && npm test && lint-markdown check --offline && npx playwright test
Size estimate: 12 files, 429 lines
Size note: Fixes five coupled form-family sections plus checkbox, radio, heading wrap, gallery container, guide, and tests in one pass; `form.css` reindents its existing column block inside `@container`.

## Root Causes and Changes
- `src/css/components/form.css`: `.form--columns` forced a 6rem label column even at 8em (320 px, 200% text), crushing column 2 to 40 px. Added `container: form / inline-size` and gated the two-column layout behind `@container form (inline-size >= 16em)`, with `flex: 1 1 min(100%, var(--target-min))` on column segmented options.
- `src/css/components/field.css`: `.field > .field__label` was pinned to column 1 even without a help toggle, letting `.field__counter` squeeze it; `.field__help-toggle` sat in column 2 alone and its track had `minmax(0, 1fr)`, allowing long labels to push the help button outside `.field`; `.field__hint` and `.field__counter` stayed side-by-side below 12em. Spanned `.field__label` full width when no help toggle exists, spanned `.field__help-toggle` across `2 / -1` with `minmax(var(--target-min), 1fr)`, stacked `.field__hint` above `.field__counter` below 12em, aligned stacked switch/checkbox/radio pertaining messages to `var(--space-1)`, and capped column gap to `min(var(--space-3), 3.75vw)`.
- `src/css/components/field-group.css`, `src/css/components/checkbox.css`, `src/css/components/radio.css`: `.field-group` lacked an explicit `minmax(0, 1fr)` track and blew its indent up to 32 px at 200% text. Added `container: field-group / inline-size`, `grid-template-columns: minmax(0, 1fr)`, and `--_field-group-indent: min(var(--space-4), 5vw)`. Switched `.checkbox` and `.radio` to shrinkable grids and stacked control above label below 9em.
- `src/css/components/switch.css`: At 320–390 px with 200% text and spacing, the 80 px track plus gap left less room than "Notifications". Stacked `.switch` below 11em so the label keeps full width.
- `src/css/components/segmented.css` and `src/css/page.css`: Added `overflow-wrap: break-word` to `.segmented__legend`, `.segmented__option` (with block padding), and base headings (`h1`–`h6`), plus `container-type: inline-size` on `body` and `.gallery-main` and `max-inline-size: 100%` on `.state`.
