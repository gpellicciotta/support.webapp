## Walkthrough & Validation

Release prepared and run from main by Claude, at the human's instruction "Go ahead with the full release. Release as v1.0.0".

Command: `python scripts/bootstrap-dev-environment.py` (creates .venv, then runs every check), exit code 0, on main 9b5558fd.

```text
[... summary lines only; full log has 2900+ lines ...]
All 29 markdown files passed linting.
All checks passed!
 Test Files  73 passed (73)
      Tests  3051 passed (3051)
  160 skipped
  2352 passed (28.8m)
 Test Files  3 passed (3)
      Tests  7 passed (7)
npm notice filename: gpellicciotta-support.webapp-0.7.0-pre.tgz
gpellicciotta-support.webapp-0.7.0-pre.tgz
exit 0
```

Command: `python scripts/devops.py release --dry-run --skip-checks`, exit code 0, on main 9b5558fd (planned v0.7.0 before the human chose v1.0.0).

```text
Release version: v0.7.0
Next version: v0.7.1-pre
Dry run: True
[dry-run] edit CHANGELOG.md: ## v0.7.0 [released: 2026-12-24]
[dry-run] edit package.json: "version": "0.7.0"
[dry-run] edit package-lock.json: root versions 0.7.0
[dry-run] git add CHANGELOG.md package.json package-lock.json
[dry-run] git commit -m "Released version 0.7.0."
[dry-run] build release assets from the frozen version
[dry-run] git tag v0.7.0
[dry-run] git push origin main
[dry-run] git push origin v0.7.0
[dry-run] gh release create v0.7.0 --title v0.7.0 --notes-file <notes-file> <built-assets>
[dry-run] edit CHANGELOG.md: ## v0.7.1-pre
[dry-run] edit package.json: "version": "0.7.1-pre"
[dry-run] edit package-lock.json: root versions 0.7.1-pre
[dry-run] git add CHANGELOG.md package.json package-lock.json
[dry-run] git commit -m "Started version 0.7.1-pre after the 0.7.0 release."
[dry-run] git push origin main
[dry-run] No changes were made.
```

Command: `python scripts/devops.py release --yes --skip-checks`, exit code 0, on main cb99309b after the 1.0.0-pre rename; checks skipped because only version strings changed since the full check.

```text
[... 192 lines omitted ...]
Command: git push origin main
Process ID: 3412805
To https://github.com/gpellicciotta/support.webapp.git
   7b84626e..a1e6acaf  main -> main
git push origin v1.0.0
Command: git push origin v1.0.0
Process ID: 3412952
To https://github.com/gpellicciotta/support.webapp.git
 * [new tag]           v1.0.0 -> v1.0.0
gh release create v1.0.0 --title v1.0.0 --notes-file <notes-file> <built-assets>
Command: gh release create v1.0.0 --title v1.0.0 --notes-file /tmp/release-notes-og4d3x4c/notes.md
Process ID: 3413014
https://github.com/gpellicciotta/support.webapp/releases/tag/v1.0.0
edit CHANGELOG.md: ## v1.0.1-pre
edit package.json: "version": "1.0.1-pre"
edit package-lock.json: root versions 1.0.1-pre
git add CHANGELOG.md package.json package-lock.json
Command: git add CHANGELOG.md package.json package-lock.json
Process ID: 3413065
git commit -m "Started version 1.0.1-pre after the 1.0.0 release."
Command: git commit -m "Started version 1.0.1-pre after the 1.0.0 release."
Process ID: 3413068
[main e3280c0e] Started version 1.0.1-pre after the 1.0.0 release.
 3 files changed, 5 insertions(+), 3 deletions(-)
git push origin main
Command: git push origin main
Process ID: 3413074
To https://github.com/gpellicciotta/support.webapp.git
   a1e6acaf..e3280c0e  main -> main
Released v1.0.0: https://github.com/gpellicciotta/support.webapp/releases/tag/v1.0.0.
```

Verification: `git rev-list --left-right --count origin/main...main` printed `0 0`; `git ls-remote --tags origin v1.0.0` printed `a1e6acaf... refs/tags/v1.0.0`; `gh release view v1.0.0` reported a published, non-draft, non-prerelease release with no assets, like v0.6.0 and v0.6.1.
