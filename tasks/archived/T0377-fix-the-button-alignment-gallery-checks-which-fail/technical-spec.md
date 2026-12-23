## Technical Specifications
Root cause: commit 97810f0 added a column form to the gallery `#form` section.
The button-alignment spec still assumed one form there.
- `locator('#form .form')` now resolves two forms, so Playwright strict mode fails.
- The action-container count rose from 6 to 7.

The fix scopes the end-edge checks to each form and expects 7 action containers.

### Declared Files
- tests/e2e/button-alignment.spec.js
- CHANGELOG.md

### Tests
- Unit: none (the change only touches a browser spec; no unit-level logic changes)
- Integration: `npx playwright test tests/e2e/button-alignment.spec.js` passes in all four projects.

Completion check: `python scripts/devops.py check`
