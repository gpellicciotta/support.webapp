// Round 5 review: drives plan's pickers over http, checks popup anchoring, keyboard, moves, models, and refusals.
// Usage: node probe-pickers.cjs <page-url> <out-dir>
const { chromium } = require(require.resolve('playwright', { paths: [process.env.PW_ROOT] }));
const path = require('node:path');
const [url, outDir] = process.argv.slice(2);
const panel = page => page.evaluate(() => new Promise(r => setTimeout(() => r(document.querySelector('#wf-list-map-value').innerText), 50)));
const pick = (text, key) => text.split('\n').find(l => l.startsWith('pickers ' + key));
(async () => {
    const browser = await chromium.launch();
    for (const [width, theme, zoom] of [[1280, 'light'], [1280, 'dark'], [390, 'dark'], [390, 'light'], [320, 'light'], [320, 'dark'], [390, 'light', true], [320, 'light', true]]) {
        const page = await browser.newPage({ viewport: { width, height: 800 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', m => m.type() === 'error' && errors.push(m.text()));
        page.on('requestfailed', r => errors.push('failed ' + r.url() + ' ' + r.failure()?.errorText));
        await page.goto(url + '?theme=' + theme + '&start=filled#wf-list-map');
        await page.waitForSelector('#wf-list-map-pickers-needs');
        if (zoom) {
            await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        }
        const tag = width + '-' + theme + (zoom ? '-zoom200' : '');
        console.log('== ' + tag);
        // Needs: type, wait for async options, check anchoring and viewport.
        const needs = page.locator('#wf-list-map-pickers-needs');
        await needs.scrollIntoViewIfNeeded();
        await needs.click();
        await page.keyboard.type('T01');
        await page.waitForTimeout(100);
        const loadingText = await page.locator('#wf-list-map-pickers .chip-combo__message').first().innerText().catch(() => '');
        await page.waitForTimeout(700);
        const geo = await page.evaluate(() => {
            const input = document.querySelector('#wf-list-map-pickers-needs');
            const popup = input.closest('.chip-combo').querySelector('.chip-combo__popup');
            const ir = input.getBoundingClientRect();
            const pr = popup.getBoundingClientRect();
            const opts = [...popup.querySelectorAll('[role=option]')].map(o => o.innerText.replace(/\n/g, ' / '));
            return { inputBottom: Math.round(ir.bottom), popupTop: Math.round(pr.top), popupLeft: Math.round(pr.left), inputLeft: Math.round(ir.left),
                popupRight: Math.round(pr.right), vw: document.documentElement.clientWidth, vh: innerHeight, popupBottom: Math.round(pr.bottom), opts,
                message: popup.querySelector('.chip-combo__message')?.innerText, expanded: input.getAttribute('aria-expanded') };
        });
        console.log('loading line:', JSON.stringify(loadingText));
        console.log('needs popup:', JSON.stringify(geo));
        await page.screenshot({ path: path.join(outDir, 'needs-open-' + tag + '.png') });
        await page.keyboard.press('ArrowDown');
        const active = await page.evaluate(() => document.querySelector('#wf-list-map-pickers-needs').getAttribute('aria-activedescendant'));
        await page.keyboard.press('Enter');
        console.log('active after ArrowDown:', active, '->', pick(await panel(page), 'needs'));
        // Refusals: an already chosen task and the task itself.
        await needs.fill('');
        await page.keyboard.type('T0367');
        await page.waitForTimeout(700);
        console.log('typing chosen T0367:', JSON.stringify(await page.locator('#wf-list-map-pickers-needs').evaluate(i => i.closest('.chip-combo').querySelector('.chip-combo__popup')?.innerText)));
        await needs.fill('');
        await page.keyboard.type('T0104');
        await page.waitForTimeout(700);
        console.log('typing self T0104:', JSON.stringify(await page.locator('#wf-list-map-pickers-needs').evaluate(i => i.closest('.chip-combo').querySelector('.chip-combo__popup')?.innerText)));
        await page.keyboard.press('Escape');
        console.log('after Escape expanded:', await needs.getAttribute('aria-expanded'), 'value:', JSON.stringify(await needs.inputValue()));
        await page.keyboard.press('Escape');
        // Agents: move codex earlier by keyboard.
        const earlier = page.locator('#wf-list-map-pickers [aria-label^="Move codex earlier"]');
        await earlier.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(100);
        const focusAfterMove = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
        const live = await page.evaluate(() => [...document.querySelectorAll('#wf-list-map-pickers [role=status], #wf-list-map-pickers [aria-live]')].map(n => n.textContent.trim()).filter(Boolean));
        console.log('agents after move:', pick(await panel(page), 'agents'), 'focus:', focusAfterMove, 'live:', JSON.stringify(live));
        // Agent models: open list, ArrowDown adds nothing, Enter adds.
        const models = page.locator('#wf-list-map-pickers-models');
        await models.click();
        await page.waitForTimeout(400);
        const modelOpts = await models.evaluate(i => [...i.closest('.chip-combo').querySelectorAll('[role=option]')].map(o => o.innerText.replace(/\n/g, ' / ')));
        console.log('model options:', JSON.stringify(modelOpts));
        await page.keyboard.press('ArrowDown');
        console.log('after ArrowDown:', pick(await panel(page), 'models'));
        await page.keyboard.press('Enter');
        console.log('after Enter:', pick(await panel(page), 'models'));
        await page.screenshot({ path: path.join(outDir, 'models-' + tag + '.png') });
        // Remove an agent that has a model.
        await page.keyboard.press('Escape');
        await page.locator('#wf-list-map-pickers [aria-label^="Remove claude-code"]').first().click();
        await page.waitForTimeout(100);
        const err = await page.evaluate(() => [...document.querySelectorAll('#wf-list-map-pickers .field__error:not([hidden])')].map(n => n.textContent.trim()));
        console.log('errors after removing claude-code:', JSON.stringify(err), '\n  ', pick(await panel(page), 'models'));
        console.log('focus after remove:', await page.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('aria-label')));
        await page.locator('#wf-list-map-pickers').screenshot({ path: path.join(outDir, 'pickers-after-' + tag + '.png') });
        // Tab order through the pickers.
        await needs.focus();
        const order = [];
        for (let i = 0; i < 12; i++) {
            await page.keyboard.press('Tab');
            order.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.id || document.activeElement.tagName));
        }
        console.log('tab order:', order.join(' | '));
        console.log('errors:', JSON.stringify(errors));
        await page.close();
    }
    await browser.close();
})();
