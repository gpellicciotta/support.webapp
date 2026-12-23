// Renders every state at 1280, 390 and 320 px, light and dark, at 100%, 200%, and 200% plus text spacing.
import { chromium, open, layout, OUT, sleep } from './common.mjs';
import { STATES } from './states.mjs';
import { writeFile } from 'node:fs/promises';
const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(STATES);
const browser = await chromium.launch();
const jobs = [];
for (const name of only) for (const width of [1280, 390, 320]) for (const theme of ['light', 'dark']) for (const text of ['100', '200', '200sp']) jobs.push({ name, width, theme, text });
const results = [];
const SHOT = j => (j.width === 1280 && j.text === '100') || (j.width === 390 && j.text === '200') || (j.width === 320 && j.text === '200sp');
async function run(j) {
    const st = STATES[j.name];
    const { context, page, errors } = await open(browser, { width: j.width, theme: j.theme, query: st.query, text: j.text });
    try {
        if (st.act) await st.act(page);
        // A reload drops added styles; re-add them for the loading state.
        if (j.name === 'loading' && j.text !== '100') {
            const { TEXT_200, TEXT_SPACING } = await import('./common.mjs');
            await page.addStyleTag({ content: TEXT_200 });
            if (j.text === '200sp') await page.addStyleTag({ content: TEXT_SPACING });
            await sleep(100);
        }
        const r = await layout(page);
        const problems = [];
        if (r.pageScroll > 0) problems.push(`page scroll ${r.pageScroll}px`);
        if (r.app[0] < 0 || r.app[1] > r.vw) problems.push(`app ${r.app}`);
        problems.push(...r.mid.map(m => `mid-word ${m.word} (${m.size}) in ${m.element}`));
        problems.push(...r.escaping.map(e => `escapes ${e.text} ${e.overflow} ${e.escapes}`));
        problems.push(...r.overlaps.map(o => `overlap ${o}`));
        problems.push(...errors.map(e => `console ${e}`));
        const strictOnly = r.strict.filter(m => !r.mid.some(x => x.word === m.word && x.element === m.element)).map(m => `${m.word} (${m.size}) in ${m.element}`);
        const file = `matrix-${j.name}-${j.width}-${j.text}-${j.theme}.png`;
        if (SHOT(j) || problems.length) {
            await page.locator('#wf-steady-refresh').screenshot({ path: `${OUT}/${file}` });
        }
        results.push({ ...j, problems, strictOnly, shot: SHOT(j) || problems.length ? file : null });
    }
    catch (error) {
        results.push({ ...j, problems: ['probe error ' + error.message] });
    }
    finally {
        await context.close();
    }
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(queue.shift()); }));
await browser.close();
results.sort((a, b) => JSON.stringify([a.name, a.width, a.theme, a.text]).localeCompare(JSON.stringify([b.name, b.width, b.theme, b.text])));
await writeFile(OUT + '/matrix.json', JSON.stringify(results, null, 1));
const bad = results.filter(r => r.problems.length);
for (const r of bad) console.log(r.name, r.width, r.theme, r.text, JSON.stringify(r.problems));
console.log(`${results.length} runs, ${bad.length} with problems; strict-only breaks in ${results.filter(r => r.strictOnly?.length).length}`);
