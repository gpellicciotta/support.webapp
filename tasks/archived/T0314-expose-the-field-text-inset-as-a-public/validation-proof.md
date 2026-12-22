# Validation proof

## Failing run before implementation (recorded from the earlier run)
```text
vitest tests/unit/field.test.js: Tests 1 failed | 20 passed (21)
playwright field.spec.js -g outside: 8 failed (no #field-outside specimen)
```

## Passing run after implementation
```text

> @gpellicciotta/support.webapp@0.5.2-pre lint
> eslint .

 Test Files  64 passed (64)
      Tests  2653 passed (2653)
  32 passed (8.6s)
full playwright run: 1178 passed, 50 skipped (4.1m)
```

devops.py check could not run in the worktree: no module named support_python.

## Round 1 rework (text range measurement, hanging icon)
```text
$ npx playwright test tests/e2e/field.spec.js -g outside  (before CSS fix; range measure)
Expected: <= 1 / Received: 24 (all projects, 390 and 1440 px)
$ npm run lint
exit 0
> eslint .

$ npm test
exit 0
 Test Files  64 passed (64)
      Tests  2653 passed (2653)
$ npx playwright test tests/e2e/field.spec.js
exit 0
  32 passed (8.5s)
```
