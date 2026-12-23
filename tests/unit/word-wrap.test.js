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

it('clamps menu, popover, toast, tooltip, and detail panel boxes to narrow viewports without clipping titles', () => {
    const menuCss = readFileSync(join(root, 'css', 'components', 'menu.css'), 'utf8');
    expect(menuCss).toMatch(/\.menu\s*\{[^}]*min-inline-size:\s*min\(100%,/su);
    expect(menuCss).toMatch(/\.menu__item\s*\{[^}]*overflow-wrap:\s*break-word;/su);

    const popoverCss = readFileSync(join(root, 'css', 'components', 'popover.css'), 'utf8');
    expect(popoverCss).toMatch(/\.popover\s*\{[^}]*min-inline-size:\s*min\(100%,/su);

    const toastCss = readFileSync(join(root, 'css', 'components', 'toast.css'), 'utf8');
    expect(toastCss).toMatch(/\.toast\s*\{[^}]*flex-wrap:\s*wrap;/su);
    expect(toastCss).toMatch(/\.toast\s*>\s*button\s*\{[^}]*flex:\s*none;/su);

    const detailCss = readFileSync(join(root, 'css', 'components', 'detail-panel.css'), 'utf8');
    expect(detailCss).toMatch(/\.detail-panel\s*\{[^}]*min-inline-size:\s*0;/su);
    const title = detailCss.match(/\.detail-panel__title\s*\{([^}]*)\}/su)[1];
    expect(title).toMatch(/overflow-wrap:\s*break-word;/u);
    expect(title).not.toMatch(/white-space:\s*nowrap/u);
});

it('stacks narrow column forms, field hint-counter rows, field-group choices, and switches before text escapes', () => {
    const read = (...parts) => readFileSync(join(root, ...parts), 'utf8').replace(/\/\*[\s\S]*?\*\//gu, '');
    expect(read('css', 'components', 'form.css')).toMatch(/@container\s+form\s*\(inline-size\s*>=\s*16em\)/u);
    expect(read('css', 'components', 'field.css')).toMatch(/@container\s+field\s*\(inline-size\s*<\s*12em\)/u);
    expect(read('css', 'components', 'field.css')).toMatch(/grid-template-columns:\s*minmax\(0,\s*auto\)\s+minmax\(var\(--target-min\),\s*1fr\)/u);
    expect(read('css', 'components', 'field-group.css')).toMatch(/container:\s*field-group\s*\/\s*inline-size;/u);
    expect(read('css', 'components', 'checkbox.css')).toMatch(/@container\s*\(inline-size\s*<\s*9em\)/u);
    expect(read('css', 'components', 'radio.css')).toMatch(/@container\s*\(inline-size\s*<\s*9em\)/u);
    expect(read('css', 'components', 'switch.css')).toMatch(/@container\s*\(inline-size\s*<\s*11em\)/u);
    expect(read('css', 'page.css')).toMatch(/overflow-wrap:\s*break-word;/u);
});

it('constrains inbox grids and stacks the notification body below the checkbox in narrow lists', () => {
    const css = readFileSync(join(root, 'css', 'components', 'inbox.css'), 'utf8');
    const inbox = css.match(/^\.inbox\s*\{([^}]*)\}/mu)[1];
    const main = css.match(/^\.inbox__main\s*\{([^}]*)\}/mu)[1];
    expect(inbox).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\);/u);
    expect(main).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\);/u);
    expect(css).toMatch(/@container\s+row-list\s*\(inline-size\s*<\s*14em\)\s*\{[\s\S]*?\.inbox__main\s*\{[^}]*flex:\s*1\s+1\s+100%;/u);
});

it('constrains release-notes grid containers to a single shrinkable column', () => {
    const css = readFileSync(join(root, 'css', 'components', 'release-notes.css'), 'utf8');
    for (const selector of ['.release-notes', '.release-notes__list', '.release-notes__release--open', '.release-notes__panel', '.release-notes__group', '.release-notes__entries']) {
        const pattern = new RegExp(`^\\${selector}\\s*\\{([^}]*)\\}`, 'mu');
        const block = css.match(pattern)?.[1] ?? '';
        expect(block, selector).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\);/u);
    }
});

it('lets inbox metadata and release-notes status chips shrink their text track without shrinking icons', () => {
    const inboxCss = readFileSync(join(root, 'css', 'components', 'inbox.css'), 'utf8');
    const releaseNotesCss = readFileSync(join(root, 'css', 'components', 'release-notes.css'), 'utf8');
    expect(inboxCss).toMatch(/\.inbox__meta\s*>\s*:not\(\[hidden\]\)\s*\{[^}]*display:\s*inline-grid;/u);
    expect(inboxCss).toMatch(/\.inbox__meta\s*>\s*:not\(\[hidden\]\):has\(>\s*svg\)\s*\{[^}]*grid-template-columns:\s*auto\s+minmax\(0,\s*1fr\);/u);
    expect(releaseNotesCss).toMatch(/:is\(\.release-notes__toggle,\s*\.release-notes__head\)\s*>\s*\[data-release-notes-status\]:not\(\[hidden\]\)\s*\{[^}]*display:\s*inline-grid;/u);
    expect(releaseNotesCss).toMatch(/:is\(\.release-notes__toggle,\s*\.release-notes__head\)\s*>\s*\[data-release-notes-status\]:not\(\[hidden\]\):has\(>\s*svg\)\s*\{[^}]*grid-template-columns:\s*auto\s+minmax\(0,\s*1fr\);/u);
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
