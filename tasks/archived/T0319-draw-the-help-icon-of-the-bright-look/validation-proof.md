# Validation proof

## Before the fix
```text
$ npx vitest run tests/unit/icon.test.js
 Test Files  1 failed (1)
      Tests  1 failed | 75 passed (76)
```

## After the fix
```text
$ npx vitest run tests/unit/icon.test.js
 Test Files  1 passed (1)
      Tests  76 passed (76)
$ npx vitest run
 Test Files  64 passed (64)
      Tests  2661 passed (2661)
```

## Not run
- `python scripts/devops.py check`: ModuleNotFoundError support_python (not installed here).
- Before and after screenshots: no browser run in this turn.
