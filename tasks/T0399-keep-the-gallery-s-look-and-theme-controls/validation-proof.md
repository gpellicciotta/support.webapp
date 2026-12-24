## Walkthrough & Validation

### Key changes
- `src/demo/gallery.css`: the Look and Accent selects take the menu width, capped at their row; the control column may shrink.
- `src/css/components/avatar.css`: `.avatar-stack` wraps onto more rows when its portraits outgrow the container.
- `tests/e2e/word-wrap.spec.js`: a 320 px, 200% text check of every gallery control and the page scroll width, plus a 1280 px layout check.

The avatar stack caused the remaining 24 px of sideways scroll once the controls fit.
The 1280 px control geometry matched the pre-change geometry exactly in a temporary probe.

### Red phase: new test before the fix
Command: `npx playwright test tests/e2e/word-wrap.spec.js -g "gallery controls stay inside" --reporter=line`
Exit code: 1

```text
  8) [mobile-dark] › tests/e2e/word-wrap.spec.js:28:5 › the gallery controls stay inside a 320 px viewport with 200% text and text spacing 

    Error: gallery controls past the viewport edge

    expect(received).toEqual(expected) // deep equality

    - Expected  - 1
    + Received  + 8

    - Array []
    + Array [
    +   "div 16-400",
    +   "label 16-400",
    +   "select#look-select 16-400",
    +   "div 16-400",
    +   "label 16-400",
    +   "select#accent-select 16-400",
    + ]
[... 8 lines omitted ...]
  8 failed
```

After the select fix alone, the page still scrolled by 24 px from the avatar stack:

```text
    Error: page scrolls sideways

    expect(received).toBeLessThanOrEqual(expected)

    Expected: <= 0
    Received:    24
```

The 1280 px check fails against a rejected `min-inline-size: min(var(--width-menu), 100%)` variant:

```text
    Error: expect(received).toEqual(expected) // deep equality

    - Expected  - 2
    + Received  + 2

      Array [
    -   192,
    -   192,
    +   98,
```

### Completion check
Command: `npx playwright test tests/e2e/word-wrap.spec.js tests/e2e/verify-ui.spec.js tests/e2e/card.spec.js --reporter=line`
Exit code: 0

```text
[... 958 lines omitted ...]
[309/312] [mobile-dark] › tests/e2e/word-wrap.spec.js:324:9 › open menu, popover, tooltip, toast, account menu, and detail panel keep text inside at 320 px with 200% text and text spacing
[310/312] [mobile-dark] › tests/e2e/word-wrap.spec.js:392:9 › inbox and expanded release notes keep their text inside at 320 px with 200% text and text spacing
[311/312] [mobile-dark] › tests/e2e/word-wrap.spec.js:410:9 › the portal inbox keeps its text inside at 320 px with 200% text and text spacing
[312/312] [mobile-dark] › tests/e2e/word-wrap.spec.js:426:1 › hidden inbox and release-notes chips stay hidden
  10 skipped
  302 passed (5.2m)
```

### Screenshots
Gallery header at 320 px with 200% text: [before](before-320-text200-light.png), [after](after-320-text200-light.png).
Dark theme: [before](before-320-text200-dark.png), [after](after-320-text200-dark.png).
At 390 px: [before](before-390-light.png), [after](after-390-light.png); at 1440 px: [before](before-1440-light.png), [after](after-1440-light.png).
Avatar stack at 320 px with 200% text: [before](before-avatar-stack-320-text200-dark.png), [after](after-avatar-stack-320-text200-dark.png).
The screenshot runs reported no console errors or failed requests through `openGallery`.

### Full check
Command: `plan tasks supervise T0399 --timeout 1h -- python scripts/devops.py check` (verification 20261224T003147-2835619-d277f7, PID 2835718)
Exit code: 0 (supervisor record: `"exit_code": 0`, `"timed_out": false`)

```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
10 files already formatted
Command: npm run lint
Command: {{worktree}}/.venv/bin/python -m pytest
============================== 68 passed in 1.29s ==============================
Command: npm test
 Test Files  70 passed (70)
      Tests  2916 passed (2916)
Command: npm run test:slow
  1824 passed (20.7m)
Command: npm run test:integration
 Test Files  3 passed (3)
      Tests  7 passed (7)
Command: npm pack --dry-run
[... 2392 lines omitted ...]
```

The block keeps each command line and summary line of the 2410-line log; the omitted lines are per-test progress and npm pack notices.
