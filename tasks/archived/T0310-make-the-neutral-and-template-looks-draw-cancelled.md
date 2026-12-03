---
id: T0310
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T11:51:15Z"
ended_at: "2026-12-03T13:57:37Z"
review: human
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-03T12:07:31Z"
reviewed_by: "@giova"
completion-commit: b7aba345890ba01c18471dd47c1028e0e74aaead
---
# T0310: Make the neutral and template looks draw Cancelled status icons gray instead of the orange danger color

## Goals
ToDo's ADR-0006 makes Cancelled gray and keeps red and orange for failure and danger.
The neutral and template looks aliased `--color-status-cancelled` to `--color-danger`, an orange.
Alias it to `--color-text-muted` instead, and let the contract keep it apart from danger.
Completion check: `python scripts/devops.py check` passes.
Size estimate: 5 files, 20 lines

### Declared Files
- src/contract.json
- src/looks/neutral/look.css
- src/looks/_template/look.css
- docs/specs/looks/neutral.md
- CHANGELOG.md

## Task Execution Steps
- [x] **[Read]**      Read the status tokens in the looks, the contract, and the token tests.
- [x] **[Implement]** Add a `distinctFrom` danger check to the cancelled contract entry.
- [x] **[Verify]**    Run the token tests and confirm they fail.
- [x] **[Implement]** Alias `--color-status-cancelled` to the muted text color in both looks.
- [x] **[Verify]**    Run `python scripts/devops.py check`.
- [x] **[Doc]**       Update the neutral look spec and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Aliased --color-status-cancelled to --color-text-muted in the neutral and template looks; the contract keeps it apart from danger.

- [2026-12-03] **[Verify]**
  Token tests failed first; python scripts/devops.py check then passed; see validation-proof.md.

- [2026-12-03] **[Verify]**
  Recorded task outcomes.
  - Files touched: 5.
  - Lines touched: 14.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 1 approved by @giova.

- [2026-12-03] **[Complete]**
  Task completed successfully.

