# T0383 Validation Proof
Verification of the generated-app integration test fix, run on 2026-12-23 in the task worktree.

## Reproduction Before the Fix
The worktree has no `node_modules` of its own; Node tools resolve through the parent main checkout.

- Command: `npx vitest run --config vitest.integration.config.js tests/integration/generate-app.test.js -t neutral`, with a worktree `.venv`.
  ```text
  Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@stylistic/eslint-plugin' imported from /tmp/design-generate-AjSSsp/sample-neutral/eslint.config.js
        Tests  1 failed | 2 skipped (3)
  ```
- Same command without any `.venv`, as in the main checkout, where the test fell back to PATH `python3`.
  ```text
  ModuleNotFoundError: No module named 'support_python'
        Tests  1 failed | 2 skipped (3)
  ```

## Failing Tests Before the Implementation
- Command: `npx vitest run tests/unit/shared-tools.test.js`.
  ```text
  Error: Cannot find module '../integration/shared-tools.js' imported from .../tests/unit/shared-tools.test.js
  ```
- Command: `.venv/bin/python -m pytest -q tests/test_devops_python.py`.
  ```text
  FAILED tests/test_devops_python.py::test_export_python_keeps_an_explicit_interpreter
  FAILED tests/test_devops_python.py::test_export_python_sets_the_running_interpreter
  2 failed in 0.43s
  ```

## Unit Tests After the Implementation
- Command: `npx vitest run tests/unit/shared-tools.test.js`.
  ```text
   Test Files  1 passed (1)
        Tests  12 passed (12)
  ```
- Command: `.venv/bin/python -m pytest -q tests/test_devops_python.py`.
  ```text
  2 passed in 3.30s
  ```

## Integration Scenarios
- Fresh worktree: no worktree `node_modules`, worktree `.venv` present.
  Command: `npx vitest run --config vitest.integration.config.js tests/integration/generate-app.test.js`.
  ```text
        Tests  3 passed (3)
  ```
- Main-checkout layout: no `.venv` in the worktree or the main checkout.
  The interpreter comes only from `SUPPORT_WEBAPP_PYTHON`, pointing at a separate virtual environment in `/tmp`.
  Command: `SUPPORT_WEBAPP_PYTHON=/tmp/t0383-python/bin/python npx vitest run --config vitest.integration.config.js tests/integration/generate-app.test.js`.
  ```text
        Tests  3 passed (3)
  ```
- No interpreter at all: the test fails at once with setup guidance instead of a deep `ModuleNotFoundError`.
  ```text
  AssertionError: No Python interpreter with support.python. Run "python scripts/devops.py check", set SUPPORT_WEBAPP_PYTHON, or bootstrap a .venv in one of: .../T0383-make-the-generated-app-integration-tests-pass-on, .../support.webapp.: expected null not to be null
  ```

## Full Check
- Command: `python3 scripts/devops.py check`, in the worktree, which exited 0.
  The devops script re-executed itself in the worktree `.venv` and exported that interpreter.
  ```text
  All 29 markdown files passed linting.
  All checks passed!
  > eslint .
  ============================== 68 passed in 0.72s ==============================
   Test Files  68 passed (68)
        Tests  2826 passed (2826)
    62 skipped
    1342 passed (5.6m)
   Test Files  3 passed (3)
        Tests  7 passed (7)
  gpellicciotta-support.webapp-0.5.2-pre.tgz
  exit=0
  ```

## Limits
- The main checkout itself has no `.venv`, and its code changes only at integration.
  So the main run is covered by the main-checkout layout scenario above, not by a run in that folder.
- A plain `npx vitest` in the main checkout still needs a `.venv` there or `SUPPORT_WEBAPP_PYTHON`; it now says so.
