import { chromium, sleep, OUT } from './common.mjs';
import { pathToFileURL } from 'node:url';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(new URL('../review.html', import.meta.url).href);
await sleep(2500);
const r = await page.evaluate(() => ({
    entries: document.querySelectorAll('#entries article').length,
    imgs: document.querySelectorAll('#shots img').length,
    broken: [...document.querySelectorAll('#shots img')].filter(i => !i.naturalWidth).map(i => i.src).slice(0, 5),
    frames: [...document.querySelectorAll('iframe')].map(f => f.src.replace(/^.*\/(\.plan|tasks|work)/, '$1')),
}));
for (const f of page.frames().slice(1)) r['frame ' + f.url().split('/').slice(-3).join('/')] = await f.evaluate(() => Boolean(document.querySelector('#wf-steady-refresh .wf-steady-refresh-app'))).catch(e => e.message);
await page.selectOption('#width', '320'); await sleep(1500);
r.after320 = await page.evaluate(() => [...document.querySelectorAll('iframe')].map(f => f.getBoundingClientRect().width));
console.log(JSON.stringify(r, null, 1), errors);
await browser.close();
