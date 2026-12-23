### Declared Files
- docs/specs/visual-style-guide.md
- docs/design/ui-wireframes.html
- tests/e2e/ui-wireframes.spec.js

### Tests
- Unit: none (documentation and wireframe change only)
- Integration: a `ui-wireframes.spec.js` test opens every Actions menu in `#wf-actions-menu` (each Place and Realm) and asserts none lists Load earlier or Load more; it also asserts the Log page place shows Load earlier and Load more buttons below the log, next to the "Page 7 of 7" line, with Load more disabled and its reason stated on the last page.

Completion check: `npx playwright test tests/e2e/ui-wireframes.spec.js` and `lint-markdown check docs/specs/visual-style-guide.md`.

### Exact change
Human decision (2026-12-23): paging controls belong to the list or table they page; they always sit below it, never in the Actions menu.
- `docs/specs/visual-style-guide.md`, section `#### Actions menu`:
  - Replace "Actions do something, such as Download, Load more, Open task, or Delete." with "Actions do something, such as Download, Open task, or Delete."
  - Add after the bullet that keeps part-of-screen controls in place: "- Put paging controls, such as Load earlier, Load more or a pager, below the list or table they page; never list them in the Actions menu."
- `docs/design/ui-wireframes.html`, `#wf-actions-menu`:
  - Log page place: remove the Load earlier and Load more menu items. Draw them as `.button` controls in an end-aligned row below the log, beside "Page 7 of 7 · 680 entries". Keep the disabled reasons ("This is the last page", and the paging reason) as visible hints that also describe the buttons via `aria-describedby`; disabled buttons use `aria-disabled` so they stay focusable.
  - Task log tab place: remove Load earlier from the menu's Execution log group and draw it as a button below the execution log entries.
  - Update the screen intro so it no longer implies paging lives in the menu.
- Add a CHANGELOG.md line under `## v0.7.0-pre`: "Docs: Put Load earlier and Load more below the list they page, out of the Actions menu."
