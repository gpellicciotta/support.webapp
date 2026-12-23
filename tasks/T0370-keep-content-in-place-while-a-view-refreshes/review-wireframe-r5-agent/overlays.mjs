// Opens every menu and tooltip of #wf-steady-refresh at 1280, 390 and 320 px and measures it against its control.
import { chromium, open, OUT, sleep } from './common.mjs';
const s = '#wf-steady-refresh';
const browser = await chromium.launch();
const out = [];
const box = (page, sel) => page.locator(sel).evaluate(n => { const b = n.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom) }; });
function check(label, ctl, pop, vw, vh, align) {
    const gap = pop.t >= ctl.b ? pop.t - ctl.b : ctl.t - pop.b;
    const inside = pop.l >= 4 && pop.r <= vw - 4 && pop.t >= 4 && pop.b <= vh - 4;
    const aligned = align === 'end' ? Math.abs(pop.r - ctl.r) <= 1 : align === 'start' ? Math.abs(pop.l - ctl.l) <= 1 : true;
    return { label, ctl, pop, gap, inside, aligned };
}
for (const width of [1280, 390, 320]) for (const text of ['100', '200', '200sp']) for (const theme of ['light']) {
    const { context, page, errors } = await open(browser, { width, theme, text, query: 'start=filled' });
    const vh = page.viewportSize().height;
    for (const [name, align] of [['projects', 'start'], ['actions', 'end'], ['account', 'end']]) {
        const btn = `${s} [popovertarget="wf-steady-refresh-${name}"]`;
        await page.locator(btn).scrollIntoViewIfNeeded();
        await page.click(btn);
        await sleep(150);
        const r = check(`menu ${name}`, await box(page, btn), await box(page, `#wf-steady-refresh-${name}`), width, vh, align);
        r.focused = await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 40));
        out.push({ width, text, ...r });
        if ((width === 320 && text === '200sp') || (width === 1280 && text === '100')) await page.screenshot({ path: `${OUT}/overlay-menu-${name}-${width}-${text}.png` });
        await page.keyboard.press('Escape');
        await sleep(100);
    }
    // UTC tooltip on hover of the first entry time.
    const time = `${s} .wf-steady-refresh-entries time >> nth=2`;
    await page.locator(time).scrollIntoViewIfNeeded();
    await page.hover(time);
    await sleep(150);
    const tipOpen = await page.locator('#wf-steady-refresh-utc').evaluate(n => n.matches(':popover-open'));
    if (tipOpen) {
        const r = check('utc tooltip hover', await box(page, time), await box(page, '#wf-steady-refresh-utc'), width, vh);
        r.text = await page.locator('#wf-steady-refresh-utc').textContent();
        r.datetime = await page.locator(time).getAttribute('datetime');
        r.shown = await page.locator(time).textContent();
        out.push({ width, text, ...r });
        if ((width === 320 && text === '200sp') || (width === 1280 && text === '100')) await page.screenshot({ path: `${OUT}/overlay-utc-tooltip-${width}-${text}.png` });
    }
    else out.push({ width, text, label: 'utc tooltip hover', missing: true });
    await page.mouse.move(1, 1);
    await sleep(300);
    // Label tooltips: hover Actions and Account (mouse), then focus-visible by Tab.
    for (const name of ['actions', 'account']) {
        const btn = `${s} [popovertarget="wf-steady-refresh-${name}"]`;
        await page.hover(btn);
        await sleep(150);
        const on = await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open') ? n.textContent : null);
        if (on) {
            const r = check(`label ${name} hover`, await box(page, btn), await box(page, '#wf-steady-refresh-label'), width, vh);
            r.text = on;
            r.title = await page.locator(btn).getAttribute('title');
            out.push({ width, text, ...r });
            if (width === 320 && text === '200sp') await page.screenshot({ path: `${OUT}/overlay-label-${name}-${width}-${text}.png` });
        }
        else out.push({ width, text, label: `label ${name} hover`, missing: true });
        await page.mouse.move(1, 1);
        await sleep(200);
    }
    // Refresh warning Retry banner, then the sign-in notice Dismiss label by keyboard.
    await page.click(`${s} [data-wf-steady-refresh-next="unauthorized"]`);
    await page.click(`${s} [data-wf-steady-refresh-run="refresh"]`);
    await sleep(600);
    const dismiss = `${s} [data-wf-steady-refresh-notice] .icon-button`;
    await page.focus(`${s} [data-wf-steady-refresh-notice] a.button`);
    await page.keyboard.press('Tab');
    await sleep(150);
    const dOn = await page.locator('#wf-steady-refresh-label').evaluate(n => n.matches(':popover-open') ? n.textContent : null);
    if (dOn) {
        const r = check('label dismiss focus', await box(page, dismiss), await box(page, '#wf-steady-refresh-label'), width, vh);
        r.text = dOn;
        out.push({ width, text, ...r });
        if (width === 320 && text === '200sp') await page.screenshot({ path: `${OUT}/overlay-label-dismiss-${width}-${text}.png` });
    }
    else out.push({ width, text, label: 'label dismiss focus', missing: true, active: await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)) });
    if (errors.length) out.push({ width, text, errors });
    await context.close();
}
await browser.close();
for (const r of out) console.log(JSON.stringify(r));
