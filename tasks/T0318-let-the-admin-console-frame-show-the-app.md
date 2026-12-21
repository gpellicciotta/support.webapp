---
id: T0318
owner: "@codex"
session: codex-20261221-711ca1
needs: []
branch: task/T0318-let-the-admin-console-frame-show-the-app
worktree: .plan/work/T0318-let-the-admin-console-frame-show-the-app
status: active
started_at: "2026-12-21T20:59:26Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0318: Let the admin console frame show the app icon before its title

## Goals
Let an app give the admin console frame its icon, shown before the title in the top bar.
Apps that pass no icon look the same as today.
See the technical spec for the details and tests.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, `admin-console.js`, and the brand logo rules of `components.md`.
- [x] **[Implement]** Add the failing unit and e2e tests of the technical spec.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Add the option to the frame and use it in the demo.
- [ ] **[Verify]**    Run all checks and tests.
- [ ] **[Visual]**    Compare before and after screenshots of the demo, light and dark.
- [ ] **[Doc]**       Update `components.md` and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-13] **[Doc]**
  Companion task file scaffolded at task creation.
