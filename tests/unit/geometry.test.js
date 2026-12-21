import { expect, it } from 'vitest';
import * as geometry from '../../src/testing/geometry.js';
import { buildManifest } from '../../bin/manifest.mjs';

const box = (position) => ({ x: position, y: position, width: 20, height: 10 });

it.each([
    ['TopAligned', 2, 10],
    ['CenterAligned', 1, 15],
    ['LeftAligned', 2, 10],
    ['RightAligned', 2, 30],
    ['HorizontallyCentered', 1, 20],
    ['TextStartAligned', 1, 10],
    ['TextEndAligned', 1, 10]
])('%s checks the default boundary and reports both coordinates', (name, tolerance, start) => {
    const value = name.startsWith('Text') ? Number : box;
    const check = geometry[`assert${name}`];
    check(value(10), value(10 + tolerance));
    expect(() => check(value(10), value(15))).toThrow(`${start}px vs ${start + 5}px (delta 5px)`);
    expect(() => check(value(10), value(11), { tolerance: 0, label: 'row' })).toThrow('row within 0px');
});

it('allows half a pixel of rounding in the minimum stack gap', () => {
    geometry.assertStackedBelow(box(10), box(23.5), { minGap: 4 });
    expect(() => geometry.assertStackedBelow(box(10), box(19))).toThrow('20px vs 19px (delta -1px)');
});

it('requires a strictly smaller inner gap and rejects overlap beyond one pixel', () => {
    geometry.assertCloserThan(box(10), box(19), box(32));
    expect(() => geometry.assertCloserThan(box(10), box(22), box(34))).toThrow('2px vs 2px (delta 0px)');
    expect(() => geometry.assertCloserThan(box(10), box(18), box(32))).toThrow('-2px vs 4px (delta 6px)');
});

it('keeps test helpers out of vendored app assets', () => {
    expect(buildManifest().files).not.toHaveProperty(['testing/geometry.js']);
});
