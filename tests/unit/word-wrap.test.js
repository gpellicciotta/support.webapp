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
