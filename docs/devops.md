# DevOps
Development environment, versioning, planning workflow, and operational procedures for `support.webapp`.

---

## Development Environment
### Prerequisites
- Git, with access to the `gpellicciotta/support.webapp` GitHub repository.
- Python 3.15 or later, to install the tools below.
- Node.js 22.13 or later, with npm.
- The [plan](https://github.com/gpellicciotta/plan) CLI, for tasks and the plan store.
- [support.python](https://github.com/gpellicciotta/support.python) v3.1.0, installed by the bootstrap script.

### Setup
Bootstrap the checkout:

```bash
python scripts/bootstrap-dev-environment.py
```

The script creates `.venv`, installs Python tools, runs `npm ci`, installs Chromium, and runs all checks.
Linux hosts also need `npx playwright install --with-deps chromium` for browser system libraries.
The support.python pin lives in [requirements.txt](../scripts/requirements.txt); npm versions live in [package.json](../package.json).
The devops runner automatically uses `.venv` when present.

Run fast tests, all checks, or the local server:

```bash
python scripts/devops.py tests
python scripts/devops.py check
python scripts/devops.py serve --port 4173
```

`tests` runs pytest and Vitest; `test --slow` runs Playwright in desktop/mobile viewports and light/dark modes.
A browser test tagged `@any-theme` skips the dark projects, and one tagged `@any-width` skips the mobile projects.
Run `node scripts/tag-browser-tests.mjs --write` after adding or changing a browser test; a unit test fails on stale tags.
Without a selection, `test --slow` also runs the pack and pack-and-vendor integration tests, `npm run test:integration`.
`check` runs Markdown lint, Ruff, ESLint, the unit, browser, and integration tests, and `npm pack --dry-run`.
Task work and reviews run `tests` plus `tests --slow` with the affected spec files; `check` runs before releases.
The package ships source files directly; no compilation or copy step runs.
The server binds to localhost and serves `src/` with explicit JavaScript and CSS media types.
Playwright starts and stops its own server; CI runs `tests` and `check` on pushes and pull requests.
Gallery look helpers wait for stylesheet imports, fonts, and color transitions before reading computed styles.
Each Playwright run allocates a free localhost port, allowing checks while the developer server runs on port 4173.

Markdown lint runs offline because private repository links require credentials.
The `SW001` plugin replaces `MD014`, preserving internal links while treating sibling paths and ignored plan artifacts as external evidence.
Those artifacts are optional in source-only checkouts and CI.
[.lint-markdown.json](../.lint-markdown.json) excludes `CHANGELOG.md`, which is never linted.
Run `python scripts/devops.py format` to repair formatting, and `lint-markdown help --verbose` for the rule list.

---

## Command Line Tool
[cli.mjs](../bin/cli.mjs) vendors the package into an app and checks the copy, as [ADR-0005](adrs/ADR-0005-distribution-and-versioning.md) defines.
It runs on Node.js without dependencies; run it from the app root:

```bash
npx @gpellicciotta/support.webapp@{{version}} vendor --look {{look}} --to {{web-root}}/vendor/design --styles {{styles-folder}}
node {{support-webapp-checkout}}/bin/cli.mjs vendor --look {{look}} --to {{web-root}}/vendor/design --dry-run
node {{web-root}}/vendor/design/bin/check.mjs --format json
```

- `vendor` copies the look-neutral files, one look, `contract.json`, `manifest.json`, and `bin/check.mjs`.
- It writes the pin, `design.json`, with `version`, `look`, `target`, and `styles`.
- Rerun `vendor` to upgrade or repair a copy; it replaces only folders whose files its manifest lists.
- `--styles` repeats once per app stylesheet folder; a rerun without it keeps the pinned folders.
- `check` reports two jobs: integrity of the copy against its manifest and pin, and conformance of app styles.
- Conformance fails on raw colors outside token files and on primitive or `--_` private package tokens.
- It warns on deprecated tokens and on fixed or sticky positions outside shell styles.
- It skips the vendored copy inside a `styles` folder, and fails on a missing `styles` folder.
- Exit codes: 0 success, 1 operational or check failure, 2 invalid arguments.

The `prepack` script writes `manifest.json` with each file's look and SHA-256 hash; `postpack` removes it.
Both [manifest.mjs](../bin/manifest.mjs) and [check.mjs](../bin/check.mjs) normalize CRLF to LF for `css`, `js`, `mjs`, `json`, `svg`, `html`, `md`, and `txt` files.
Lone CR bytes stay unchanged, and other file types hash raw bytes, so LF and CRLF checkouts pass.
`vendor` refuses a package whose files differ from its `manifest.json`.

---

## App Generator
The `generate-app` action creates a new web app from [template/](../template/), as [ADR-0006](adrs/ADR-0006-generator.md) defines.
Run it from a checkout at a release tag, so the template and the vendored files come from one version:

```bash
git switch --detach v{{version}}
python scripts/devops.py generate-app {{app-name}} --look {{look}} [options] [-o {{output-dir}}]
```

- Shell options: `--scroll main|page`, `--nav` repeated for `sidebar`, `bottom`, `menu`, `breadcrumb`, or `none`.
- More options: `--width reading|narrow|content|full`, `--action-bar`, `--side-panel`, `--title`, and `--owner`.
- The output folder must not exist; it defaults to `./{{app-name}}`.
- A pre-release checkout version only warns, so previews can run from `main`.
- The app is written to a temporary sibling folder and renamed on success; a failure leaves no app files behind.
- Titles and owners may not hold quotes, backslashes, `<`, `>`, `&`, braces, or control characters.
- After copying, it runs `node bin/cli.mjs vendor --look {{look}} --to src/vendor/design --styles src/css` inside the app.
- It never runs `git init` or `plan init`; it prints those next steps instead.
- Exit codes: 0 success, 1 operational failure, 2 invalid options.

Template rules:
- Placeholders are `{{app-name}}`, `{{app-title}}`, `{{look}}`, `{{owner}}`, `{{year}}`, `{{design-version}}`, and `{{shell-classes}}`.
- A backslash before `{{` keeps a documentation placeholder literal; any other unfilled placeholder fails the generation.
- `<!-- if:{{condition}} -->` and `<!-- end:{{condition}} -->` lines in HTML files keep a block only when the options select it.
- Conditions are `sidebar`, `bottom`, `menu`, `breadcrumb`, `action-bar`, and `side-panel`; a `!` prefix negates one.
- Markdown lint and ESLint skip `template/`; [generate-app.test.js](../tests/integration/generate-app.test.js) generates one app per look.
  Each generated app then runs its own `check` with borrowed tools, never global ones.
  - Python comes from `SUPPORT_WEBAPP_PYTHON`, which the devops script sets to its own interpreter.
  - Without that variable, the test uses this checkout's `.venv`, then the main checkout's `.venv`.
  - `node_modules` comes from this checkout, or else the main checkout, through a junction.
  - The test skips any `node_modules` that lacks a generated app's development dependency, such as a cache-only folder.
  - [shared-tools.js](../tests/integration/shared-tools.js) holds this lookup.

---

## Versioning and Releasing
### Updating Versions
- [package.json](../package.json) owns the version, which must match the top heading in [CHANGELOG.md](../CHANGELOG.md).
- Run `python scripts/devops.py versions` to check agreement.
- `plan tasks stop {{task-id}} --status completed` raises the patch number for every completed task.
- Never edit the patch number yourself.
- Rename the heading to bump the minor or major version, as the change management guidelines require.

### Making a Release
Release from a clean, up-to-date `main` with [devops.py](../scripts/devops.py).
Preview first, then release:

```bash
python scripts/devops.py release --dry-run
python scripts/devops.py release --yes
```

Without `--yes`, the script asks you to type `release v{{version}}`.
The shared support.python release pipeline checks repository state, runs the full check, freezes versions, tags, and publishes a GitHub release.
It then opens the next development version.
Both version edits also set the two root versions in [package-lock.json](../package-lock.json).
The dry run lists each lockfile edit, and both commits stage the lockfile.
Review `python scripts/devops.py help --verbose` before releasing; publishing requires explicit authorization.

### Publishing the Package
Publishing the GitHub release triggers [publish.yml](../.github/workflows/publish.yml), as [ADR-0005](adrs/ADR-0005-distribution-and-versioning.md) decides.
The workflow calls the jobs of [ci.yml](../.github/workflows/ci.yml), then publishes `@gpellicciotta/support.webapp` to GitHub Packages.
Those jobs cover all of `check`: one runs lint, the fast tests, the integration tests, and the pack dry run.
Four more run the browser tests in parallel, each a quarter of the suite:

```bash
python scripts/devops.py tests --slow -- --shard={{part}}/4
```

A failing part does not stop the others, so one run shows every failure.
It fails when the release tag differs from `v` plus the `version` of [package.json](../package.json).
The workflow's own `GITHUB_TOKEN` authenticates the upload, so no publish secret exists.
A manual run from the Actions tab only rehearses the upload with `npm publish --dry-run`.
Watch the run after each release:

```bash
gh run list --workflow=publish.yml --limit 5
gh run watch {{run-id}}
```

`publishConfig` in [package.json](../package.json) points npm at `https://npm.pkg.github.com`.
`files` ships `src/` without the gallery and landing page, plus `bin/`, the manifest, and the project files.
[pack.test.js](../tests/integration/pack.test.js) checks that file list and these release settings.

### Installing from the Registry
GitHub Packages requires a token even for public packages.
Developers who run `vendor` from the registry add a classic token with `read:packages` to their user `.npmrc`:

```text
@gpellicciotta:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken={{github-token}}
```

App builds and hosting need no token, because each app commits its vendored copy.

### Reaching the Apps
After the user approves a release, create one backlog task per consuming app:

```bash
plan tasks create --project ../{{app}} --section Backlog "Vendor support.webapp v{{version}} and compare the screenshots."
```

Each task runs `vendor`, the app's checks, and the screenshot comparison of [ADR-0007](adrs/ADR-0007-documentation-and-verification.md).
[roadmap.md](roadmap.md) lists the consuming apps and when each adopts the system.

---

## Plan Store
Tasks live on the `plan` branch, checked out at `.plan/`; [PLAN.md](../PLAN.md) is a link into that checkout.
A fresh clone has no `.plan/` until you attach the store:

```bash
git clone https://github.com/gpellicciotta/support.webapp.git
cd support.webapp
plan init --store branch
```

Publish both refs when pushing: `main` for code and `plan` for tasks.

---

## Task Coordination Protocol
Tasks are managed only through the `plan` CLI:
1. Create: `plan tasks create "{{description}}"`, adding `--protocol adhoc` for small changes.
2. Start: `plan tasks start {{task-id}} --owner @{{agent}}` provisions a branch and worktree for standard tasks.
3. Execute: Work in the resolved workspace, keeping the task file in `.plan/tasks/` current.
4. Finalize: Pass all checks, update `CHANGELOG.md` and documentation, then run `plan tasks stop {{task-id}} --status completed`.
