---
id: T0380
owner: "@gemini"
session: antigravity-20261223-5beb3c
needs: []
branch: task/T0380-stop-the-chip-combo-wireframe-s-remove-buttons
worktree: .plan/work/T0380-stop-the-chip-combo-wireframe-s-remove-buttons
status: active
started_at: "2026-12-23T16:56:55Z"
ended_at: —
review: different-agent
preview: none
protocol: standard
---
# T0380: Stop the chip combo wireframe's remove buttons overflowing 320 px screens at 200% text

## Goals
Make sure the chip combo wireframe's remove buttons stay inside 320 px screens at 200% text.
T0384 reworks `#wf-chip-combo` so buttons wrap below labels; this task verifies the result and fixes any leftover.

## Requirements
- After T0384 merges, open `docs/design/ui-wireframes.html#wf-chip-combo` at 320 and 390 px with 200% text, light and dark.
- Assert in `tests/e2e/ui-wireframes.spec.js` that every remove and move button stays inside its chip and the viewport.
- Fix any remaining overflow in the wireframe section; capture before and after screenshots.
- Remove `wf-chip-combo` from the wireframe escape exclusion if T0388 has not already done so.

## Task Execution Steps
- [x] **[Implement]** Add the button containment assertion and record its first run.
- [x] **[Implement]** Fix any leftover overflow in the wireframe section.
- [x] **[Verify]**    Run the wireframe spec, then the full devops check.
- [x] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Review]**
  Review raised from agent to different-agent.

- [2026-12-23] **[Implement]**
  Added button containment and status-line overflow assertions, and wrapped #wf-chip-combo .wireframe-log to fix 320 px overflow.
  - Confirmed T0384 kept all remove and move buttons inside chips.
  - Confirmed T0388 already removed wf-chip-combo from wireframe escape exclusions.

