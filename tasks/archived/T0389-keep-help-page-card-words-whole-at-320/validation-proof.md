## Walkthrough & Validation

### Red Phase: Failing Mid-Word Break and Expanded FAQ Checks

Command: `npx playwright test tests/e2e/word-wrap.spec.js -g "help page|nested card" --project=mobile-light`
Exit code: `1`

```text
Running 6 tests using 6 workers
[... 80 lines omitted ...]
  3) [mobile-light] › tests/e2e/word-wrap.spec.js:127:9 › the help page keeps its text inside its boxes at 320 px with 200% text and text spacing 

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  -  1
    + Received  + 86

    - Array []
    + Array [
    +   Object {
    +     "element": "h2.card__title",
    +     "size": "233 px word on a 208 px line",
    +     "text": "Application & Support",
    +     "word": "Application",
    +   },
    +   Object {
    +     "element": "p.card__text",
    +     "size": "254 px word on a 208 px line",
    +     "text": "Sample placeholder workspace guides demonstrating definition",
    +     "word": "demonstrating",
    +   },
[... 140 lines omitted ...]
  5 failed
    [mobile-light] › tests/e2e/word-wrap.spec.js:127:9 › the help page keeps its text inside its boxes at 390 px with 200% text and text spacing 
    [mobile-light] › tests/e2e/word-wrap.spec.js:127:9 › the help page keeps its text inside its boxes at 320 px with 200% text 
    [mobile-light] › tests/e2e/word-wrap.spec.js:127:9 › the help page keeps its text inside its boxes at 320 px with 200% text and text spacing 
    [mobile-light] › tests/e2e/word-wrap.spec.js:143:1 › the help page keeps expanded FAQ and release notes words whole at 320 px with 200% text and text spacing 
    [mobile-light] › tests/e2e/word-wrap.spec.js:161:1 › a nested card eases its padding below a narrow container width so its words stay whole 
  1 passed (2.9s)
```

### Round 2 Red Phase: Failing Drawer Glyph Alignment Check at 200% Text

Command: `npx playwright test tests/e2e/shell.spec.js -g "drawer glyphs line up" --project=mobile-light`
Exit code: `1`

```text
Running 2 tests using 2 workers

     1 …nsole drawer glyphs line up with the nav toggle at 320 px with 200% text
     2 …nsole drawer glyphs line up with the nav toggle at 390 px with 200% text
  ✘  1 …rawer glyphs line up with the nav toggle at 320 px with 200% text (1.3s)  ✘  2 …rawer glyphs line up with the nav toggle at 390 px with 200% text (1.3s)

  1) [mobile-light] › tests/e2e/shell.spec.js:521:5 › admin-console drawer glyphs line up with the nav toggle at 320 px with 200% text 

    Error: expect(received).toBeLessThan(expected)

    Expected: < 0.5
    Received:   8
[... 12 lines omitted ...]
  2) [mobile-light] › tests/e2e/shell.spec.js:521:5 › admin-console drawer glyphs line up with the nav toggle at 390 px with 200% text 

    Error: expect(received).toBeLessThan(expected)

    Expected: < 0.5
    Received:   4.5
[... 12 lines omitted ...]
  2 failed
    [mobile-light] › tests/e2e/shell.spec.js:521:5 › admin-console drawer glyphs line up with the nav toggle at 320 px with 200% text 
    [mobile-light] › tests/e2e/shell.spec.js:521:5 › admin-console drawer glyphs line up with the nav toggle at 390 px with 200% text 
```

### Round 2 Green Phase: Completion Check, Affected Browser Specs, Fast Suite, and Linters

Command: `npx playwright test tests/e2e/shell.spec.js -g "drawer glyphs line up" && npm run lint && npm test && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/lint-markdown check --offline && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff check scripts tests && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff format --check scripts tests && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m pytest`
Exit code: `0`

```text
Running 8 tests using 6 workers
[... 10 lines omitted ...]
  8 passed (5.6s)

> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .

> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run

 Test Files  70 passed (70)
      Tests  2835 passed (2835)
   Start at  14:02:07
   Duration  8.94s (environment 42%, tests 30%, import 24%, transform 3%, worker 1%)

All 29 markdown files passed linting.
All checks passed!
10 files already formatted
============================= test session starts ==============================
platform linux -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
[... 11 lines omitted ...]
============================== 68 passed in 0.89s ==============================
```

Command: `npx playwright test tests/e2e/word-wrap.spec.js -g "help page" && npx playwright test tests/e2e/shell.spec.js tests/e2e/card.spec.js tests/e2e/help-page.spec.js tests/e2e/word-wrap.spec.js`
Exit code: `0`

```text
Running 20 tests using 6 workers
[... 26 lines omitted ...]
  ✓  18 …p page keeps its text inside its boxes at 320 px with 200% text (979ms)  ✓  16 …lp page keeps its text inside its boxes at 390 px with 200% text (1.4s)  ✓  15 …ease notes words whole at 320 px with 200% text and text spacing (1.7s)  ✓  19 … text inside its boxes at 320 px with 200% text and text spacing (1.1s)  ✓  20 …ease notes words whole at 320 px with 200% text and text spacing (1.5s)
  20 passed (9.3s)

Running 336 tests using 6 workers
[... 340 lines omitted ...]
  ✓  333 …he portal inbox keeps its text inside at 320 px with 200% text (891ms)  ✓  330 …eep their text inside at 390 px with 200% text and text spacing (1.5s)  ✓  332 …d release notes keep their text inside at 320 px with 200% text (1.6s)  ✓  335 …eeps its text inside at 320 px with 200% text and text spacing (877ms)  ✓  336 …ec.js:251:1 › hidden inbox and release-notes chips stay hidden (921ms)  ✓  334 …eep their text inside at 320 px with 200% text and text spacing (1.5s)
  24 skipped
  312 passed (58.4s)
```

### Before and After Screenshots (320 px, 200% Text)

- Help page with text spacing (light): [before light](before-help-page-320-light.png), [after light](after-help-page-320-light.png)
- Help page with text spacing (dark): [before dark](before-help-page-320-dark.png), [after dark](after-help-page-320-dark.png)
- Admin console drawer glyph alignment (200% text): [after light](after-drawer-320-light.png), [after dark](after-drawer-320-dark.png)
