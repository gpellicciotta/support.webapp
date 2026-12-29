// Unit tests for docs/design/ui-wireframes.html: shared controls, screen sections, prefixes, and script scopes.
import { existsSync, readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { Linter } from 'eslint';
import { beforeAll, describe, expect, it } from 'vitest';

const pageUrl = new URL('../../docs/design/ui-wireframes.html', import.meta.url);
const screens = ['wf-table', 'wf-list-map', 'wf-actions-menu', 'wf-steady-refresh', 'wf-chip-combo', 'wf-markdown', 'wf-chat'];

let document;

beforeAll(() => {
    const window = new Window({ settings: { disableJavaScriptEvaluation: true, disableCSSFileLoading: true } });
    const html = existsSync(pageUrl) ? readFileSync(pageUrl, 'utf8') : '';
    document = new window.DOMParser().parseFromString(html, 'text/html');
});

// Returns the names a classic script declares in the global scope, such as top-level const, let, var, function, and class.
function topLevelNames(code) {
    const names = [];
    const linter = new Linter({ configType: 'flat' });
    const rule = {
        create(context) {
            return {
                'Program:exit'(node) {
                    for (const variable of context.sourceCode.getScope(node).variables) {
                        if (variable.defs.length > 0) {
                            names.push(variable.name);
                        }
                    }
                }
            };
        }
    };
    const messages = linter.verify(code, [{
        languageOptions: { ecmaVersion: 'latest', sourceType: 'script' },
        plugins: { wireframe: { rules: { names: rule } } },
        rules: { 'wireframe/names': 'error' }
    }]);
    const fatal = messages.filter(message => message.fatal);
    if (fatal.length > 0) {
        throw new Error(fatal.map(message => message.message).join('\n'));
    }
    return names;
}

describe('ui-wireframes.html', () => {
    it('exists as a static page under docs/design', () => {
        expect(existsSync(pageUrl)).toBe(true);
    });

    it('documents the screen convention at the top of the file', () => {
        const head = readFileSync(pageUrl, 'utf8').split('\n').slice(0, 40).join('\n');
        expect(head).toMatch(/Prefix every id and class/);
        expect(head).toMatch(/own scope/);
    });

    it('links the real stylesheet by relative path and loads no external resources', () => {
        const hrefs = [...document.querySelectorAll('link[rel=stylesheet]')].map(link => link.getAttribute('href'));
        expect(hrefs).toEqual(['../../src/looks/neutral/index.css']);
        const external = [...document.querySelectorAll('[src], link[href]')]
            .map(node => node.getAttribute('src') || node.getAttribute('href'))
            .filter(url => /^(https?:)?\/\//.test(url));
        expect(external).toEqual([]);
    });

    it('has a header and one theme and one start-state control', () => {
        expect(document.querySelectorAll('header.wireframe-header h1')).toHaveLength(1);
        expect(document.querySelectorAll('#wireframe-theme')).toHaveLength(1);
        expect(document.querySelectorAll('#wireframe-start')).toHaveLength(1);
        const values = select => [...document.querySelectorAll(`${select} option`)].map(option => option.value);
        expect(values('#wireframe-theme')).toEqual(['light', 'dark']);
        expect(values('#wireframe-start')).toEqual(['filled', 'empty', 'loading', 'error', 'readonly']);
        // Screens may add their own controls; the page chrome keeps exactly these two.
        const chromeSelects = [...document.querySelectorAll('select')].filter(select => !select.closest('section.wireframe-screen'));
        expect(chromeSelects).toHaveLength(2);
    });

    it('lists every screen in the index and gives each a titled section', () => {
        const index = [...document.querySelectorAll('nav.wireframe-index a')].map(link => link.getAttribute('href'));
        expect(index).toEqual(screens.map(id => `#${id}`));
        for (const id of screens) {
            const section = document.getElementById(id);
            expect(section?.tagName, id).toBe('SECTION');
            expect(section.classList.contains('wireframe-screen'), id).toBe(true);
            expect(section.getAttribute('aria-labelledby'), id).toBe(`${id}-title`);
            expect(document.getElementById(`${id}-title`)?.tagName, id).toBe('H2');
            expect(section.querySelectorAll('.wireframe-log'), id).toHaveLength(1);
        }
        expect([...document.querySelectorAll('section.wireframe-screen')].map(section => section.id)).toEqual(screens);
    });

    it('keeps every id unique', () => {
        const ids = [...document.querySelectorAll('[id]')].map(node => node.id);
        expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    });

    it('prefixes every id and wf- class inside a screen with its section name', () => {
        for (const id of screens) {
            const section = document.getElementById(id);
            for (const node of section.querySelectorAll('[id]')) {
                expect(node.id.startsWith(`${id}-`), node.id).toBe(true);
            }
            for (const node of section.querySelectorAll('[class]')) {
                for (const name of node.classList) {
                    if (name.startsWith('wf-')) {
                        expect(name.startsWith(`${id}-`) || name === id, name).toBe(true);
                    }
                }
            }
        }
    });

    it('uses no wf- id or class outside the screen sections', () => {
        const outside = [...document.querySelectorAll('[id], [class]')]
            .filter(node => !node.closest('section.wireframe-screen'))
            .flatMap(node => [node.id, ...node.classList])
            .filter(name => name.startsWith('wf-'));
        expect(outside).toEqual([]);
    });

    it('gives each screen one style block, whose selectors stay within the screen', () => {
        for (const id of screens) {
            const style = document.querySelector(`style[data-screen="${id}"]`);
            expect(style, id).not.toBeNull();
            const css = style.textContent.replace(/\/\*[\s\S]*?\*\//g, '');
            // Keyframe steps are no selectors; the animation's name carries the screen instead.
            const keyframes = /@keyframes\s+([\w-]+)\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g;
            for (const [, name] of css.matchAll(keyframes)) {
                expect(name.startsWith(`${id}-`), name).toBe(true);
            }
            const rules = css.replace(keyframes, '').match(/[^{}]+(?=\{)/g) || [];
            for (const selector of rules.flatMap(rule => rule.split(','))) {
                const text = selector.trim();
                if (text && !text.startsWith('@')) {
                    expect(text.startsWith(`#${id}`), text).toBe(true);
                }
            }
        }
    });

    it('runs only inline classic scripts', () => {
        const scripts = [...document.querySelectorAll('script')];
        expect(scripts.filter(script => script.hasAttribute('src') || script.hasAttribute('type'))).toEqual([]);
    });

    it('gives each screen one script, which declares no top-level name and queries only its section', () => {
        for (const id of screens) {
            const scripts = document.getElementById(id).querySelectorAll('script');
            expect(scripts, id).toHaveLength(1);
            const code = scripts[0].textContent;
            expect(topLevelNames(code), id).toEqual([]);
            expect(code).toContain(`wireframe.screen('${id}')`);
            expect(code, id).not.toMatch(/document\s*\.\s*(querySelector|querySelectorAll|getElementById|getElementsBy)/);
        }
    });

    it('declares no top-level name in two scripts', () => {
        const names = [...document.querySelectorAll('script')].flatMap(script => topLevelNames(script.textContent));
        expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
    });

    it('detects a duplicate top-level name, as a merged pair of unscoped screen scripts would have', () => {
        const names = ['const theme = 1; let params; function body() {}', 'const theme = 2;']
            .flatMap(topLevelNames);
        expect(names).toEqual(['theme', 'params', 'body', 'theme']);
        expect(topLevelNames('(() => { const theme = 1; })();')).toEqual([]);
    });

    it('is linked from the documentation index', () => {
        const index = readFileSync(new URL('../../docs/index.md', import.meta.url), 'utf8');
        expect(index).toContain('](design/ui-wireframes.html)');
    });
});
