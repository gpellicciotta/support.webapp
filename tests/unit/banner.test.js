import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('banner component styles', () => {
    const css = readFileSync(new URL('../../src/css/components/banner.css', import.meta.url), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '');

    it('top-aligns banner items so icons stay on the first text line instead of centering across wrapped lines', () => {
        expect(css).toMatch(/\.banner\s*\{[^}]*display:\s*flex;/);
        expect(css).toMatch(/\.banner\s*\{[^}]*flex-wrap:\s*wrap;/);
        expect(css).toMatch(/\.banner\s*\{[^}]*align-items:\s*flex-start;/);
        expect(css).not.toMatch(/\.banner\s*\{[^}]*align-items:\s*center;/);
    });

    it('offsets the leading icon to the first text line and matches inline action height without foreign selectors', () => {
        expect(css).toMatch(/\.banner\s*>\s*\.icon\s*\{[^}]*margin-block-start:\s*[^;]*1lh[^;]*var\(--icon-md\)/);
        expect(css).toMatch(/\.banner:has\([^{]*\.banner__text\s*\+[^{]*\)\s*\{[^}]*var\(--target-min\)[^}]*1lh/);
        expect(css).not.toContain('.button');
        expect(css).not.toContain('.icon-button');
    });
});
