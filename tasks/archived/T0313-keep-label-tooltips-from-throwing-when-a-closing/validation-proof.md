## Walkthrough & Validation
- [tooltip.js](../../../../src/js/tooltip.js) adds `showPopoverWhenFree`.
  On `InvalidStateError` it retries on the next task, if the tooltip is still wanted and connected.
- `attachTooltip` and `attachLabelTooltips` show through it, then place the tooltip once it shows.
- [tooltip.spec.js](../../../../tests/e2e/tooltip.spec.js) keyboard-closes a popover from an icon-button trigger, for each tooltip kind.

### Before the fix
```text
> $env:PW_WORKERS='2'; npx playwright test tests/e2e/tooltip.spec.js -g "keyboard-closed" --project desktop-light --reporter=line
    Error: expect(received).toEqual(expected) // deep equality
    + Received  + 4
    + Array [
    +   "page: Failed to execute 'showPopover' on 'HTMLElement': Invalid to show a popover during another show operation",
    +   "page: Failed to execute 'showPopover' on 'HTMLElement': Invalid to show a popover during another show operation",
    + ]
  2 failed
exit code 1
```

### After the fix
```text
> $env:PW_WORKERS='2'; npx playwright test tests/e2e/tooltip.spec.js tests/e2e/popover.spec.js tests/e2e/menu.spec.js --reporter=line
[58/60] [mobile-dark] › tests\e2e\tooltip.spec.js:105:5 › label tooltip shows when a keyboard-closed popover returns focus to its trigger
[59/60] [mobile-dark] › tests\e2e\tooltip.spec.js:105:5 › description tooltip shows when a keyboard-closed popover returns focus to its trigger
[60/60] [mobile-dark] › tests\e2e\tooltip.spec.js:138:5 › without JavaScript › authored description remains readable
  60 passed (51.2s)
exit code 0
```

### Full checks
```text
> $env:PW_WORKERS='2'; python scripts/devops.py check
npm notice name: @gpellicciotta/support.webapp
npm notice version: 0.6.1-pre
npm notice filename: gpellicciotta-support.webapp-0.6.1-pre.tgz
npm notice total files: 141
gpellicciotta-support.webapp-0.6.1-pre.tgz
exit code 0
```
