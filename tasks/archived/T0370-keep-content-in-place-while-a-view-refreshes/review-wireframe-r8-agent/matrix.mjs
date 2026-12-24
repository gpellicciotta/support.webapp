// Renders every state at 1280, 390 and 320 px, light and dark, at 100%, 200%, and 200% plus WCAG 1.4.12 spacing.
import { chromium, open, layout, OUT, sleep, addText, S } from './common.mjs';
import { STATES } from './states.mjs';
import { writeFile } from 'node:fs/promises';
const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(STATES);
const browser = await chromium.launch();
const jobs = [];
for (const name of only) { for (const width of [1280, 390, 320]) { for (const theme of ['light', 'dark']) { for (const text of ['100', '200', '200sp']) { jobs.push({ name, width, theme, text }); } } } }
const results = [];
const SHOT = j => (j.width === 1280 && j.text === '100') || (j.width === 320 && j.text === '200sp') || (j.width === 390 && j.text === '200' && j.theme === 'dark');
async function run(j) {
    const st = STATES[j.name];
    const { context, page, errors } = await open(browser, { width: j.width, theme: j.theme, query: st.query, text: j.text });
    try {
        if (st.reloadText) { await page.reload(); await addText(page, j.text); await sleep(700); }
        if (st.act) { await st.act(page); }
        await sleep(200);
        const r = await layout(page);
        const problems = [];
        if (r.pageScroll > 0) { problems.push(`page scroll ${r.pageScroll}px`); }
        if (r.app[0] < 0 || r.app[1] > r.vw) { problems.push(`app ${r.app}`); }
        problems.push(...r.mid.map(m => `mid-word ${m.word} in ${m.element}`));
        problems.push(...r.escaping.map(e => `escapes ${JSON.stringify(e)}`));
        problems.push(...r.overlaps.map(o => `overlap ${o}`));
        problems.push(...r.clipped.map(o => `clipped ${o}`));
        problems.push(...errors.map(e => `console ${e}`));
        const strictOnly = r.strict.filter(m => !r.mid.some(x => x.word === m.word && x.element === m.element)).map(m => `${m.word} in ${m.element}`);
        const file = `matrix-${j.name}-${j.width}-${j.text}-${j.theme}.png`;
        const shot = SHOT(j) || problems.length || strictOnly.length;
        if (shot) { await page.locator(S).screenshot({ path: `${OUT}/${file}` }); }
        results.push({ ...j, problems, strictOnly, shot: shot ? file : null });
    }
    catch (error) { results.push({ ...j, problems: ['probe error ' + error.message] }); }
    finally { await context.close(); }
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) { await run(queue.shift()); } }));
await browser.close();
results.sort((a, b) => JSON.stringify([a.name, a.width, a.theme, a.text]).localeCompare(JSON.stringify([b.name, b.width, b.theme, b.text])));
await writeFile(OUT + '/matrix.json', JSON.stringify(results, null, 1));
for (const r of results.filter(x => x.problems.length || x.strictOnly?.length)) { console.log(r.name, r.width, r.theme, r.text, JSON.stringify(r.problems), r.strictOnly?.length ? 'strict-only ' + JSON.stringify(r.strictOnly) : ''); }
console.log(`${results.length} runs, ${results.filter(x => x.problems.length).length} with problems; strict-only breaks in ${results.filter(x => x.strictOnly?.length).length}`);
