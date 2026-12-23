## Walkthrough & Validation

### Summary of Changes
- Added `.field:has(> .field__help-toggle)` to the `field` inline-size container rule in `src/css/components/field.css`.
- Stacked `.field__label`, `.field__help-toggle`, and `.field__counter` into `grid-column: 1 / -1` inside `@container field (inline-size < 12em)`.
- Added a regression browser test in `tests/e2e/word-wrap.spec.js` covering `Copybook libraries` beside a help toggle at 320 px (100% text vs 200% text + WCAG 1.4.12 text spacing, with and without a hint).
- Extended `tests/e2e/ui-wireframes.spec.js` so `midWordBreaks` also checks WCAG 1.4.12 text spacing at 390 and 320 px (no `Copybook libraries` exemption existed on `main`, as it lives on T0368's unmerged branch).
- Updated `docs/specs/visual-style-guide.md` and `CHANGELOG.md`.

### Visual Verification Screenshots
- Before (320 px, light, 200% text + text spacing, `Copybook` breaks across 2 lines): [before-field-help-toggle-320-200-spacing.png](before-field-help-toggle-320-200-spacing.png)
- After (320 px, light, 200% text + text spacing, whole words with stacked toggle): [after-field-help-toggle-320-200-spacing.png](after-field-help-toggle-320-200-spacing.png)
- After (320 px, dark, 200% text + text spacing): [after-field-help-toggle-320-dark-200-spacing.png](after-field-help-toggle-320-dark-200-spacing.png)
- After gallery field baseline (390 px, light, 100% text, toggle beside label): [after-gallery-field-390-light.png](after-gallery-field-390-light.png)
- After gallery field baseline (1440 px, dark, 100% text, toggle beside label): [after-gallery-field-1440-dark.png](after-gallery-field-1440-dark.png)

### Red-Phase Proof (Before CSS Fix)
Command: `npx playwright test tests/e2e/word-wrap.spec.js --project=mobile-light -g "stacks its help toggle"`
Exit code: `1`

```text
Running 1 test using 1 worker

     1 … its label at 320 px with 200% text and text spacing so words stay whole
  ✘  1 …bel at 320 px with 200% text and text spacing so words stay whole (2.0s)

  1) [mobile-light] › tests/e2e/word-wrap.spec.js:199:1 › a field stacks its help toggle below its label at 320 px with 200% text and text spacing so words stay whole 

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  -  1
    + Received  + 26

    - Array []
    + Array [
    +   Object {
    +     "element": "label.field__label",
    +     "size": "177 px word on a 128 px line",
    +     "text": "Copybook libraries",
    +     "word": "Copybook",
    +   },
    +   Object {
    +     "element": "label.field__label",
    +     "size": "144 px word on a 128 px line",
    +     "text": "Copybook libraries",
    +     "word": "libraries",
    +   },
    +   Object {
    +     "element": "label.field__label",
    +     "size": "178 px word on a 39 px line",
    +     "text": "Copybook libraries",
    +     "word": "Copybook",
    +   },
    +   Object {
    +     "element": "label.field__label",
    +     "size": "144 px word on a 39 px line",
    +     "text": "Copybook libraries",
    +     "word": "libraries",
    +   },
    + ]
[... 10 lines omitted ...]
  1 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:199:1 › a field stacks its help toggle below its label at 320 px with 200% text and text spacing so words stay whole 
```

### Green-Phase Verification

Command: `npm run lint && npx vitest run`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .


 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0390-keep-field-labels-beside-a-help-toggle-whole


 Test Files  70 passed (70)
      Tests  2864 passed (2864)
   Start at  16:20:35
   Duration  15.32s (environment 32%, tests 26%, import 21%, transform 20%, worker 1%)
```

Command: `lint-markdown check docs/specs/visual-style-guide.md && PW_WORKERS=4 npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/word-wrap.spec.js tests/e2e/field.spec.js tests/e2e/field-polish.spec.js tests/e2e/form.spec.js`
Exit code: `0`

```text
All 1 markdown files passed linting.

Running 352 tests using 4 workers
[... 357 lines omitted ...]
  352 passed (2.5m)
```
