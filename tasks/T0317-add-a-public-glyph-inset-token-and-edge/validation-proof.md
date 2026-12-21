# Validation proof

## Failing tests before the change (desktop-light, mobile-light)
```
4 failed: an edge-end icon button aligns its glyph ... (locator #icon-button-edge-card resolved to 0 elements); an edge-start icon button reverses the pull ... (Expected: < 0, Received: 0)
10 passed
```

## After the change
```
npm run lint: no output, exit 0
npm test: Tests 2634 passed (2634)
npx playwright test tests/e2e/icon-button.spec.js tests/e2e/shell.spec.js tests/e2e/smoke.spec.js: 192 passed, 24 skipped
npx playwright test (full): 1166 passed, 50 skipped
```

## Not run
`python scripts/devops.py check` failed: ModuleNotFoundError: No module named support_python (tool not installed in this environment).
