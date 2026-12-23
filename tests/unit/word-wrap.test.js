import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../src/', import.meta.url));

function stylesheets(path) {
    return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
        if (entry.isDirectory()) {
            return stylesheets(join(path, entry.name));
        }
        return entry.name.endsWith('.css') ? [join(path, entry.name)] : [];
    });
}

it('never lets library or gallery text break anywhere inside a word', () => {
    const offenders = stylesheets(root).filter((path) => /overflow-wrap\s*:\s*anywhere|word-break\s*:\s*break-all/u
        .test(readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//gu, '')));
    expect(offenders.map((path) => path.slice(root.length))).toEqual([]);
});

it('keeps button labels whole inside a container that breaks anywhere', () => {
    const css = readFileSync(join(root, 'css', 'components', 'button.css'), 'utf8');
    const button = css.match(/^\.button\s*\{([^}]*)\}/mu)[1];
    expect(button).toMatch(/overflow-wrap:\s*break-word;/u);
    expect(button).toMatch(/word-break:\s*normal;/u);
});

it('lets base headings, inline code, and banner text wrap without breaking words early', () => {
    const page = readFileSync(join(root, 'css', 'page.css'), 'utf8');
    const headings = page.match(/:is\(h1, h2, h3, h4, h5, h6\)\)\s*\{([^}]*)\}/u)[1];
    const code = page.match(/code\)\s*\{([^}]*)\}/u)[1];
    const banner = readFileSync(join(root, 'css', 'components', 'banner.css'), 'utf8');
    const bannerText = banner.match(/^\.banner__text\s*\{([^}]*)\}/mu)[1];
    expect(headings).toMatch(/overflow-wrap:\s*break-word;/u);
    expect(code).toMatch(/overflow-wrap:\s*break-word;/u);
    expect(bannerText).toMatch(/min-inline-size:\s*0;/u);
    expect(bannerText).toMatch(/overflow-wrap:\s*break-word;/u);
});

it('wraps the top bar and moves help-page step markers inside on narrow screens', () => {
    const shell = readFileSync(join(root, 'css', 'shell.css'), 'utf8');
    const topBar = shell.match(/^\.app__top-bar\s*\{([^}]*)\}/mu)[1];
    const help = readFileSync(join(root, 'css', 'components', 'help-page.css'), 'utf8');
    expect(topBar).toMatch(/flex-wrap:\s*wrap;/u);
    expect(help).toMatch(/container:\s*help-page\s*\/\s*inline-size;/u);
    expect(help).toMatch(/@container\s+help-page\s*\(inline-size\s*<\s*12em\)\s*\{[\s\S]*list-style-position:\s*inside;/u);
});
