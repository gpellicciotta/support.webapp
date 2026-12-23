### Declared Files
- docs/specs/visual-style-guide.md

### Tests
- Unit: none (documentation change only)
- Integration: none (documentation change only; `lint-markdown` and the fast tests must pass)

Completion check: `python scripts/devops.py tests` and `lint-markdown`.

### Exact change
In `docs/specs/visual-style-guide.md`, section `#### Actions menu`:
- Replace "Each screen lists its actions and view options in one Actions menu." with
  "Each screen lists its view-global actions and view options in one Actions menu."
- Replace "Put every action and view option of the screen in its Actions menu by default." with
  "Put every view-global action and view option in the Actions menu by default."
- Replace "A visible action stays in the Actions menu too, so the menu always lists every action." with
  "A visible view-global action stays in the Actions menu too, so the menu lists every view-global action."
- Add after the "View options change …" bullet:
  "- A view-global action acts on the whole screen, such as Download or Delete of the screen's item."
  "- Keep controls that act on part of the screen where they act, such as a step's checkbox, a form's submit, or a row's button; never list them in the Actions menu."
- Replace "A row or card with actions of its own gets its own ⋯ menu, which holds only those actions." with
  "- A row or card with one action shows it as one button; with two or more, it gets its own ⋯ menu holding only those actions."
- Replace the `**[Decided]**` and `**[Why]**` lines under the section with:
  "**[Decided]** The Actions menu holds view-global actions only; controls for part of the screen stay where they act."
  "**[Why]** One predictable place for screen actions, without moving row, step and form controls away from what they change."
Also add a CHANGELOG.md line under `## v0.7.0-pre`: "Docs: Limited the Actions menu rule to view-global actions, and showed a row's single action as one button."
