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

### Green Phase: Completion Check and Affected Browser Specs

Command: `npx playwright test tests/e2e/word-wrap.spec.js -g "help page" && SUPPORT_WEBAPP_PYTHON=/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python npm run test:integration && npm pack --dry-run`
Exit code: `0`

```text
Running 20 tests using 6 workers
[... 30 lines omitted ...]
  ✓  18 … text inside its boxes at 390 px with 200% text and text spacing (1.2s)  ✓  17 …lp page keeps its text inside its boxes at 320 px with 200% text (1.3s)  ✓  19 … text inside its boxes at 320 px with 200% text and text spacing (1.2s)  ✓  20 …ease notes words whole at 320 px with 200% text and text spacing (1.4s)
  20 passed (9.3s)

> @gpellicciotta/support.webapp@0.5.2-pre test:integration
> vitest run --config vitest.integration.config.js

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0389-keep-help-page-card-words-whole-at-320

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  13:54:40
   Duration  50.48s (tests 100%)
[... 160 lines omitted ...]
npm notice total files: 146
npm notice
gpellicciotta-support.webapp-0.5.2-pre.tgz
```

Command: `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/help-page.spec.js tests/e2e/card.spec.js`
Exit code: `0`

```text
Running 144 tests using 6 workers
[... 145 lines omitted ...]
  ✓  141 …he portal inbox keeps its text inside at 320 px with 200% text (963ms)  ✓  140 …d release notes keep their text inside at 320 px with 200% text (1.5s)  ✓  138 …eep their text inside at 390 px with 200% text and text spacing (1.6s)  ✓  143 …eeps its text inside at 320 px with 200% text and text spacing (810ms)  ✓  144 …ec.js:251:1 › hidden inbox and release-notes chips stay hidden (836ms)  ✓  142 …eep their text inside at 320 px with 200% text and text spacing (1.4s)
  144 passed (33.1s)
```

Command: `npx playwright test tests/e2e/shell.spec.js tests/e2e/gallery.spec.js`
Exit code: `0`

```text
Running 184 tests using 6 workers
[... 185 lines omitted ...]
  ✓  179 …sole opens its navigation as a drawer under the bar below 64rem (1.6s)
  24 skipped
  160 passed (29.3s)
```

Command: `npx playwright test tests/e2e/ui-wireframes.spec.js`
Exit code: `0`

```text
Running 56 tests using 6 workers
[... 72 lines omitted ...]
  ✓  54 …ps every screen's text inside its boxes at 320 px with 200% text (1.3s)  ✓  56 …spec.js:159:1 › scopes the shared screen helpers to one section (822ms)
  56 passed (22.1s)
```

### Fast Suite and Linters

Command: `npm run lint && npm test`
Exit code: `0`

```text
> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .

> @gpellicciotta/support.webapp@0.5.2-pre test
> vitest run

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0389-keep-help-page-card-words-whole-at-320

 Test Files  70 passed (70)
      Tests  2835 passed (2835)
   Start at  13:53:27
   Duration  4.39s (environment 37%, tests 28%, import 18%, transform 16%, worker 1%)
```

Command: `/mnt/dev-volume/Dev-Projects/support.python/.venv/bin/lint-markdown check --offline && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff check scripts tests && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff format --check scripts tests && /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m pytest`
Exit code: `0`

```text
All 29 markdown files passed linting.
All checks passed!
10 files already formatted
============================= test session starts ==============================
platform linux -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
[... 11 lines omitted ...]
============================== 68 passed in 0.99s ==============================
```

### Before and After Screenshots (320 px, 200% Text + WCAG 1.4.12 Text Spacing)

- Help page (light): [before light](before-help-page-320-light.png), [after light](after-help-page-320-light.png)
- Help page (dark): [before dark](before-help-page-320-dark.png), [after dark](after-help-page-320-dark.png)
