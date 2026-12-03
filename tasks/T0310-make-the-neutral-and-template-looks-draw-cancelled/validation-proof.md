## Walkthrough & Validation

### Changes
- `--color-status-cancelled` now aliases `--color-text-muted` in the neutral and template looks.
- The contract keeps it at least 60 apart from `--color-danger`, like in progress from primary.
- No visual change in other looks: they do not set the optional token.

### Red: token tests before the look change
`npx vitest run tests/unit/tokens.test.js` (exit 1)
```text
 FAIL  tests/unit/tokens.test.js > token contract > neutral > light > distinguishes --color-status-cancelled from --color-danger when present
 FAIL  tests/unit/tokens.test.js > token contract > neutral > dark > distinguishes --color-status-cancelled from --color-danger when present
 FAIL  tests/unit/tokens.test.js > token contract > _template > light > distinguishes --color-status-cancelled from --color-danger when present
 FAIL  tests/unit/tokens.test.js > token contract > _template > dark > distinguishes --color-status-cancelled from --color-danger when present
AssertionError: expected 0 to be greater than or equal to 60
      Tests  4 failed | 1900 passed (1904)
```

### Green: all checks
`python scripts/devops.py check` (exit 0)
```text
Command: python -m ruff check scripts tests
All checks passed!
Command: npm test
 Test Files  63 passed (63)
      Tests  2630 passed (2630)
Command: npm run test:slow
  50 skipped
  1158 passed (12.8m)
Command: npm run test:integration
 Test Files  3 passed (3)
      Tests  7 passed (7)
Command: npm pack --dry-run
gpellicciotta-support.webapp-0.5.2-pre.tgz
```
