### Declared Files
- tests/e2e/table-state.spec.js

### Tests
- Unit: none (a browser-test-only fix; the browser test is the subject).
- Integration: first reproduce the flake with `npx playwright test tests/e2e/table-state.spec.js:5 --repeat-each 20` and record the failure. After the fix, `--repeat-each 50` passes in every project, and a deliberately broken asset URL still fails the test.

Completion check: `npx playwright test tests/e2e/table-state.spec.js:5 --repeat-each 50`.

### Exact change
- Prefer waiting for the page to settle (`waitUntil: 'networkidle'` or awaiting the icon sprite) before each `page.reload()`, so no request is in flight.
- If a race remains, ignore only `net::ERR_ABORTED` failures that occur during the test's own reload, by checking `request.failure().errorText` and a reload-in-progress flag; keep every other failure fatal.
- Check other specs that reload with the same listener, and apply the same fix where the pattern repeats; list each changed file.
