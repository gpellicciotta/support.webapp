# ADR-0003: Components and Patterns
Defines the markup contract, naming link, JavaScript approach, modularity, sharing rule, catalog, and shared patterns.

- Status: Accepted on 2026-11-12, in review round 2 of the planning task.
- Date: 2026-11-11.
- **[Decided]** with the user on 2026-11-10: loading, popovers, internationalization, and shipping modules in the package.
- **[Decided]** with the user on 2026-11-11: family-portal migrates to `data-i18n` attributes.
- **[Decided]** with the user on 2026-11-11: one kebab-case key per component links its HTML, CSS, and JavaScript.
- **[Decided]** with the user on 2026-11-11: the first set adds badge, floating action button, list and data table, tabs, progress bar and spinner, and multi-select.
- **[Decided]** with the user on 2026-11-11: forms, validation states, the help toggle, and the error summary are part of T0008.

---

## Context
- Components must work in apps without a build step (DS-8) and on server-rendered pages (DS-9).
- todos.webapp and family-portal already share BEM class APIs for buttons, fields, and chips.
- todos.webapp alone has small, tested behavior modules for dialogs, menus, popovers, toasts, and live regions.
- The support.js lineage builds components from template strings with `innerHTML` and no ARIA.
- No app has an accessible switch, loading pattern, or multi-select.
- counters has field help toggles and valid, error, and pending states, but its help icon is neither focusable nor labeled.
- The round 1 review found the first set to be an inventory of what apps have, not a deliberate catalog.

---

## Decision
### Component catalog
- [components.md](../specs/components.md) lists every component the system provides, with its key, source, status, and owning task.
- For each component it gives the HTML skeleton, variants and states, and the accessibility minimum.
- The skeleton is normative: CSS, JavaScript, server templates, and the generator all build on it.
- The four adopter setups of the app shell of [ADR-0004](ADR-0004-app-shell.md) have skeletons there too.
- The gallery and the token test iterate over the component keys in [contract.json](../../src/contract.json).

First set, by category; the catalog holds the detail:
- Controls: button, icon button, link button, floating action button, field, checkbox, radio, switch, chip, segmented control, and badge.
- Forms and selection: form, field help toggle, validation states, error summary, field group, and multi-select.
- Containers: card, icon tile, row base, empty state, collapsible, list and data table, and tabs.
- Feedback: toast, live region, banner, loading pattern, and progress bar and spinner.
- Overlays: dialog with its three confirmation tiers, menu, popover, and tooltip.
- Identity and foundations: avatar, account menu, icon, and theme switch.

### Markup contract
- Native elements come first: `<button>`, `<dialog>`, the `popover` attribute, `<fieldset>`, and native inputs.
- Classes follow BEM: block, `__element`, and `--modifier`; styles use no ID selectors.
- State lives in native states and ARIA attributes, such as `:disabled`, `[aria-pressed]`, `[aria-invalid]`, and `[aria-busy]`.
  JavaScript never sets a class to show state.
- The classes `.is-hover`, `.is-active`, and `.is-focus` mirror pseudo-classes for gallery specimens only.
- Components hold no fixed positions; the shell of [ADR-0004](ADR-0004-app-shell.md) owns them.
  A component may use a sticky position inside a scrolling area it owns itself.
  Such a part never overlaps a part that the shell positions.
- One global `:focus-visible` glow marks focus, with danger and inset variants.
  The glow is a solid contour in `--color-focus` plus a soft halo, both drawn with `box-shadow`.
  Forced colors mode sets `box-shadow` to none ([MDN][mdn-forced-colors]), so a transparent outline stays for it.
  **[Decided]** with the user on 2026-11-17: the glow replaced the earlier outline after a gallery review.
- **[Decided]** on 2026-11-23: [page.css](../../src/css/page.css) styles bare `body`, headings, `a`, `code`, and `[hidden]` after [reset.css](../../src/css/reset.css) and before components.
  Element rules use `:where(...)` (zero specificity) so component classes and app stylesheets win without raising specificity.
  An app opts out by overriding any rule in its own stylesheet, or by setting `data-page-base="off"` on `<html>`.
  The `[hidden]` guard spares `hidden="until-found"` panels so find in page can reveal them.

### Naming link
Each component has one kebab-case key, and every artifact derives its name from it.
[naming.md](../specs/naming.md) defines the rule; for the key `{{key}}`:
- Classes `.{{key}}`, `.{{key}}__{{part}}`, and `.{{key}}--{{variant}}`.
- JavaScript hooks as `data-{{key}}-{{name}}` attributes, never classes.
- Files `css/components/{{key}}.css` and `js/{{key}}.js`, and private tokens `--_{{key}}-{{name}}`.
- Gallery section `id="{{key}}"`, and tests `tests/unit/{{key}}.test.js` and `tests/e2e/{{key}}.spec.js`.

### JavaScript approach
- Plain ES modules in the light DOM, with no framework, custom elements, shadow DOM, or build step.
- Function names say what they do:
  - `attach{{Key}}(element, options)` enhances markup that already exists, such as server-rendered pages.
  - `create{{Key}}(doc, options)` builds the skeleton, then calls `attach{{Key}}` on it.
  - `open{{Key}}(options)` shows a temporary element and resolves with the user's answer, such as `openDialog`.
- Each function returns a controller with `destroy()`, plus the methods its catalog entry lists.
- Functions accept an injected `document`, so unit tests run without a browser, as in todos.webapp.
- Pages stay readable and navigable without JavaScript; behaviors enhance them.
- CSS, sprites, and modules ship together in one package ([ADR-0005](ADR-0005-distribution-and-versioning.md)).

### Modularity
The rules of [ADR-0001](ADR-0001-layer-model-and-token-contract.md) apply to components:
- A component partial uses only semantic tokens and its own `--_{{key}}-` tokens.
- A component nests another component only through that component's markup, such as `.button` inside `.dialog__actions`.
- A component module imports only utility modules, such as `focus.js`, `anchor.js`, and `live-region.js`.
  It imports another component module only when the catalog names that dependency, such as the account menu using `menu.js`.

### Forms and validation
- A field has a label, one control, and optional hint, counter, help text, status, and error parts.
- The help toggle is a real button with `aria-expanded` and `aria-controls`; the help text also sits in `aria-describedby`.
- Invalid fields carry `aria-invalid`; pending checks carry `aria-busy` on the field and a status line.
- Icon, text, and color together carry each state, never color alone; icons come from the shared sprite.
- Validation runs on blur and submit; a pointer blur waits for release, and server errors use `setError`.
- After a failed submit, an error summary lists every invalid field as a link, and focus moves to it.
- Messages reach screen readers through the live region.

### Sharing rule
- The first set holds every component in the catalog with the status "first set".
- Any later component starts app-local and moves into the package once a second app needs it.
- **[Decided]** with the user on 2026-11-23: `entry-list` moved in from Auth's Admin Console before a second app needed it.
  Its log and event cards suit every app with an activity view, so the package holds it ahead of reuse.
- **[Decided]** with the user on 2026-11-23: `pull-refresh.js` moved in from Auth's installed SPA before a second app needed it.
  Installed apps lack a pull-down reload on iOS, and only `shell.css` may style its fixed indicator.
- **[Decided]** with the user on 2026-11-23: all UI and view code that apps can share belongs in the package, ahead of a second app.
  `view.js` moved in from Auth's `Component` and `AppView`, which support.js v4.0.0 removed and counters also used.
  It is a module with classes, not a function: apps extend `View` and `RoutedView`.
- **[Decided]** on 2026-11-23: `release-notes` moved in from Auth's Help view and admin console as [release-notes.js](../../src/js/release-notes.js) and [release-notes.css](../../src/css/components/release-notes.css).
  It renders plain release objects without importing support.js, reusing `collapsible.js`, `icon.js`, and catalog badge, chip, and button variants.
- **[Decided]** on 2026-12-28: the Markdown renderer moved in from plan as [markdown.js](../../src/js/markdown.js) and [markdown.css](../../src/css/components/markdown.css).
  It gained tables, strikethrough, quotes, and copyable code blocks, and shows raw HTML and refused links as inline code.
  **[Why]** plan's help texts and the chat of T0404 must render answers the same way, safely, with no third-party parser.
- **[Decided]** on 2026-12-29: components may use sticky positions restricted to their own area; fixed positions stay with the shell.
  **[Why]** The chat's `Jump to latest` sticks inside the chat's own message list, where it cannot cover the shell's bars.
- **[Decided]** on 2026-12-29: the assistant chat starts in the package as [chat.js](../../src/js/chat.js) and [chat.css](../../src/css/components/chat.css), with no app-local stage.
  It reaches its app only through a source object, so it holds no route and no server protocol.
  **[Why]** plan and modernize.server both need the same chat now, so a second app already exists.
- **[Decided]** on 2026-11-23: pre-paint theme booting ([theme-boot.js](../../src/js/theme-boot.js)) and callback-based account theme sync moved into [theme-switch.js](../../src/js/theme-switch.js) from Auth.
  Apps pass `data-theme-switch-app`, optional `data-theme-switch-legacy-key`, and `load`/`save` callbacks, keeping account APIs out of the package.
- **[Decided]** on 2026-11-23: `install-prompt` moved in from Auth, counters, and meteo as [install-prompt.js](../../src/js/install-prompt.js).
  It owns no button, tracks `beforeinstallprompt`, `appinstalled`, and standalone mode, and clears each single-use event in `prompt()`.
- **[Decided]** on 2026-11-23: pointer-deferred blur validation moved into [field.js](../../src/js/field.js) from Auth's admin console.
  A shared document pointer state holds blur checks until after release, and `attachForm` drops them on submit.
- **[Decided]** on 2026-11-23: `view-header` moved in from Auth's SPA and admin console as [view-header.css](../../src/css/components/view-header.css).
  Apps pick the heading level and attach `data-*` hooks and `role="status"` to optional summary lines.
- **[Decided]** on 2026-11-23: `file-download` moved in from Auth and counters as [file-download.js](../../src/js/file-download.js), with download actions in [toast.js](../../src/js/toast.js).
  One-shot helpers click a temporary anchor and revoke later; persistent download toasts revoke their URL on dismiss.
- **[Decided]** on 2026-11-23: `screen-action-bar` moved in from Auth's shell and counters as [screen-action-bar.js](../../src/js/screen-action-bar.js).
  It renders routed-view buttons and links in `.app__action-bar`, blocks disabled links, shows disabled hints, and removes empty bars.
- **[Decided]** on 2026-12-23: the screen action bar puts every screen action in the top bar's Actions menu.
  An action also shows in `.app__action-bar` only with `visible: true` and a `visible-reason`, and the bar keeps its footer.
  **[Why]** Each screen keeps its actions in one predictable place, as modernize.server#T0089 set out.
- **[Decided]** on 2026-12-23: menus anchor 4 px under their button, scroll on the roomier side when neither fits, and keep disabled items focusable with a `.menu__hint`.
  `data-menu-align="end"` opts a button into end alignment, and one owner registry keeps one controller per button.
  **[Why]** modernize.server commit `4bf44532` anchors its Actions menu this way, and start alignment keeps text pickers in place.
- **[Decided]** on 2026-12-23: `downloadAction` in [file-download.js](../../src/js/file-download.js) builds download actions for Actions menus.
  It names files at run time, shows progress and failures in toasts, and offers Save once the click's activation expires.
  **[Why]** Downloads now live in Actions menus, and browsers may block a save that starts after the click's activation.
- **[Decided]** on 2026-11-23: `action-registry` moved in from Auth's `App` and counters as [action-registry.js](../../src/js/action-registry.js).
  It manages action state, disabled reasons, events, and `data-action` clicks, leaving routing in an `onNavigate` callback.
- **[Decided]** on 2026-11-23: `notices` moved in from Auth and counters as [notices.js](../../src/js/notices.js), using [toast.js](../../src/js/toast.js) and [icon.js](../../src/js/icon.js).
  It routes app errors and warnings to at most three banners, other notices to toasts, and sticky inbox alerts via callbacks.
- **[Decided]** on 2026-11-23: `inbox` moved in from Auth and counters as [inbox.js](../../src/js/inbox.js) and [inbox.css](../../src/css/components/inbox.css), with top-bar unread button styles in [shell.css](../../src/css/shell.css).
  It reuses [selection.js](../../src/js/selection.js), [notices.js](../../src/js/notices.js), and [icon.js](../../src/js/icon.js), emitting action events so apps keep APIs local.
- **[Decided]** on 2026-11-24: `help-page` moved in from Auth and counters as [help-page.js](../../src/js/help-page.js) and [help-page.css](../../src/css/components/help-page.css).
  It reuses [collapsible.js](../../src/js/collapsible.js), [release-notes.js](../../src/js/release-notes.js), and [icon.js](../../src/js/icon.js), leaving app help copy and server fetching local.
- **[Decided]** on 2026-11-24: `dom-builders` moved in from the admin consoles as [dom-builders.js](../../src/js/dom-builders.js).
  It exports `createDomBuilders`, `h`, `setChildren`, and catalog builders using [icon.js](../../src/js/icon.js) and [inline-confirm.js](../../src/js/inline-confirm.js).
- **[Decided]** on 2026-12-23: [dom-patch.js](../../src/js/dom-patch.js) adds `patchChildren`, `patchNode`, and `listen` for steady refreshes.
  [data-loader.js](../../src/js/data-loader.js) keeps shown content in place, skips unchanged data, delays first-load status 300 ms, warns inline with `<time>`, and calls `onUnauthorized` on 401.
  [auto-refresh.js](../../src/js/auto-refresh.js) chains timers after each poll settles and exposes `pause()` and `resume()`.
  **[Why]** Replacing a view on every poll flickers, drops focus and drafts, and keeps polling after a session expires.
- **[Decided]** on 2026-11-24: `data-loader` moved in from the admin consoles as [data-loader.js](../../src/js/data-loader.js).
  It exports `createDataLoader`, `attachDataLoader`, and `loadInto`, using [dom-builders.js](../../src/js/dom-builders.js) for status lines, banners, and actions.
- **[Decided]** on 2026-11-24: `table-state` moved in from the admin consoles as [table-state.js](../../src/js/table-state.js).
  It keeps filters and pages in the URL hash, supports client and server paging, and wires `.pager` via `data-*` hooks.
- **[Decided]** on 2026-11-24: `admin-overview` moved in from Auth's and ToDo's admin consoles as [admin-overview.js](../../src/js/admin-overview.js).
  It reads server state via an app data adapter, reloads quietly while visible via [auto-refresh.js](../../src/js/auto-refresh.js), and exposes extension hooks.
- **[Decided]** on 2026-11-24: `admin-logs` moved in from Auth's and ToDo's admin consoles as [admin-logs.js](../../src/js/admin-logs.js).
  It reads log buffers via an app data adapter, strips shared indent, and keeps filters and pages in the URL via [table-state.js](../../src/js/table-state.js).
- **[Decided]** on 2026-11-24: `admin-system-events` moved in from Auth's and ToDo's admin consoles as [admin-system-events.js](../../src/js/admin-system-events.js).
  It sends type, severity, limit, and offset to an app adapter, searches loaded rows, and toggles formatted JSON metadata.
- **[Decided]** on 2026-11-24: `admin-broadcasts` moved in from Auth's and ToDo's admin consoles as [admin-broadcasts.js](../../src/js/admin-broadcasts.js).
  It composes announcements with live inbox and banner previews, recipient selection, history filtering, inline retraction, and `.app__split` in [shell.css](../../src/css/shell.css).
- **[Decided]** on 2026-11-24: `admin-users` moved in from Auth's and ToDo's admin consoles as [admin-users.js](../../src/js/admin-users.js).
  It renders the filtered, paged account table, detail and New user panels, inline-confirmed deletion and restore, and `extraColumns`/`extraFacts`/`extraSections` hooks.
- **[Decided]** on 2026-11-24: `admin-sessions` moved in from Auth's and ToDo's admin consoles as [admin-sessions.js](../../src/js/admin-sessions.js), adding `.selection--table` to [selection.css](../../src/css/components/selection.css).
  It filters and pages tokens, protects the console's own session, and confirms single, bulk, and expired revocations inline.
- **[Decided]** on 2026-11-24: `admin-changelog` moved in from Auth's and ToDo's admin consoles as [admin-changelog.js](../../src/js/admin-changelog.js).
  It loads releases through an app adapter and renders them on [release-notes.js](../../src/js/release-notes.js), paged ten at a time.

### Shared patterns
Documented as contracts without components of their own:
- Delete moves an item to a recycle bin and offers Undo in a toast.
- The current navigation entry carries `aria-current="page"`.
- A new service worker version shows an Update toast, and the user chooses when to reload.
- The offline page explains the state and offers Retry.
- Refresh: screens have no manual Refresh button.
  - Apps refresh when the user returns to the tab, and poll only while the tab is visible.
  - A return after a longer absence also reloads the current screen, when that screen opts in.
  - A refresh never reloads a screen with a form, so typed input survives.
  - A refresh updates the UI only when the data changed, so selections and scroll positions survive.
  - Installed apps also refresh on pull-down, through `pull-refresh.js`.
  - The `auto-refresh.js` utility times non-overlapping polls, supports `pause()` and `resume()`, and reports returns; what to refresh stays with the app.
  - **[Decided]** with the user on 2026-11-23: promoted from Auth's SPA before a second app needed it.

### Internationalization contract
- One JSON catalog per locale holds flat dotted keys, such as `common.save`; component strings use `{{key}}.{{name}}`.
- Markup uses `data-i18n` for text, plus `data-i18n-aria`, `data-i18n-tooltip`, and `data-i18n-placeholder`, as in meteo.
- The package ships an `i18n.js` module with `applyTranslations(root)` and `t(key, params)`.
- family-portal moves its server-filled `{{t:key}}` templates to these attributes during adoption.

---

## Options Considered
JavaScript approach:
- **[Chosen]** Light DOM modules: server-rendered markup keeps working, and BEM classes style every part.
- Custom elements with shadow DOM: rejected, because inner parts escape the shared class contract.
  Content also waits for scripts, which breaks server-rendered pages.
- A framework such as React or Lit: rejected, because it needs a build step, which DS-8 rules out.

Catalog:
- **[Chosen]** A deliberate catalog with a skeleton per component: every task knows what done means.
- The extraction inventory of the first draft: rejected by the user, because it listed only what apps already had.

JavaScript hooks:
- **[Chosen]** `data-{{key}}-{{name}}` attributes: a CSS redesign cannot break behavior, and the key names the owner.
- Classes with a `js-` prefix: rejected, because classes mix styling and behavior in one attribute.
- One `data-js` marker per element: rejected, because one shared attribute does not say which component owns it.

Sharing rule:
- **[Chosen]** Shared once a second app needs it: the package holds only code with proven reuse.
  The catalog's first set is the exception the user approved for components new apps need.
- Everything shared upfront: rejected, because the package would grow with single-use code.

Popovers:
- **[Chosen]** The native `popover` attribute: it works across browsers since April 2024 ([MDN][mdn-popover]).
- todos.webapp's `hidden` toggling: rejected, because it repeats light dismiss and layering by hand.

Loading:
- **[Chosen]** `aria-busy` and a status line: screen readers hear progress, and no motion is needed.
- Skeletons everywhere: rejected, because they add motion to every load and mean nothing to assistive technology alone.

Forms:
- **[Chosen]** Part of T0008, with the field: forms, help, and validation share one module and one skeleton.
- A separate forms task: rejected by the user, so field and form stay one unit of work.

Internationalization of server pages:
- **[Chosen]** Migrate to `data-i18n`: one mechanism in every app.
- Server filling with the shared catalog: rejected, because two mechanisms would apply one catalog.
- A family-portal exception: rejected, because two catalog formats would live in the family.

---

## Consequences
- todos.webapp's popovers move to the native attribute in a behavior-change task after their extraction.
- todos.webapp names change to the key rule, each with a deprecated alias for one minor release:
  - `createToaster` becomes `createToast` in `js/toast.js`.
  - `spriteIcon` becomes `createIcon` in `js/icon.js`.
  - `createField` moves from `views/editor-panel.js` to `js/field.js`, and gains `attachField`.
  - `anchorPanel` moves from `popover.js` to the utility module `anchor.js`.
- family-portal's card parts take the card key, such as `.card__title`, instead of `.app-tile__body`.
- T0008 grows by the form, help toggle, validation states, error summary, and field group.
- Badge, floating action button, list and data table, tabs, progress bar and spinner, and multi-select need tasks.
  Multi-select needs a design first, since no accessible reference exists.
- family-portal pages show default-language text until the script applies the catalog.
  The adoption task measures this delay and reports it.
- family-portal has no recycle bin; its adoption task records the gap against the delete pattern.
- family-portal's 3 px box-shadow focus ring becomes the shared glow, a deliberate visible change.
- The switch, loading, multi-select, and error summary designs need gallery specimens and tests before any app uses them.

---

## Evidence
- Controls: [Buttons](../analysis/ui-design-comparison.md#buttons), [Fields, Forms, and Validation](../analysis/ui-design-comparison.md#fields-forms-and-validation), and [Chips, Toggles, and Segmented Controls](../analysis/ui-design-comparison.md#chips-toggles-and-segmented-controls).
- Containers: [Lists, Rows, Cards, and Tiles](../analysis/ui-design-comparison.md#lists-rows-cards-and-tiles).
- Feedback: [Empty States, Loading, Progress, and Skeletons](../analysis/ui-design-comparison.md#empty-states-loading-progress-and-skeletons) and [Toasts, Banners, System Notifications, and Inbox](../analysis/ui-design-comparison.md#toasts-banners-system-notifications-and-inbox).
- Overlays: [Menus, Popovers, Tooltips, and Collapsibles](../analysis/ui-design-comparison.md#menus-popovers-tooltips-and-collapsibles) and [Dialogs and Confirmations](../analysis/ui-design-comparison.md#dialogs-and-confirmations).
- Patterns: [Multi-select, Bulk Actions, Delete, Undo, and Recycle Bin](../analysis/ui-design-comparison.md#multi-select-bulk-actions-delete-undo-and-recycle-bin) and [Internationalization Hooks](../analysis/ui-design-comparison.md#internationalization-hooks).
- Code approach: [JavaScript Components and State](../analysis/ui-design-comparison.md#javascript-components-and-state) and [Sharing Verdicts](../analysis/ui-design-comparison.md#sharing-verdicts).
- counters forms: `counter-edit-or-create-view.mjs`, `forms.css`, and `app.mjs` in counters.server, read on 2026-11-11 during the round 1 review, `[V:C]`.
- todos.webapp `createField`: `views/editor-panel.js` in todos.webapp, read on 2026-11-11 during the round 1 review, `[V:C]`.
- Sibling facts are `[V:C]`: first-party code read at the commits pinned in the comparison.
- Research context: written by Claude Opus 5.5 on 2026-11-11, knowledge cutoff June 2026, with web access to HTML pages.

---

## Sources
- `[V:C]` [popover attribute on MDN][mdn-popover]: "It’s been available across browsers since April 2024."
- `[V:C]` [forced-colors on MDN][mdn-forced-colors]: "`box-shadow` is forced to 'none'".

[mdn-popover]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/popover
[mdn-forced-colors]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors
