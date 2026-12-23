## Walkthrough & Validation
Updated the `#### Actions menu` section in [visual-style-guide.md](../../../../docs/specs/visual-style-guide.md) to limit the Actions menu rule to view-global actions and view options, keep part-of-screen controls where they act, and show a row or card with one action as one button (and two or more as a `⋯` menu). Added the matching entry to [CHANGELOG.md](../../../../CHANGELOG.md).

Command: `PATH="/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin:$PATH" /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python scripts/devops.py tests`
Exit code: `0`

```text
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m pytest
Process ID: 1170785
============================= test session starts ==============================
platform linux -- Python 3.15.2, pytest-9.2.0, pluggy-1.7.0
rootdir: /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0395-limit-the-actions-menu-rule-to-view-global
configfile: pyproject.toml
testpaths: tests
plugins: timeout-2.4.0, xdist-3.8.0
timeout: 30.0s
timeout method: signal
timeout func_only: False
created: 3/3 workers
3 workers [68 items]
....................................................................     [100%]
============================== 68 passed in 0.63s ==============================
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm test
Process ID: 1170879
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0395-limit-the-actions-menu-rule-to-view-global
 Test Files  70 passed (70)
      Tests  2896 passed (2896)
   Start at  21:33:31
   Duration  3.57s (environment 42%, tests 33%, import 21%, transform 3%, worker 1%)
    Isolate  70 workers spawned · ~290ms startup each (spawn + environment, per file)
             at least ~1.56s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `PATH="/mnt/dev-volume/Dev-Projects/support.webapp/node_modules/.bin:$PATH" /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python scripts/devops.py lint`
Exit code: `0`

```text
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/lint-markdown check --offline
Process ID: 1172026
All 29 markdown files passed linting.
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff check scripts tests
Process ID: 1172055
All checks passed!
Command: /mnt/dev-volume/Dev-Projects/support.python/.venv/bin/python -m ruff format --check scripts tests
Process ID: 1172114
10 files already formatted
Command: /home/dev/.local/state/fnm_multishells/3965222_1796990743253/bin/npm run lint
Process ID: 1172150
> @gpellicciotta/support.webapp@0.7.0-pre lint
> eslint .
```
